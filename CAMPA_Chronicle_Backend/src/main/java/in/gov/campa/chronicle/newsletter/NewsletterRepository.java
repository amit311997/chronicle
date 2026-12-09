package in.gov.campa.chronicle.newsletter;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsletterRepository extends JpaRepository<Newsletter, Long> {
    Optional<Newsletter> findBySlug(String slug);

    List<Newsletter> findByStatusOrderByPublishedAtDesc(Newsletter.Status status);

    List<Newsletter> findAllByOrderByUpdatedAtDesc();

    Optional<Newsletter> findFirstByHeadlineTrueAndStatus(Newsletter.Status status);

    List<Newsletter> findByHeadlineTrue();

    long countByStatus(Newsletter.Status status);

    List<Newsletter> findByTranslationOfId(Long id);
}
