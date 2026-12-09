package in.gov.campa.chronicle.master;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** PARIVESH state / UT master. The primary key is the PARIVESH state id (same as the login {@code stateid}). */
@Entity
@Table(name = "master_state")
@Getter
@Setter
public class MasterState {
    @Id
    private Integer id;

    private Integer code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 4)
    private String abbr;

    @Column(length = 4)
    private String censusCode;

    @Column(length = 60)
    private String regionName;

    /** S = State, U = Union Territory. */
    @Column(length = 1)
    private String type;

    private boolean active = true;
    private Instant syncedAt = Instant.now();
}
