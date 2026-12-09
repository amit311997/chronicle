package in.gov.campa.chronicle.content;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import in.gov.campa.chronicle.user.AppUser;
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
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** A Harit GyaanKosh (digital repository) submission from a DFO / institution / National cell. */
@Entity
@Table(name = "content_item")
@Getter
@Setter
public class ContentItem {
    public enum Status { DRAFT, SUBMITTED, RETURNED, REJECTED, APPROVED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    /** MANDATORY / NPV / OTHER / SCHEME */
    @Column(length = 20)
    private String category;

    private String activityName;
    private String schemeName;

    /** Quarterly activity area from the Newsletter Guidelines, e.g. "A. Nursery, Seed, and Planting-Material Development". */
    @Column(length = 300)
    private String activityArea;

    @Column(length = 1000)
    private String subActivity;

    /** Guideline sections {background, intervention, achievements, impact, challenges, bestPractices, benefits, wayForward}. */
    @Lob
    private String sectionsJson;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private NewsComponent component;

    @Column(length = 4)
    private String quarter;

    @Column(length = 10)
    private String finYear;

    private String theme;
    private String stateName;
    private String circleName;
    private String divisionName;
    private String siteName;

    @Column(length = 1500)
    private String summary;

    @Lob
    private String body;

    @Lob
    private String achievements;

    @Lob
    private String outcomes;

    private Double latitude;
    private Double longitude;

    /** [{fileId, caption, credit, date, location}] */
    @Lob
    private String mediaJson = "[]";

    /** [{group, name, designation, organisation, role, contact, contribution}]; group = FOREST_GUARD / RO_ACF / DFO / COMMUNITY / OTHER */
    @Lob
    private String contributorsJson = "[]";

    /** Optional table: {columns:[...], rows:[[...]]} */
    @Lob
    private String dataTableJson;

    private String tags;

    /** Content language: en (default) or hi. */
    @Column(length = 5)
    private String language = "en";

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private Status status = Status.DRAFT;

    /** STATE (DFO submissions) or NATIONAL_IT (institution submissions). */
    @Column(length = 20)
    private String reviewChannel;

    @Lob
    private String reviewComment;

    private boolean declarationAccepted;
    private boolean podcastNominated;
    private Long sourceInspectionId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser submittedBy;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser reviewedBy;

    private int usedInNewsletters;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
    private Instant submittedAt;
    private Instant reviewedAt;
}
