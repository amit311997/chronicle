package in.gov.campa.chronicle.newsletter;

import java.util.List;
import java.util.Map;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.security.CurrentUser;

@RestController
@RequestMapping("/api/newsletters")
public class NewsletterController {
    private final NewsletterService service;
    private final CurrentUser current;
    private final ObjectMapper mapper;

    public NewsletterController(NewsletterService service, CurrentUser current, ObjectMapper mapper) {
        this.service = service;
        this.current = current;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<NewsletterDto> list() {
        return service.listAll(current.get()).stream().map(n -> NewsletterDto.of(n, mapper, false, true)).toList();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public NewsletterDto get(@PathVariable Long id) {
        Newsletter n = service.get(current.get(), id);
        return NewsletterDto.of(n, mapper, true, true, service.editions(n, false));
    }

    /** Creates the Hindi (or other language) edition of an issue via Bhashini; returns the existing one if present. */
    @PostMapping("/{id}/translate")
    @Transactional
    public NewsletterDto translate(@PathVariable Long id, @RequestParam(defaultValue = "hi") String target) {
        Newsletter n = service.translateIssue(current.get(), id, target);
        return NewsletterDto.of(n, mapper, true, true, service.editions(n, false));
    }

    @PostMapping
    @Transactional
    public NewsletterDto create(@RequestBody NewsletterService.NewsletterRequest req) {
        return NewsletterDto.of(service.create(current.get(), req), mapper, true, true);
    }

    @PutMapping("/{id}")
    @Transactional
    public NewsletterDto update(@PathVariable Long id, @RequestBody NewsletterService.NewsletterRequest req) {
        return NewsletterDto.of(service.update(current.get(), id, req), mapper, true, true);
    }

    @PostMapping("/auto-compose")
    @Transactional
    public NewsletterDto autoCompose(@RequestBody Map<String, Object> body) {
        Object t = body.get("templateId");
        return NewsletterDto.of(service.autoCompose(current.get(), (String) body.get("quarter"),
                (String) body.get("finYear"), t == null ? null : Integer.valueOf(t.toString())), mapper, true, true);
    }

    /** Compile one issue from Harit GyaanKosh items selected across many divisions (AI-edited, credited). */
    @PostMapping("/compose")
    @Transactional
    public NewsletterDto compose(@RequestBody NewsletterService.ComposeRequest body) {
        return NewsletterDto.of(service.compose(current.get(), body), mapper, true, true);
    }

    @PostMapping("/{id}/add-content/{contentId}")
    @Transactional
    public NewsletterDto addContent(@PathVariable Long id, @PathVariable Long contentId) {
        return NewsletterDto.of(service.addFromContent(current.get(), id, contentId), mapper, true, true);
    }

    @PostMapping("/{id}/submit")
    @Transactional
    public NewsletterDto submit(@PathVariable Long id) {
        return NewsletterDto.of(service.submit(current.get(), id), mapper, true, true);
    }

    @PostMapping("/{id}/return")
    @Transactional
    public NewsletterDto returnIssue(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return NewsletterDto.of(service.returnForChanges(current.get(), id, body.get("comment")), mapper, true, true);
    }

    @PostMapping("/{id}/publish")
    @Transactional
    public NewsletterDto publish(@PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean shareSocial,
            @RequestParam(defaultValue = "false") boolean headline) {
        return NewsletterDto.of(service.publish(current.get(), id, shareSocial, headline), mapper, true, true);
    }

    @PostMapping("/{id}/archive")
    @Transactional
    public NewsletterDto archive(@PathVariable Long id) {
        return NewsletterDto.of(service.unpublish(current.get(), id), mapper, true, true);
    }

    public record HeadlineRequest(boolean on, String text) {}

    @PostMapping("/{id}/headline")
    @Transactional
    public NewsletterDto headline(@PathVariable Long id, @RequestBody HeadlineRequest req) {
        return NewsletterDto.of(service.setHeadline(current.get(), id, req.on(), req.text()), mapper, true, true);
    }

    @GetMapping("/{id}/share-links")
    @Transactional(readOnly = true)
    public Map<String, Object> shareLinks(@PathVariable Long id) {
        return service.shareLinks(service.get(current.get(), id));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        service.delete(current.get(), id);
    }
}
