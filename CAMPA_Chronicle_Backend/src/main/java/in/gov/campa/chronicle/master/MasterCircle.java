package in.gov.campa.chronicle.master;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

/** Forest circle of a state (PARIVESH getCircleByStateFromHierarchy). */
@Entity
@Table(name = "master_circle", indexes = @Index(name = "ix_circle_state", columnList = "stateId"),
        uniqueConstraints = @UniqueConstraint(name = "uq_circle_state", columnNames = { "stateId", "circleId" }))
@Getter
@Setter
public class MasterCircle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer stateId;

    /** PARIVESH circle_id. */
    @Column(nullable = false)
    private Long circleId;

    @Column(nullable = false, length = 200)
    private String name;

    /** CIR_FC (forest circle) or CAMPA_CRICLE (CAMPA circle) as returned by PARIVESH. */
    @Column(length = 30)
    private String officeType;

    private Instant syncedAt = Instant.now();
}
