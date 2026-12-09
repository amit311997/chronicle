package in.gov.campa.chronicle.agency;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** Scheme / project run by an implementing agency, with its programme division and nodal officer. */
@Entity
@Table(name = "agency_scheme")
@Getter
@Setter
public class AgencyScheme {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 300)
    private String name;

    /** Starting / extension financial year, e.g. 2025-2026. */
    @Column(length = 9)
    private String startYear;

    private Integer periodYears;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    private ImplementingAgency agency;

    @Column(length = 150)
    private String programmeDivision;

    @ManyToOne(fetch = FetchType.EAGER)
    private NodalOfficer officer;

    private boolean active = true;
    private Long createdById;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
}
