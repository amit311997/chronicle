package in.gov.campa.chronicle.lang;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.common.AppProperties;

/**
 * Bhashini (MeitY National Language Translation Mission) ULCA pipeline client.
 * Step 1 - pipeline config call (userID + ulcaApiKey) returns the serviceId, callback URL and inference key for a task.
 * Step 2 - compute call on the callback URL. Configs are cached for 6 hours per task/language pair.
 */
@Component
public class BhashiniClient {
    private static final Logger log = LoggerFactory.getLogger(BhashiniClient.class);
    private final AppProperties.Bhashini cfg;
    private final RestClient http;
    /** JDK HttpClient: unlike HttpURLConnection it allows setting the Origin header the plugin API checks. */
    private final RestClient pluginHttp;
    private final Map<String, Endpoint> cache = new ConcurrentHashMap<>();
    private final ObjectMapper mapper;

    record Endpoint(String serviceId, String callbackUrl, String keyName, String keyValue, Instant at) {}

    public BhashiniClient(AppProperties props, ObjectMapper mapper) {
        this.cfg = props.bhashini();
        this.mapper = mapper;
        var rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(10_000);
        rf.setReadTimeout(60_000);
        this.http = RestClient.builder().requestFactory(rf).build();
        var jdk = new org.springframework.http.client.JdkClientHttpRequestFactory(
                java.net.http.HttpClient.newBuilder().connectTimeout(java.time.Duration.ofSeconds(10)).build());
        jdk.setReadTimeout(java.time.Duration.ofSeconds(60));
        this.pluginHttp = RestClient.builder().requestFactory(jdk).build();
    }

    public boolean enabled() {
        return cfg != null && cfg.enabled();
    }

    public boolean transliterationEnabled() {
        return cfg != null && cfg.ulcaEnabled();
    }

    /** "ULCA", "PLUGIN" or "ULCA+PLUGIN" - for status display. */
    public String mode() {
        if (cfg == null) return "NONE";
        return cfg.ulcaEnabled() && cfg.pluginEnabled() ? "ULCA+PLUGIN" : cfg.ulcaEnabled() ? "ULCA" : cfg.pluginEnabled() ? "PLUGIN" : "NONE";
    }

    /** Translates each input (ULCA pipeline first, then the Website Translation Plugin); null if both fail. */
    public List<String> translate(List<String> texts, String source, String target) {
        if (!enabled() || texts.isEmpty()) return null;
        List<String> r = cfg.ulcaEnabled() ? translateUlca(texts, source, target) : null;
        if (r == null && cfg.pluginEnabled()) r = translatePlugin(texts, source, target);
        return r;
    }

    /** Website Translation Plugin API: {sourceLanguage, targetLanguage, textData:[...]} -> [{source, target}]. */
    private List<String> translatePlugin(List<String> texts, String source, String target) {
        try {
            String origin = cfg.pluginOrigin() == null || cfg.pluginOrigin().isBlank() ? "http://localhost" : cfg.pluginOrigin().replaceAll("/+$", "");
            var req = pluginHttp.post().uri(cfg.pluginUrl()).contentType(MediaType.APPLICATION_JSON)
                    .header("Origin", origin).header("Referer", origin + "/").header("X-Utility-Version", "v3");
            if (cfg.pluginToken() != null && !cfg.pluginToken().isBlank()) req = req.header("auth-token", cfg.pluginToken());
            JsonNode res = parse(req.body(Map.of("sourceLanguage", source, "targetLanguage", target, "textData", texts))
                    .retrieve().body(byte[].class));
            if (res == null || !res.isArray() || res.size() != texts.size()) {
                log.warn("Bhashini plugin returned an unexpected response: {}", res == null ? "empty" : res.toString().substring(0, Math.min(200, res.toString().length())));
                return null;
            }
            List<String> r = new ArrayList<>();
            for (int i = 0; i < texts.size(); i++) {
                String tr = res.get(i).path("target").asText("");
                r.add(tr.isBlank() ? texts.get(i) : tr);
            }
            return r;
        } catch (org.springframework.web.client.RestClientResponseException e) {
            log.warn("Bhashini plugin failed ({}): {} - is the domain '{}' registered with the Bhashini Translation Plugin?",
                    e.getStatusCode().value(), e.getResponseBodyAsString(), cfg.pluginOrigin());
            return null;
        } catch (Exception e) {
            log.warn("Bhashini plugin failed: {}", e.getMessage());
            return null;
        }
    }

