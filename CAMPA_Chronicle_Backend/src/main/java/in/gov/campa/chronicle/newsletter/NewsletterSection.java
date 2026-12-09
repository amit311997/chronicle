package in.gov.campa.chronicle.newsletter;

import in.gov.campa.chronicle.content.NewsComponent;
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

@Entity
@Table(name = "newsletter_section")
@Getter
@Setter
public class NewsletterSection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Newsletter newsletter;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private NewsComponent component;

    private String title;

    @Lob
    private String body;

    private Long contentItemId;

    /** [{fileId, caption, credit}] */
    @Lob
    private String mediaJson = "[]";

    /** {columns:[...], rows:[[...]]} */
    @Lob
    private String dataTableJson;

    private String stateName;
    private String divisionName;
    private String credit;

    private int orderNo;

    /** Layout block: STORY, BANNER, GALLERY, VIDEO, DOCUMENTS, QUOTE, STATS, TEXT, DIVIDER. */
    @Column(length = 20)
    private String blockType;

    /** Width in a 12-column grid: full, 3/4, 2/3, 1/2, 1/3, 1/4. */
    @Column(length = 8)
    private String width;

    /** Columns for the media grid (1-4). */
    private Integer mediaCols;

    /** Visual variant: plain, card, tinted, bordered, dark, overlay. */
    @Column(length = 20)
    private String style;

    @Column(length = 9)
    private String bgColor;

    @Column(length = 9)
    private String textColor;

    @Column(length = 8)
    private String align;

    @Column(length = 1000)
    private String videoUrl;
}
