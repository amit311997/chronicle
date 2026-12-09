package in.gov.campa.chronicle.agency;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.catalog.CatalogService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.WordLimits;
import in.gov.campa.chronicle.push.NotificationService;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserRepository;

/**
 * National registry of implementing agencies, their authorised / nodal officers and schemes. Registering a nodal
 * officer creates (or links) an Institution login whose username is the officer's official e-mail.
 */
@Service
public class AgencyService {
    private static final Logger log = LoggerFactory.getLogger(AgencyService.class);

    public static final List<String> AGENCY_NAMES = List.of("ICFRE", "IIFM", "WII", "UCOST", "FSI", "NTCA", "BNHS");

    public static final List<String> INSTITUTES = List.of(
            "Forest Research Institute (FRI), Dehradun",
            "Tropical Forest Research Institute (TFRI), Jabalpur",
            "Himalayan Forest Research Institute (HFRI), Shimla",
            "Rain Forest Research Institute (RFRI), Jorhat",
            "Institute of Wood Science and Technology (IWST), Bengaluru",
            "Institute of Forest Biodiversity (IFB), Hyderabad",
            "Institute of Forest Genetics and Tree Breeding (IFGTB), Coimbatore",
            "Institute of Forest Productivity (IFP), Ranchi",
            "Arid Forest Research Institute (AFRI), Jodhpur");

    public static final List<String> PROGRAMME_DIVISIONS = List.of("UCOST", "RT Division", "NAEB", "NTCA",
            "Project Elephant Division", "Climate Change Division of MoEF&CC", "SU Division", "WL Division",
            "Forest Protection Division");

    private static final Pattern EMAIL = Pattern.compile("^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+$");
    private static final Pattern MOBILE = Pattern.compile("^[6-9]\\d{9}$");
    private static final SecureRandom RND = new SecureRandom();

    private final ImplementingAgencyRepository agencies;
    private final NodalOfficerRepository officers;
    private final AgencySchemeRepository schemes;
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final NotificationService notifications;
    private final AuditService audit;

    public AgencyService(ImplementingAgencyRepository agencies, NodalOfficerRepository officers,
            AgencySchemeRepository schemes, UserRepository users, PasswordEncoder encoder,
            NotificationService notifications, AuditService audit) {
        this.agencies = agencies;
        this.officers = officers;
        this.schemes = schemes;
        this.users = users;
        this.encoder = encoder;
        this.notifications = notifications;
        this.audit = audit;
    }

    // ---------- DTOs ----------

    public record AgencyRequest(String name, String institute, String programmeDivision, String address,
            String stateName, Boolean active) {}

    public record AgencyDto(Long id, String name, String institute, String programmeDivision, String address,
            String stateName, boolean active, String label, long officers, long schemes, Instant createdAt) {}

    public record OfficerRequest(Long agencyId, String name, String designation, String division, String email,
            String mobile, String password, Boolean active) {}

    public record OfficerDto(Long id, Long agencyId, String agencyLabel, String agencyName, String name,
            String designation, String division, String email, String mobile, boolean active, Long userId,
            String username, Instant lastLoginAt, Instant createdAt, String tempPassword) {}

    public record SchemeRequest(String name, String startYear, Integer periodYears, Long agencyId,
            String programmeDivision, Long officerId, Boolean active) {}

    public record SchemeDto(Long id, String name, String startYear, Integer periodYears, String endYear,
            Long agencyId, String agencyLabel, String programmeDivision, Long officerId, String officerName,
            String officerEmail, boolean active, Instant createdAt) {}

