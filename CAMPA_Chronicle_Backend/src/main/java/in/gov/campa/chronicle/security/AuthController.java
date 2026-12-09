package in.gov.campa.chronicle.security;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.AppProperties;
import in.gov.campa.chronicle.master.LocationService;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserDto;
import in.gov.campa.chronicle.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final PariveshClient parivesh;
    private final AppProperties props;
    private final CurrentUser current;
    private final CaptchaService captchas;
    private final AuditService audit;
    private final LocationService locations;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt, PariveshClient parivesh,
            AppProperties props, CurrentUser current, CaptchaService captchas, AuditService audit,
            LocationService locations) {
        this.locations = locations;
        this.audit = audit;
        this.captchas = captchas;
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.parivesh = parivesh;
        this.props = props;
        this.current = current;
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password, String captchaId, String captcha) {}

    public record LoginResponse(String token, UserDto user) {}

    @GetMapping("/captcha")
    public CaptchaService.Captcha captcha() {
        return captchas.create();
    }

    /**
     * Single sign-in: a local Chronicle account (National-created users such as Editorial, IT &amp; Media Cell and
     * Institution nodal officers) is tried first; otherwise the credentials are verified with PARIVESH (DFO, State,
     * National) and mapped to a portal account.
     */
    @PostMapping("/login")
    @Transactional
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        log.debug("Authentication request received");
        //captchas.verify(req.captchaId(), req.captcha());
        String username = req.username().trim();
        var existing = users.findByUsernameIgnoreCase(username);
        var local = existing
                .filter(x -> x.getPasswordHash() != null && encoder.matches(req.password(), x.getPasswordHash()));
        if (local.isPresent()) return issue(local.get(), "Chronicle");
        String key = props.parivesh().secretKey();
        boolean localOnly = existing.isPresent() && existing.get().getSource() != AppUser.Source.PARIVESH
                && !username.contains("@");
        if (localOnly || key == null || key.isBlank())
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        try {
            return pariveshSignIn(req);
        } catch (ApiException e) {
            log.warn("PARIVESH authentication failed with status {}", e.getStatus());
            if (e.getStatus() == HttpStatus.UNAUTHORIZED) throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
            throw e;
        }
    }

    private LoginResponse issue(AppUser u, String via) {
        if (!u.isActive()) throw new ApiException(HttpStatus.UNAUTHORIZED, "Account is disabled");
        u.setLastLoginAt(Instant.now());
        audit.log(u, "LOGIN", AuditService.AUTH, u.getId(), u.getFullName() + " (" + u.getUsername() + ")", u.getRole().name(),
                "Signed in via " + via, u.getStateName());
        return new LoginResponse(jwt.issue(u), UserDto.of(u));
    }

    /** PARIVESH single sign-on (kept for API clients; the login page uses /login). */
    @PostMapping("/parivesh")
    @Transactional
    public LoginResponse pariveshLogin(@Valid @RequestBody LoginRequest req) {
        //captchas.verify(req.captchaId(), req.captcha());
        return pariveshSignIn(req);
    }

    private LoginResponse pariveshSignIn(LoginRequest req) {
        var p = parivesh.login(req.username().trim(), req.password());
        var access = resolveAccess(p);
        var found = users.findByUsernameIgnoreCase(p.username())
                .or(() -> users.findByUsernameIgnoreCase(req.username().trim()))
                .or(() -> p.email() == null ? java.util.Optional.empty() : users.findByUsernameIgnoreCase(p.email()));
        boolean assignedByNational = found.map(x -> NATIONAL_ASSIGNED.contains(x.getRole())).orElse(false);
        if (access == null && !assignedByNational)
            throw new ApiException(HttpStatus.FORBIDDEN, "Your PARIVESH role does not have access to CAMPA Chronicle. "
                    + "Only National CAMPA, State CAMPA and Division CAMPA (DFO) users can sign in.");
        AppUser u = found.orElseGet(() -> {
            AppUser n = new AppUser();
            n.setUsername(p.username());
            n.setSource(AppUser.Source.PARIVESH);
            return n;
        });
        if (!u.isActive()) throw new ApiException(HttpStatus.UNAUTHORIZED, "Account is disabled");
        u.setFullName(p.fullName());
        if (p.email() != null) u.setEmail(p.email());
        if (p.mobile() != null) u.setMobile(p.mobile());
        if (p.stateName() != null) u.setStateName(locations.stateByName(p.stateName()).map(st -> st.name())
                .orElse(LocationService.displayName(p.stateName())));
        if (access != null) {
            if (!assignedByNational) u.setRole(access.role());
            if (access.role() == Role.DFO) {
                u.setDivisionName(access.office().officeName());
                u.setCircleName(locations.circleNameOf(u.getStateName(), u.getDivisionName()).orElse(u.getCircleName()));
            }
            else if (!assignedByNational) u.setDivisionName(null);
            String desig = p.designation() != null ? p.designation() : access.office().roleName();
            if (desig != null) u.setDesignation(desig);
        } else if (p.designation() != null) {
            u.setDesignation(p.designation());
        }
        u = users.save(u);
        return issue(u, "PARIVESH");
    }

    /** Roles a National admin gives to PARIVESH users; PARIVESH login does not overwrite them. */
    private static final java.util.Set<Role> NATIONAL_ASSIGNED = java.util.EnumSet.of(Role.EDITORIAL, Role.IT_MEDIA_CELL, Role.CEO);

    private record Access(Role role, PariveshClient.PariveshRole office) {}

    /** Highest jurisdiction wins: Country (National) &gt; State &gt; Division (DFO). */
    private Access resolveAccess(PariveshClient.PariveshProfile p) {
        var cfg = props.parivesh();
        Access state = null, division = null;
        for (var r : p.roles()) {
            if (r.roleId() == null) continue;
            if (cfg.nationalRoleIds().contains(r.roleId())) return new Access(Role.NATIONAL_ADMIN, r);
            if (state == null && cfg.stateRoleIds().contains(r.roleId())) state = new Access(Role.STATE_REVIEWER, r);
            if (division == null && cfg.divisionRoleIds().contains(r.roleId()) && r.officeName() != null)
                division = new Access(Role.DFO, r);
        }
        return state != null ? state : division;
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public UserDto me() {
        return UserDto.of(current.get());
    }

    public record PasswordChange(@NotBlank String oldPassword, @NotBlank String newPassword) {}

    @PostMapping("/change-password")
    @Transactional
    public void changePassword(@Valid @RequestBody PasswordChange req) {
        AppUser u = current.get();
        if (u.getPasswordHash() == null || !encoder.matches(req.oldPassword(), u.getPasswordHash()))
            throw ApiException.badRequest("Current password is incorrect");
        if (req.newPassword().length() < 8) throw ApiException.badRequest("Password must be at least 8 characters");
        u.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(u);
    }
}
