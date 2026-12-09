package in.gov.campa.chronicle.audit;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.content.ContentItemRepository;
import in.gov.campa.chronicle.newsletter.Newsletter;
import in.gov.campa.chronicle.newsletter.NewsletterRepository;
import in.gov.campa.chronicle.user.AppUser;

/**
 * One-time backfill: records created before the audit trail existed get entries reconstructed from their
 * timestamps (created / submitted / reviewed / published), marked "recorded from history".
 */
@Component
@Order(20)
public class AuditBackfill implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(AuditBackfill.class);
    private static final String NOTE = "Recorded from history";

    private final AuditLogRepository repo;
    private final ContentItemRepository content;
    private final NewsletterRepository newsletters;

    public AuditBackfill(AuditLogRepository repo, ContentItemRepository content, NewsletterRepository newsletters) {
        this.repo = repo;
        this.content = content;
        this.newsletters = newsletters;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        try {
            List<AuditLog> out = new ArrayList<>();
            for (ContentItem c : content.findAll()) {
                if (repo.existsByEntityTypeAndEntityId(AuditService.CONTENT, c.getId())) continue;
                out.add(entry(c.getCreatedAt(), c.getSubmittedBy(), "CREATED", AuditService.CONTENT, c.getId(), c.getTitle(), "DRAFT", NOTE, c.getStateName()));
                if (c.getSubmittedAt() != null)
                    out.add(entry(c.getSubmittedAt(), c.getSubmittedBy(), "SUBMITTED", AuditService.CONTENT, c.getId(), c.getTitle(), "SUBMITTED", NOTE, c.getStateName()));
                String decision = switch (c.getStatus()) {
                    case APPROVED -> "APPROVED";
                    case RETURNED -> "RETURNED";
                    case REJECTED -> "REJECTED";
                    default -> null;
                };
                if (decision != null && c.getReviewedAt() != null)
                    out.add(entry(c.getReviewedAt(), c.getReviewedBy(), decision, AuditService.CONTENT, c.getId(), c.getTitle(),
                            c.getStatus().name(), c.getReviewComment() == null ? NOTE : c.getReviewComment(), c.getStateName()));
            }
            for (Newsletter n : newsletters.findAll()) {
                if (repo.existsByEntityTypeAndEntityId(AuditService.NEWSLETTER, n.getId())) continue;
                out.add(entry(n.getCreatedAt(), n.getCreatedBy(), "CREATED", AuditService.NEWSLETTER, n.getId(), n.getTitle(), "DRAFT", NOTE, null));
                if (n.getSubmittedAt() != null)
                    out.add(entry(n.getSubmittedAt(), n.getCreatedBy(), "SUBMITTED", AuditService.NEWSLETTER, n.getId(), n.getTitle(), "PENDING_APPROVAL", NOTE, null));
                if (n.getPublishedAt() != null)
                    out.add(entry(n.getPublishedAt(), n.getApprovedBy(), "PUBLISHED", AuditService.NEWSLETTER, n.getId(), n.getTitle(), "PUBLISHED", NOTE, null));
            }
            if (!out.isEmpty()) {
                repo.saveAll(out);
                log.info("Audit trail backfilled with {} historical entries", out.size());
            }
        } catch (Exception e) {
            log.warn("Audit backfill skipped: {}", e.getMessage());
        }
    }

    private static AuditLog entry(Instant at, AppUser actor, String action, String type, Long id, String title, String status,
            String comment, String state) {
        AuditLog l = new AuditLog();
        l.setAt(at == null ? Instant.now() : at);
        if (actor != null) {
            l.setActorId(actor.getId());
            l.setActorName(actor.getFullName());
            l.setActorRole(actor.getRole() == null ? null : actor.getRole().name());
        }
        l.setAction(action);
        l.setEntityType(type);
        l.setEntityId(id);
        l.setEntityTitle(title == null ? null : title.length() > 500 ? title.substring(0, 500) : title);
        l.setStatus(status);
        l.setComment(comment == null ? null : comment.length() > 2000 ? comment.substring(0, 2000) : comment);
        l.setStateName(state);
        return l;
    }
}
