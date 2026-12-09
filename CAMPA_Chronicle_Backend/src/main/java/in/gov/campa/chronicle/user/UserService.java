package in.gov.campa.chronicle.user;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.push.NotificationService;

@Service
public class UserService {
    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final NotificationService notifications;
    private final AuditService audit;

    public UserService(UserRepository users, PasswordEncoder encoder, NotificationService notifications,
            AuditService audit) {
        this.audit = audit;
        this.users = users;
        this.encoder = encoder;
        this.notifications = notifications;
    }

    public record CreateUserRequest(String username, String password, String fullName, String email, String mobile,
            String designation, String organisation, Role role, String stateName, String circleName, String divisionName) {}

    public record UpdateUserRequest(String fullName, String email, String mobile, String designation,
            String organisation, String stateName, String circleName, String divisionName, Boolean active,
            String password) {}

    public AppUser get(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }

    /** Roles the actor is allowed to create. */
    public Set<Role> creatableRoles(AppUser actor) {
        return switch (actor.getRole()) {
            case NATIONAL_ADMIN -> EnumSet.allOf(Role.class);
            case STATE_REVIEWER -> EnumSet.of(Role.DFO);
            default -> EnumSet.noneOf(Role.class);
        };
    }

    @Transactional(readOnly = true)
    public List<AppUser> visibleUsers(AppUser actor) {
        return switch (actor.getRole()) {
            case NATIONAL_ADMIN, CEO -> users.findAll();
            case STATE_REVIEWER -> users.findByRoleAndStateNameIgnoreCaseAndActiveTrue(Role.DFO,
                    nz(actor.getStateName()));
            default -> List.of(actor);
        };
    }

    @Transactional
    public AppUser create(AppUser actor, CreateUserRequest r) {
        if (r.role() == null) throw ApiException.badRequest("Role is required");
        if (!creatableRoles(actor).contains(r.role()))
            throw ApiException.forbidden(actor.getRole().getLabel() + " cannot create " + r.role().getLabel());
        if (blank(r.username()) || blank(r.fullName())) throw ApiException.badRequest("Username and name are required");
        // No password = PARIVESH account: the user signs in with PARIVESH credentials and gets this role.
        if (!blank(r.password()) && r.password().length() < 8)
            throw ApiException.badRequest("Password must be at least 8 characters");
        if (users.findByUsernameIgnoreCase(r.username().trim()).isPresent())
            throw ApiException.badRequest("Username already exists");

        AppUser u = new AppUser();
        u.setUsername(r.username().trim());
        if (blank(r.password())) u.setSource(AppUser.Source.PARIVESH);
        else u.setPasswordHash(encoder.encode(r.password()));
        u.setFullName(r.fullName().trim());
        u.setEmail(r.email());
        u.setMobile(r.mobile());
        u.setDesignation(r.designation());
        u.setOrganisation(r.organisation());
        u.setRole(r.role());
        u.setStateName(r.stateName());
        u.setCircleName(r.circleName());
        u.setDivisionName(r.divisionName());
        u.setCreatedBy(actor);

        if (actor.getRole() == Role.STATE_REVIEWER) u.setStateName(actor.getStateName());
        AppUser saved = users.save(u);
        audit.log(actor, "CREATED", AuditService.USER, saved.getId(), saved.getFullName() + " (" + saved.getUsername() + ")",
                saved.getRole().name(), saved.getSource() == AppUser.Source.PARIVESH ? "Signs in with PARIVESH" : null,
                saved.getStateName());
        notifications.notifyUser(saved, "Welcome to CAMPA Chronicle portal",
                "Your " + saved.getRole().getLabel() + " account was created by " + actor.getFullName(), "/dashboard");
        log.info("User created: id={}, role={}", saved.getId(), saved.getRole());
        return saved;
    }

    @Transactional
    public AppUser update(AppUser actor, Long id, UpdateUserRequest r) {
        AppUser u = get(id);
        requireManage(actor, u);
        if (r.fullName() != null) u.setFullName(r.fullName());
        if (r.email() != null) u.setEmail(r.email());
        if (r.mobile() != null) u.setMobile(r.mobile());
        if (r.designation() != null) u.setDesignation(r.designation());
        if (r.organisation() != null) u.setOrganisation(r.organisation());
        if (r.stateName() != null && actor.getRole() == Role.NATIONAL_ADMIN) u.setStateName(r.stateName());
        if (r.circleName() != null) u.setCircleName(r.circleName());
        if (r.divisionName() != null) u.setDivisionName(r.divisionName());
        if (r.active() != null && !u.getId().equals(actor.getId())) u.setActive(r.active());
        if (!blank(r.password())) {
            if (r.password().length() < 8) throw ApiException.badRequest("Password must be at least 8 characters");
            u.setPasswordHash(encoder.encode(r.password()));
        }
        audit.log(actor, Boolean.FALSE.equals(r.active()) ? "DEACTIVATED" : "UPDATED", AuditService.USER, u.getId(),
                u.getFullName() + " (" + u.getUsername() + ")", u.isActive() ? "ACTIVE" : "INACTIVE",
                blank(r.password()) ? null : "Password reset", u.getStateName());
        log.info("User updated: id={}, active={}", u.getId(), u.isActive());
        return u;
    }

    /** National admin changes a user's role. */
    @Transactional
    public AppUser changeRole(AppUser actor, Long id, Role newRole) {
        if (actor.getRole() != Role.NATIONAL_ADMIN) throw ApiException.forbidden("Only National admin can change roles");
        if (newRole == null) throw ApiException.badRequest("Role is required");
        AppUser u = get(id);
        String old = u.getRole().getLabel();
        u.setRole(newRole);
        audit.log(actor, "ROLE_CHANGED", AuditService.USER, u.getId(), u.getFullName() + " (" + u.getUsername() + ")",
                newRole.name(), old + " -> " + newRole.getLabel(), u.getStateName());
        notifications.notifyUser(u, "Role updated", "You are now " + newRole.getLabel(), "/dashboard");
        log.info("User role changed: id={}, role={}", id, newRole);
        return u;
    }

    private void requireManage(AppUser actor, AppUser target) {
        if (actor.getRole() == Role.NATIONAL_ADMIN || actor.getId().equals(target.getId())) return;
        if (actor.getRole() == Role.STATE_REVIEWER && target.getRole() == Role.DFO
                && nz(actor.getStateName()).equalsIgnoreCase(nz(target.getStateName()))) return;
        throw ApiException.forbidden("You cannot manage this user");
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
