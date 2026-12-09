package in.gov.campa.chronicle.push;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "notification", indexes = @Index(columnList = "userId,readFlag"))
@Getter
@Setter
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Null = broadcast to everybody. */
    private Long userId;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String body;

    private String url;

    @Column(name = "readFlag")
    private boolean read;

    private Instant createdAt = Instant.now();
}