    private List<String> translateUlca(List<String> texts, String source, String target) {
        try {
            Endpoint ep = endpoint("translation", source, target);
            if (ep == null) return null;
            List<Map<String, String>> input = texts.stream().map(t -> Map.of("source", t)).toList();
            JsonNode res = compute(ep, "translation", Map.of("language", lang(source, target), "serviceId", ep.serviceId()), input);
            JsonNode out = res == null ? null : res.path("pipelineResponse").path(0).path("output");
            if (out == null || !out.isArray() || out.size() != texts.size()) return null;
            List<String> r = new ArrayList<>();
            out.forEach(o -> r.add(o.path("target").asText("")));
            return r;
        } catch (Exception e) {
            log.warn("Bhashini translation failed: {}", e.getMessage());
            cache.remove("translation|" + source + "|" + target);
            return null;
        }
    }

    /** Roman -> Devanagari word suggestions (e.g. "vriksh" -> ["वृक्ष", ...]); null when unavailable. */
    public List<String> transliterate(String word, String target, int suggestions) {
        if (cfg == null || !cfg.ulcaEnabled() || word == null || word.isBlank()) return null;
        try {
            Endpoint ep = endpoint("transliteration", "en", target);
            if (ep == null) return null;
            Map<String, Object> config = new LinkedHashMap<>();
            config.put("language", lang("en", target));
            config.put("serviceId", ep.serviceId());
            config.put("isSentence", word.trim().contains(" "));
            config.put("numSuggestions", suggestions);
            JsonNode res = compute(ep, "transliteration", config, List.of(Map.of("source", word)));
            JsonNode t = res == null ? null : res.path("pipelineResponse").path(0).path("output").path(0).path("target");
            if (t == null || t.isMissingNode()) return null;
            List<String> r = new ArrayList<>();
            if (t.isArray()) t.forEach(x -> r.add(x.asText()));
            else r.add(t.asText());
            return r;
        } catch (Exception e) {
            log.warn("Bhashini transliteration failed: {}", e.getMessage());
            cache.remove("transliteration|en|" + target);
            return null;
        }
    }

    private static Map<String, String> lang(String source, String target) {
        return Map.of("sourceLanguage", source, "targetLanguage", target);
    }

    private Endpoint endpoint(String task, String source, String target) {
        String key = task + "|" + source + "|" + target;
        Endpoint ep = cache.get(key);
        if (ep != null && ep.at().isAfter(Instant.now().minusSeconds(6 * 3600))) return ep;
        Map<String, Object> body = Map.of(
                "pipelineTasks", List.of(Map.of("taskType", task, "config", Map.of("language", lang(source, target)))),
                "pipelineRequestConfig", Map.of("pipelineId", cfg.pipelineId()));
        JsonNode res = parse(http.post().uri(cfg.configUrl()).contentType(MediaType.APPLICATION_JSON)
                .header("userID", cfg.userId()).header("ulcaApiKey", cfg.apiKey())
                .body(body).retrieve().body(byte[].class));
        if (res == null) return null;
        String serviceId = res.path("pipelineResponseConfig").path(0).path("config").path(0).path("serviceId").asText(null);
        JsonNode inf = res.path("pipelineInferenceAPIEndPoint");
        String url = inf.path("callbackUrl").asText(null);
        String name = inf.path("inferenceApiKey").path("name").asText("Authorization");
        String value = inf.path("inferenceApiKey").path("value").asText(null);
        if (serviceId == null || url == null || value == null) {
            log.warn("Bhashini config for {} {}->{} returned no service", task, source, target);
            return null;
        }
        ep = new Endpoint(serviceId, url, name, value, Instant.now());
        cache.put(key, ep);
        return ep;
    }

    private JsonNode compute(Endpoint ep, String task, Map<String, Object> config, List<Map<String, String>> input) {
        Map<String, Object> body = Map.of(
                "pipelineTasks", List.of(Map.of("taskType", task, "config", config)),
                "inputData", Map.of("input", input));
        return parse(http.post().uri(ep.callbackUrl()).contentType(MediaType.APPLICATION_JSON)
                .header(ep.keyName(), ep.keyValue()).body(body).retrieve().body(byte[].class));
    }

    /** Parses JSON regardless of the response Content-Type header. */
    private JsonNode parse(byte[] s) {
        try {
            return s == null || s.length == 0 ? null : mapper.readTree(s);
        } catch (Exception e) {
            throw new IllegalStateException("Invalid Bhashini response");
        }
    }
}
