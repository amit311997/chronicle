package in.gov.campa.chronicle.agency;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** Implementing agency (ICFRE, WII, ...) with its institute / centre / unit and programme division. */
@Entity
@Table(name = "implementing_agency")
@Getter
@Setter
public class ImplementingAgency {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(length = 200)
    private String institute;

    @Column(length = 150)
    private String programmeDivision;

    @Column(length = 1000)
    private String address;

    private String stateName;
    private boolean active = true;
    private Long createdById;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public String label() {
        return institute == null || institute.isBlank() ? name : name + " - " + institute;
    }
}
