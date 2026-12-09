package in.gov.campa.chronicle.dashboard;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.ai.AiService;
import in.gov.campa.chronicle.content.ContentService;
import in.gov.campa.chronicle.content.NewsComponent;
import in.gov.campa.chronicle.security.CurrentUser;

@RestController
public class DashboardController {
    private final DashboardService dashboard;
    private final CurrentUser current;
    private final AiService ai;
    private final ObjectMapper mapper;

    public DashboardController(DashboardService dashboard, CurrentUser current, AiService ai, ObjectMapper mapper) {
        this.dashboard = dashboard;
        this.current = current;
        this.ai = ai;
        this.mapper = mapper;
    }

    @GetMapping("/api/dashboard")
    public Map<String, Object> stats(@RequestParam(required = false) NewsComponent component,
            @RequestParam(required = false) String quarter,
            @RequestParam(required = false) String finYear,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String circle,
            @RequestParam(required = false) String division,
            @RequestParam(required = false) String category) {
        return dashboard.stats(current.get(),
                new ContentService.Filter(null, component, quarter, finYear, state, category, null, null, circle, division));
    }

    public record ChatRequest(String message, List<AiService.ChatTurn> history) {}

    @PostMapping("/api/chat")
    public Map<String, Object> chat(@RequestBody ChatRequest req) {
        var u = current.get();
        String stats;
        try {
            stats = mapper.writeValueAsString(dashboard.stats(u, null));
        } catch (Exception e) {
            stats = null;
        }
        return Map.of("reply", ai.chat(u, req.message(), req.history(), stats), "ai", ai.llmEnabled());
    }

    @PostMapping("/api/public/chat")
    public Map<String, Object> publicChat(@RequestBody ChatRequest req) {
        String msg = req.message() == null ? "" : req.message();
        if (msg.length() > 1000) msg = msg.substring(0, 1000);
        return Map.of("reply", ai.chat(null, msg, req.history() == null ? List.of() : req.history(), null),
                "ai", ai.llmEnabled());
    }
}
