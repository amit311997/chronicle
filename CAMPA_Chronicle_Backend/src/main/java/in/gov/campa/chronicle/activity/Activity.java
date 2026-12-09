package in.gov.campa.chronicle.activity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "activity", uniqueConstraints = @UniqueConstraint(columnNames = { "code" }))
@Getter
@Setter
public class Activity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String code;

    @Column(nullable = false)
    private String name;

    /** MANDATORY / NPV / OTHER (CAF Act 2016 & CAF Rules 2018). */
    @Column(length = 20)
    private String category;

    /** Parent activity group (e.g. "Compensatory Afforestation") when this row is a sub-activity. */
    private String groupName;

    private String workType;
    private String unit;
    private String externalId;

    /** SEED (M&E framework log frame) or CAMPA_API. */
    private String source = "SEED";

    private boolean active = true;
    private Instant syncedAt = Instant.now();
}
