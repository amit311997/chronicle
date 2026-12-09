package in.gov.campa.chronicle.portal;

import java.time.Instant;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** Homepage CMS item: slider, notice board, conferences/workshops, dignitaries, ministers, quick links. */
@Entity
@Table(name = "portal_item")
@Getter
@Setter
public class PortalItem {
    /** BULLETIN = private "Dashboard Bulletin Book" page, shown only to logged-in users (never on the public homepage). */
    public enum Type { SLIDE, NOTICE, EVENT, DIGNITARY, MINISTER, LINK, BULLETIN;

        public boolean isPublic() {
            return this != BULLETIN;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private Type type;

    @Column(nullable = false, length = 500)
    private String title;

    /** Designation for people, venue for events, caption for slides. */
    @Column(length = 500)
    private String subtitle;

    @Column(length = 4000)
    private String description;

    private LocalDate itemDate;

    @Column(length = 1000)
    private String url;

    /** Downloadable document (PDF etc.). */
    private Long attachmentId;

    /** Photo / slide image. */
    private Long imageId;

    /** Comma-separated attachment ids (images / videos / documents) for multi-media BULLETIN pages. */
    @Column(length = 2000)
    private String mediaIds;

    private boolean highlight;
    private int sortOrder;
    private boolean active = true;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
}
