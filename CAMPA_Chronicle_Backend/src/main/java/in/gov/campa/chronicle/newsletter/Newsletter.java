package in.gov.campa.chronicle.newsletter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import in.gov.campa.chronicle.user.AppUser;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** A CAMPA Chronicle issue composed by the National Editorial Team from the Harit GyaanKosh repository. */
@Entity
@Table(name = "newsletter")
@Getter
@Setter
public class Newsletter {
    public enum Status { DRAFT, PENDING_APPROVAL, RETURNED, REJECTED, PUBLISHED, ARCHIVED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(unique = true, length = 160)
    private String slug;

    private String subtitle;
    private String issueLabel;

    @Column(length = 4)
    private String quarter;

    @Column(length = 10)
    private String finYear;

    private String theme;

    private int templateId = 1;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private Status status = Status.DRAFT;

    private boolean headline;
    private String headlineText;

    private Long coverAttachmentId;

    /** ISO code of the issue language ("en", "hi"); null on old rows means English. */
    @Column(length = 5)
    private String language = "en";

    /** For a translated edition: id of the original issue. */
    private Long translationOfId;

    @Lob
    private String editorialNote;

    @Column(length = 1000)
    private String socialText;

    @Lob
    private String socialStatusJson;

    @Lob
    private String reviewComment;

    private long views;

    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser approvedBy;

    @OneToMany(mappedBy = "newsletter", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderNo ASC")
    private List<NewsletterSection> sections = new ArrayList<>();

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
    private Instant submittedAt;
    private Instant publishedAt;
}
