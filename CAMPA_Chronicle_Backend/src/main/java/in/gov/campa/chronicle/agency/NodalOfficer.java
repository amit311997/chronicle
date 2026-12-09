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

/** Authorised / nodal officer of an implementing agency. Signs in to the portal (Institution role) with the e-mail. */
@Entity
@Table(name = "nodal_officer")
@Getter
@Setter
public class NodalOfficer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    private ImplementingAgency agency;

    @Column(nullable = false)
    private String name;

    private String designation;
    private String division;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(length = 15)
    private String mobile;

    private Long userId;
    private boolean active = true;
    private Long createdById;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
}
