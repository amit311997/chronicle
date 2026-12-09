package in.gov.campa.chronicle.ai;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.databind.JsonNode;

import in.gov.campa.chronicle.common.AppProperties;

/** Minimal client for any OpenAI-compatible /chat/completions endpoint (OpenAI, Azure OpenAI, Ollama, vLLM...). */
@Component
public class AiClient {
    private static final Logger log = LoggerFactory.getLogger(AiClient.class);
    private final AppProperties.Ai cfg;
    private final RestClient http;

    public AiClient(AppProperties props) {
        this.cfg = props.ai();
        var rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(10_000);
        rf.setReadTimeout(60_000);
        this.http = RestClient.builder().requestFactory(rf).build();
    }

    public boolean enabled() {
        return cfg != null && cfg.enabled();
    }

    /** Returns the assistant text, or null when AI is not configured / the call failed. */
    public String complete(List<Map<String, String>> messages, double temperature, boolean json) {
        if (!enabled()) return null;
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            if (cfg.model() != null && !cfg.model().isBlank()) body.put("model", cfg.model());
            body.put("messages", messages);
            body.put("temperature", temperature);
            if (json) body.put("response_format", Map.of("type", "json_object"));
            String base = cfg.baseUrl().replaceAll("/+$", "");
            String url = base.contains("/chat/completions") ? base : base + "/chat/completions";
            var req = http.post().uri(url).contentType(MediaType.APPLICATION_JSON);
            if (cfg.apiKey() != null && !cfg.apiKey().isBlank()) {
                req = req.header("Authorization", "Bearer " + cfg.apiKey()).header("api-key", cfg.apiKey());
            }
            JsonNode res = req.body(body).retrieve().body(JsonNode.class);
            if (res == null) return null;
            String text = res.path("choices").path(0).path("message").path("content").asText(null);
            return text == null || text.isBlank() ? null : text.trim();
        } catch (Exception e) {
            log.warn("AI call failed: {}", e.getMessage());
            return null;
        }
    }
}
