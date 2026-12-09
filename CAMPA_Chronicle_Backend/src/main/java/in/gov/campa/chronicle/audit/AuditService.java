package in.gov.campa.chronicle.audit;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.user.AppUser;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;

/**
 * Audit trail of every data action (create, edit, submit, approve, return, reject, publish, archive, delete, user and
 * agency administration, logins). National roles see every record; other users only the trail of repository items
 * within their own division / state scope.
 */
@Service
public class AuditService {
    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    public static final String CONTENT = "CONTENT";
    public static final String NEWSLETTER = "NEWSLETTER";
    public static final String USER = "USER";
    public static final String AGENCY = "AGENCY";
    public static final String OFFICER = "NODAL_OFFICER";
    public static final String SCHEME = "SCHEME";
    public static final String AUTH = "LOGIN";
    public static final String BULLETIN = "BULLETIN";

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    private final AuditLogRepository repo;

    public AuditService(AuditLogRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public void log(AppUser actor, String action, String entityType, Long entityId, String title, String status,
            String comment, String stateName) {
        AuditLog l = new AuditLog();
        if (actor != null) {
            l.setActorId(actor.getId());
            l.setActorName(actor.getFullName());
            l.setActorRole(actor.getRole() == null ? null : actor.getRole().name());
        }
        l.setAction(action);
        l.setEntityType(entityType);
        l.setEntityId(entityId);
        l.setEntityTitle(cut(title, 500));
        l.setStatus(status);
        l.setComment(cut(comment, 2000));
        l.setStateName(stateName);
        repo.save(l);
        log.debug("Audit event recorded: action={}, type={}, id={}", action, entityType, entityId);
    }

    public void log(AppUser actor, String action, String entityType, Long entityId, String title, String status) {
        log(actor, action, entityType, entityId, title, status, null, null);
    }

    public record Filter(String type, String action, String q, LocalDate from, LocalDate to, Long actorId) {}

    /**
     * National roles see everything. Other users only see the trail of repository items inside their own scope
     * ({@code contentScope}: DFO - own division, State - own state, Institution - own items).
     */
    @Transactional(readOnly = true)
    public List<AuditLog> search(AppUser viewer, Filter f, Specification<ContentItem> contentScope) {
        Specification<AuditLog> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (!viewer.getRole().isNational()) {
                Subquery<Long> visible = query.subquery(Long.class);
                Root<ContentItem> c = visible.from(ContentItem.class);
                visible.select(c.get("id")).where(contentScope.toPredicate(c, query, cb));
                p.add(cb.equal(root.get("entityType"), CONTENT));
                p.add(root.get("entityId").in(visible));
            }
            if (notBlank(f.type())) p.add(cb.equal(root.get("entityType"), f.type()));
            if (notBlank(f.action())) p.add(cb.equal(root.get("action"), f.action()));
            if (f.actorId() != null) p.add(cb.equal(root.get("actorId"), f.actorId()));
            if (f.from() != null) p.add(cb.greaterThanOrEqualTo(root.get("at"), f.from().atStartOfDay(IST).toInstant()));
            if (f.to() != null) p.add(cb.lessThan(root.get("at"), f.to().plusDays(1).atStartOfDay(IST).toInstant()));
            if (notBlank(f.q())) {
                String like = "%" + f.q().toLowerCase() + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("entityTitle")), like), cb.like(cb.lower(root.get("actorName")), like),
                        cb.like(cb.lower(root.get("comment")), like)));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
        List<AuditLog> results = repo.findAll(spec, PageRequest.of(0, 3000, Sort.by(Sort.Direction.DESC, "at")))
                .getContent();
        log.debug("Audit search returned {} event(s)", results.size());
        return results;
    }

    /** Caller must already have checked that a non-National viewer may see the content item. */
    @Transactional(readOnly = true)
    public List<AuditLog> trail(AppUser viewer, String type, Long id) {
        if (!viewer.getRole().isNational() && !CONTENT.equals(type)) return List.of();
        List<AuditLog> results = repo.findByEntityTypeAndEntityIdOrderByAtAsc(type, id);
        log.debug("Audit trail returned {} event(s): type={}, id={}", results.size(), type, id);
        return results;
    }

    private static String cut(String s, int n) {
        return s == null ? null : s.length() > n ? s.substring(0, n) : s;
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
