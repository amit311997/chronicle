package in.gov.campa.chronicle.audit;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** One immutable audit-trail entry: who did what to which record, and when. */
@Entity
@Table(name = "audit_log", indexes = {
        @Index(name = "ix_audit_entity", columnList = "entityType,entityId"),
        @Index(name = "ix_audit_at", columnList = "at") })
@Getter
@Setter
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Instant at = Instant.now();

    private Long actorId;
    private String actorName;
    @Column(length = 40)
    private String actorRole;

    @Column(nullable = false, length = 40)
    private String action;

    @Column(nullable = false, length = 30)
    private String entityType;

    private Long entityId;

    @Column(length = 500)
    private String entityTitle;

    /** Status after the action (e.g. APPROVED), if any. */
    @Column(length = 40)
    private String status;

    @Column(length = 2000)
    private String comment;

    private String stateName;
}
