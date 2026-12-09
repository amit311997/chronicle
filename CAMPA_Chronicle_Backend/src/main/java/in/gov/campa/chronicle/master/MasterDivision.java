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

/** Forest division under a circle (PARIVESH getDivisionByCircleFromHierarchy). {@code divId} matches APO work div_id. */
@Entity
@Table(name = "master_division", indexes = { @Index(name = "ix_div_state", columnList = "stateId"),
        @Index(name = "ix_div_circle", columnList = "circleId"), @Index(name = "ix_div_div", columnList = "divId") },
        uniqueConstraints = @UniqueConstraint(name = "uq_div_circle", columnNames = { "circleId", "divId" }))
@Getter
@Setter
public class MasterDivision {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer stateId;

    @Column(nullable = false)
    private Long circleId;

    /** PARIVESH div_id. */
    @Column(nullable = false)
    private Long divId;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 30)
    private String officeType;

    private Instant syncedAt = Instant.now();
}
