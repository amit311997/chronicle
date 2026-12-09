package in.gov.campa.chronicle.content;

import java.util.Arrays;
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

import in.gov.campa.chronicle.ai.AiService;
import in.gov.campa.chronicle.security.CurrentUser;

@RestController
@RequestMapping("/api/content")
public class ContentController {
    private final ContentService service;
    private final CurrentUser current;
    private final ObjectMapper mapper;
    private final AiService ai;

    public ContentController(ContentService service, CurrentUser current, ObjectMapper mapper, AiService ai) {
        this.service = service;
        this.current = current;
        this.mapper = mapper;
        this.ai = ai;
    }

    @GetMapping("/meta")
    public Map<String, Object> meta() {
        return Map.of(
                "components", Arrays.stream(NewsComponent.values())
                        .map(c -> Map.of("value", c.name(), "label", c.getLabel())).toList(),
                "quarters", List.of(
                        Map.of("value", "Q1", "label", "Quarter I (Apr-Jun)", "theme", "Preparing the Ground for Restoration"),
                        Map.of("value", "Q2", "label", "Quarter II (Jul-Sep)",                         "theme", "Season of Restoration"),
                                                Map.of("value", "Q3", "label", "Quarter III (Oct-Dec)", "theme", "Nurturing Forest Recovery"),
                                                Map.of("value", "Q4", "label", "Quarter IV (Jan-Mar)", "theme", "Measuring Impact, Inspiring Change")),
                "categories", List.of(
                        Map.of("value", "MANDATORY", "label", "Mandatory Activities"),
                        Map.of("value", "NPV", "label", "NPV Activities"),
                        Map.of("value", "OTHER", "label", "Other Activities"),
                        Map.of("value", "SCHEME", "label", "National Schemes")));
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<ContentDto> list(@RequestParam(required = false) ContentItem.Status status,
            @RequestParam(required = false) NewsComponent component,
            @RequestParam(required = false) String quarter,
            @RequestParam(required = false) String finYear,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean mine,
            @RequestParam(required = false) String circle,
            @RequestParam(required = false) String division) {
        return service.list(current.get(),
                new ContentService.Filter(status, component, quarter, finYear, state, category, q, mine, circle, division)).stream()
                .map(c -> ContentDto.of(c, mapper)).toList();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ContentDto get(@PathVariable Long id) {
        return ContentDto.of(service.getVisible(current.get(), id), mapper);
    }

    @PostMapping
    @Transactional
    public ContentDto create(@RequestBody ContentService.ContentRequest req) {
        return ContentDto.of(service.create(current.get(), req), mapper);
    }

    @PutMapping("/{id}")
    @Transactional
    public ContentDto update(@PathVariable Long id, @RequestBody ContentService.ContentRequest req) {
        return ContentDto.of(service.update(current.get(), id, req), mapper);
    }

    @PostMapping("/{id}/submit")
    @Transactional
    public ContentDto submit(@PathVariable Long id) {
        return ContentDto.of(service.submit(current.get(), id), mapper);
    }

    public record ReviewRequest(String action, String comment) {}

    @PostMapping("/{id}/review")
    @Transactional
    public ContentDto review(@PathVariable Long id, @RequestBody ReviewRequest req) {
        return ContentDto.of(service.review(current.get(), id, req.action(), req.comment()), mapper);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        service.delete(current.get(), id);
    }

    /** AI writing assistant: improve/condense text, suggest headline, summary and component. */
    @PostMapping("/ai-assist")
    public Map<String, Object> assist(@RequestBody Map<String, String> body) {
        current.get();
        return ai.contentAssist(body.getOrDefault("task", "summary"), body.getOrDefault("title", ""),
                body.getOrDefault("text", ""));
    }
}