    public Map<String, Object> options() {
        return Map.of("agencies", AGENCY_NAMES, "institutes", INSTITUTES, "programmeDivisions", PROGRAMME_DIVISIONS,
                "years", finYears(), "periods", List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20));
    }

    /** 1980-1981 up to next financial year - grows automatically every year. */
    public static List<String> finYears() {
        String cur = CatalogService.currentFinYear(LocalDate.now());
        int last = Integer.parseInt(cur.substring(0, 4)) + 1;
        List<String> out = new ArrayList<>();
        for (int y = last; y >= 1980; y--) out.add(y + "-" + (y + 1));
        return out;
    }

    // ---------- Agencies ----------

    @Transactional(readOnly = true)
    public List<AgencyDto> listAgencies(AppUser u) {
        requireView(u);
        return agencies.findAllByOrderByNameAscInstituteAsc().stream().map(this::dto).toList();
    }

    @Transactional
    public AgencyDto saveAgency(AppUser u, Long id, AgencyRequest r) {
        requireManage(u);
        ImplementingAgency a = id == null ? new ImplementingAgency() : agency(id);
        if (blank(r.name()) || !AGENCY_NAMES.contains(r.name())) throw ApiException.badRequest("Select the implementing agency");
        if (!blank(r.institute()) && !INSTITUTES.contains(r.institute()))
            throw ApiException.badRequest("Select a valid institute / centre / unit");
        if ("ICFRE".equals(r.name()) && blank(r.institute()))
            throw ApiException.badRequest("Select the ICFRE institute / centre / unit");
        if (blank(r.programmeDivision()) || !PROGRAMME_DIVISIONS.contains(r.programmeDivision()))
            throw ApiException.badRequest("Select the programme division");
        if (blank(r.address())) throw ApiException.badRequest("Official address is required");
        WordLimits.check("Official address", r.address(), WordLimits.ADDRESS);
        if (blank(r.stateName())) throw ApiException.badRequest("Select the State / UT");
        boolean dup = agencies.findAll().stream().anyMatch(x -> !x.getId().equals(a.getId())
                && x.getName().equals(r.name()) && eq(x.getInstitute(), r.institute())
                && eq(x.getProgrammeDivision(), r.programmeDivision()));
        if (dup) throw ApiException.badRequest("This agency / institute / division is already registered");
        a.setName(r.name());
        a.setInstitute(blank(r.institute()) ? null : r.institute());
        a.setProgrammeDivision(r.programmeDivision());
        a.setAddress(r.address().trim());
        a.setStateName(r.stateName());
        if (r.active() != null) a.setActive(r.active());
        a.setUpdatedAt(Instant.now());
        if (id == null) a.setCreatedById(u.getId());
        ImplementingAgency saved = agencies.save(a);
        audit.log(u, id == null ? "CREATED" : "UPDATED", AuditService.AGENCY, saved.getId(), saved.label(),
                saved.isActive() ? "ACTIVE" : "INACTIVE", saved.getProgrammeDivision(), saved.getStateName());
        log.info("Agency {}: id={}", id == null ? "created" : "updated", saved.getId());
        return dto(saved);
    }

    @Transactional
    public void deleteAgency(AppUser u, Long id) {
        requireManage(u);
        ImplementingAgency a = agency(id);
        if (officers.countByAgencyId(id) > 0 || schemes.countByAgencyId(id) > 0)
            throw ApiException.badRequest("Agency has nodal officers or schemes - deactivate it instead");
        audit.log(u, "DELETED", AuditService.AGENCY, id, a.label(), null, null, a.getStateName());
        agencies.delete(a);
        log.info("Agency deleted: id={}", id);
    }

    // ---------- Nodal officers ----------

    @Transactional(readOnly = true)
    public List<OfficerDto> listOfficers(AppUser u, Long agencyId) {
        requireView(u);
        return officers.findAllByOrderByNameAsc().stream()
                .filter(o -> agencyId == null || o.getAgency().getId().equals(agencyId)).map(o -> dto(o, null)).toList();
    }

    @Transactional
    public OfficerDto saveOfficer(AppUser u, Long id, OfficerRequest r) {
        requireManage(u);
        NodalOfficer o = id == null ? new NodalOfficer() : officer(id);
        if (r.agencyId() == null) throw ApiException.badRequest("Select the implementing agency");
        ImplementingAgency a = agency(r.agencyId());
        if (blank(r.name())) throw ApiException.badRequest("Name of the authorised / nodal officer is required");
        if (blank(r.designation())) throw ApiException.badRequest("Designation is required");
        WordLimits.check("Name", r.name(), WordLimits.SHORT_TEXT);
        WordLimits.check("Designation", r.designation(), WordLimits.SHORT_TEXT);
        String email = r.email() == null ? "" : r.email().trim().toLowerCase();
        if (!EMAIL.matcher(email).matches()) throw ApiException.badRequest("Enter a valid official e-mail ID");
        String mobile = r.mobile() == null ? "" : r.mobile().replaceAll("[\\s-]", "").replaceFirst("^(\\+91|0)", "");
        if (!MOBILE.matcher(mobile).matches()) throw ApiException.badRequest("Enter a valid 10-digit mobile number");
        officers.findByEmailIgnoreCase(email).filter(x -> !x.getId().equals(o.getId())).ifPresent(x -> {
            throw ApiException.badRequest("A nodal officer with this e-mail is already registered");
        });
        if (!blank(r.password()) && r.password().length() < 8)
            throw ApiException.badRequest("Password must be at least 8 characters");

        o.setAgency(a);
        o.setName(r.name().trim());
        o.setDesignation(r.designation().trim());
        o.setDivision(blank(r.division()) ? null : r.division().trim());
        o.setEmail(email);
        o.setMobile(mobile);
        if (r.active() != null) o.setActive(r.active());
        o.setUpdatedAt(Instant.now());
        if (id == null) o.setCreatedById(u.getId());

        // Institution login = official e-mail
        String temp = null;
        AppUser login = o.getUserId() == null ? null : users.findById(o.getUserId()).orElse(null);
        if (login == null) login = users.findByUsernameIgnoreCase(email).orElse(null);
        boolean created = false;
        if (login == null) {
            login = new AppUser();
            login.setUsername(email);
            login.setRole(Role.INSTITUTION);
            login.setCreatedBy(u);
            temp = blank(r.password()) ? tempPassword() : r.password();
            login.setPasswordHash(encoder.encode(temp));
            created = true;
        } else if (!blank(r.password())) {
            login.setPasswordHash(encoder.encode(r.password()));
            temp = r.password();
        }
        if (!login.getUsername().equalsIgnoreCase(email) && users.findByUsernameIgnoreCase(email).isEmpty())
            login.setUsername(email);
        login.setFullName(o.getName());
        login.setEmail(email);
        login.setMobile(mobile);
        login.setDesignation(o.getDesignation());
        login.setOrganisation(a.label());
        login.setDivisionName(o.getDivision());
        login.setStateName(a.getStateName());
        login.setActive(o.isActive());
        login = users.save(login);
        o.setUserId(login.getId());
        NodalOfficer saved = officers.save(o);
        if (created) notifications.notifyUser(login, "Welcome to CAMPA Chronicle portal",
                "You are registered as the authorised / nodal officer of " + a.label() + ". Sign in with " + email, "/dashboard");
        audit.log(u, id == null ? "CREATED" : "UPDATED", AuditService.OFFICER, saved.getId(),
                saved.getName() + " (" + email + ")", saved.isActive() ? "ACTIVE" : "INACTIVE",
                a.label() + (temp != null ? (created ? " - Institution login created" : " - password reset") : ""),
                a.getStateName());
        log.info("Nodal officer {}: id={}, agencyId={}", id == null ? "created" : "updated", saved.getId(),
                a.getId());
        return dto(saved, temp);
    }

    @Transactional
    public void deleteOfficer(AppUser u, Long id) {
        requireManage(u);
        NodalOfficer o = officer(id);
        if (schemes.countByOfficerId(id) > 0)
            throw ApiException.badRequest("Officer is linked to schemes - deactivate instead or change the schemes first");
        if (o.getUserId() != null) users.findById(o.getUserId()).ifPresent(x -> x.setActive(false));
        audit.log(u, "DELETED", AuditService.OFFICER, id, o.getName() + " (" + o.getEmail() + ")", null,
                "Institution login deactivated", o.getAgency().getStateName());
        officers.delete(o);
        log.info("Nodal officer deleted: id={}", id);
    }

    // ---------- Schemes ----------

    @Transactional(readOnly = true)
    public List<SchemeDto> listSchemes(AppUser u) {
        requireView(u);
        return schemes.findAllByOrderByNameAsc().stream().map(this::dto).toList();
    }

    @Transactional
    public SchemeDto saveScheme(AppUser u, Long id, SchemeRequest r) {
        requireManage(u);
        AgencyScheme s = id == null ? new AgencyScheme() : schemes.findById(id).orElseThrow(() -> ApiException.notFound("Scheme"));
        if (blank(r.name())) throw ApiException.badRequest("Scheme / project name is required");
        WordLimits.check("Scheme / project name", r.name(), WordLimits.TITLE);
        if (blank(r.startYear()) || !finYears().contains(r.startYear()))
            throw ApiException.badRequest("Select the starting / extension year");
        if (r.periodYears() == null || r.periodYears() < 1 || r.periodYears() > 50)
            throw ApiException.badRequest("Project period must be between 1 and 50 years");
        if (r.agencyId() == null) throw ApiException.badRequest("Select the implementing agency");
        ImplementingAgency a = agency(r.agencyId());
        NodalOfficer o = null;
        if (r.officerId() != null) {
            o = officer(r.officerId());
            if (!o.getAgency().getId().equals(a.getId()))
                throw ApiException.badRequest("The nodal officer does not belong to the selected agency");
        }
        s.setName(r.name().trim());
        s.setStartYear(r.startYear());
        s.setPeriodYears(r.periodYears());
        s.setAgency(a);
        s.setProgrammeDivision(blank(r.programmeDivision()) ? a.getProgrammeDivision() : r.programmeDivision());
        s.setOfficer(o);
        if (r.active() != null) s.setActive(r.active());
        s.setUpdatedAt(Instant.now());
        if (id == null) s.setCreatedById(u.getId());
        AgencyScheme saved = schemes.save(s);
        audit.log(u, id == null ? "CREATED" : "UPDATED", AuditService.SCHEME, saved.getId(), saved.getName(),
                saved.isActive() ? "ACTIVE" : "INACTIVE",
                a.label() + " | " + saved.getStartYear() + " | " + saved.getPeriodYears() + " years", a.getStateName());
        log.info("Agency scheme {}: id={}, agencyId={}", id == null ? "created" : "updated", saved.getId(),
                a.getId());
        return dto(saved);
    }

    @Transactional
    public void deleteScheme(AppUser u, Long id) {
        requireManage(u);
        AgencyScheme s = schemes.findById(id).orElseThrow(() -> ApiException.notFound("Scheme"));
        audit.log(u, "DELETED", AuditService.SCHEME, id, s.getName(), null, s.getAgency().label(), null);
        schemes.delete(s);
        log.info("Agency scheme deleted: id={}", id);
    }

    /** Active registered scheme names (also offered in the Harit GyaanKosh "National Scheme" list). */
    @Transactional(readOnly = true)
    public List<String> activeSchemeNames() {
        return schemes.findByActiveTrueOrderByNameAsc().stream().map(AgencyScheme::getName).toList();
    }

    // ---------- helpers ----------

    private AgencyDto dto(ImplementingAgency a) {
        return new AgencyDto(a.getId(), a.getName(), a.getInstitute(), a.getProgrammeDivision(), a.getAddress(),
                a.getStateName(), a.isActive(), a.label(), officers.countByAgencyId(a.getId()),
                schemes.countByAgencyId(a.getId()), a.getCreatedAt());
    }

    private OfficerDto dto(NodalOfficer o, String temp) {
        AppUser login = o.getUserId() == null ? null : users.findById(o.getUserId()).orElse(null);
        return new OfficerDto(o.getId(), o.getAgency().getId(), o.getAgency().label(), o.getAgency().getName(),
                o.getName(), o.getDesignation(), o.getDivision(), o.getEmail(), o.getMobile(), o.isActive(),
                o.getUserId(), login == null ? null : login.getUsername(), login == null ? null : login.getLastLoginAt(),
                o.getCreatedAt(), temp);
    }

    private SchemeDto dto(AgencyScheme s) {
        String end = null;
        if (s.getStartYear() != null && s.getPeriodYears() != null) {
            int y = Integer.parseInt(s.getStartYear().substring(0, 4)) + s.getPeriodYears() - 1;
            end = y + "-" + (y + 1);
        }
        NodalOfficer o = s.getOfficer();
        return new SchemeDto(s.getId(), s.getName(), s.getStartYear(), s.getPeriodYears(), end, s.getAgency().getId(),
                s.getAgency().label(), s.getProgrammeDivision(), o == null ? null : o.getId(),
                o == null ? null : o.getName(), o == null ? null : o.getEmail(), s.isActive(), s.getCreatedAt());
    }

    private ImplementingAgency agency(Long id) {
        return agencies.findById(id).orElseThrow(() -> ApiException.notFound("Implementing agency"));
    }

    private NodalOfficer officer(Long id) {
        return officers.findById(id).orElseThrow(() -> ApiException.notFound("Nodal officer"));
    }

    private static void requireView(AppUser u) {
        if (!u.getRole().isNational()) throw ApiException.forbidden("Only National CAMPA can view the agency registry");
    }

    private static void requireManage(AppUser u) {
        if (u.getRole() != Role.NATIONAL_ADMIN && u.getRole() != Role.CEO)
            throw ApiException.forbidden("Only the National Admin can manage implementing agencies");
    }

    private static String tempPassword() {
        String up = "ABCDEFGHJKLMNPQRSTUVWXYZ", lo = "abcdefghijkmnpqrstuvwxyz", dg = "23456789";
        StringBuilder b = new StringBuilder("Ia@");
        b.append(up.charAt(RND.nextInt(up.length())));
        for (int i = 0; i < 4; i++) b.append(lo.charAt(RND.nextInt(lo.length())));
        for (int i = 0; i < 3; i++) b.append(dg.charAt(RND.nextInt(dg.length())));
        return b.toString();
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private static boolean eq(String a, String b) {
        return (blank(a) ? "" : a).equals(blank(b) ? "" : b);
    }
}
