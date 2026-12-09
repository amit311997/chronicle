package in.gov.campa.chronicle.files;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "attachment")
@Getter
@Setter
public class Attachment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;

    private String contentType;
    private long sizeBytes;

    @JsonIgnore
    @Column(nullable = false)
    private String storedName;

    private Double latitude;
    private Double longitude;
    private Instant capturedAt;

    @Column(length = 500)
    private String caption;

    private String credit;

    private Long uploadedById;

    /** Public files (published newsletter media) can be served without login. */
    private boolean publicFile;

    private Instant createdAt = Instant.now();
}
