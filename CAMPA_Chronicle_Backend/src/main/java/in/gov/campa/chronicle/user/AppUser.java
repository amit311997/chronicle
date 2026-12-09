package in.gov.campa.chronicle.user;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "app_user")
@Getter
@Setter
public class AppUser {
    public enum Source { LOCAL, PARIVESH }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 150)
    private String username;

    @JsonIgnore
    private String passwordHash;

    @Column(nullable = false)
    private String fullName;

    private String email;
    private String mobile;
    private String designation;
    private String organisation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Source source = Source.LOCAL;

    private String stateName;
    private String circleName;
    private String divisionName;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser createdBy;

    private boolean active = true;
    private Instant createdAt = Instant.now();
    private Instant lastLoginAt;
}
