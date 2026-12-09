package in.gov.campa.chronicle.newsletter;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;

/** Anonymous endpoints used by the public CAMPA Chronicle reader and the site-wide headline banner. */
@RestController
@RequestMapping("/api/public")
public class PublicNewsletterController {
    private final NewsletterRepository repo;
    private final NewsletterService service;
    private final ObjectMapper mapper;

    public PublicNewsletterController(NewsletterRepository repo, NewsletterService service, ObjectMapper mapper) {
        this.repo = repo;
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/newsletters")
    @Transactional(readOnly = true)
    public List<NewsletterDto> list(@RequestParam(required = false) String q,
            @RequestParam(required = false) String finYear) {
        return repo.findByStatusOrderByPublishedAtDesc(Newsletter.Status.PUBLISHED).stream()
                .filter(n -> finYear == null || finYear.isBlank() || finYear.equals(n.getFinYear()))
                .filter(n -> q == null || q.isBlank() || (n.getTitle() + " " + n.getTheme() + " " + n.getSubtitle())
                        .toLowerCase().contains(q.toLowerCase()))
                .map(n -> NewsletterDto.of(n, mapper, false, false)).toList();
    }

    @GetMapping("/newsletters/{slug}")
    @Transactional
    public NewsletterDto get(@PathVariable String slug) {
        Newsletter n = service.viewPublic(slug);
        return NewsletterDto.of(n, mapper, true, false, service.editions(n, true));
    }

    @GetMapping("/newsletters/{slug}/share-links")
    @Transactional(readOnly = true)
    public Map<String, Object> share(@PathVariable String slug) {
        return repo.findBySlug(slug).filter(n -> n.getStatus() == Newsletter.Status.PUBLISHED)
                .map(service::shareLinks).orElse(Map.of());
    }

    @GetMapping("/headline")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> headline() {
        return repo.findFirstByHeadlineTrueAndStatus(Newsletter.Status.PUBLISHED)
                .<ResponseEntity<Map<String, Object>>>map(n -> ResponseEntity.ok(Map.of(
                        "id", n.getId(), "slug", n.getSlug(), "title", n.getTitle(),
                        "text", n.getHeadlineText() == null ? n.getTitle() : n.getHeadlineText(),
                        "templateId", n.getTemplateId())))
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/newsletter-templates")
    public List<NewsletterTemplates.Template> templates() {
        return NewsletterTemplates.ALL;
    }
}
