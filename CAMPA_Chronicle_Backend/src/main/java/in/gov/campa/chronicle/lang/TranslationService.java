package in.gov.campa.chronicle.lang;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.ai.AiClient;
import in.gov.campa.chronicle.common.ApiException;

/**
 * English <-> Hindi (and other Indian languages) translation. Bhashini is the primary engine; the configured LLM is
 * the fallback. HTML is translated text-node by text-node so tags, links and formatting survive unchanged.
 */
@Service
public class TranslationService {
    private static final Logger log = LoggerFactory.getLogger(TranslationService.class);

    public static final Map<String, String> LANGUAGES = Map.of("en", "English", "hi", "Hindi");
    private static final Pattern TAG = Pattern.compile("<[^>]*>");
    private static final Pattern LETTER = Pattern.compile("\\p{L}");
    private static final int MAX_SEGMENT = 900;
    private static final int BATCH = 20;

    private final BhashiniClient bhashini;
    private final AiClient ai;
    private final ObjectMapper mapper;

    public TranslationService(BhashiniClient bhashini, AiClient ai, ObjectMapper mapper) {
        this.bhashini = bhashini;
        this.ai = ai;
        this.mapper = mapper;
    }

    public record Result(List<String> texts, String engine) {}

    public String engine() {
        return bhashini.enabled() ? "BHASHINI" : ai.enabled() ? "AI" : "NONE";
    }

    public String bhashiniMode() {
        return bhashini.mode();
    }

    public boolean transliterationAvailable() {
        return bhashini.transliterationEnabled();
    }

    public boolean available() {
        return !"NONE".equals(engine());
    }

    /** Translates a list of fields; html[i] marks rich-text fields. Null / blank values pass through. */
    public Result translateFields(List<String> values, List<Boolean> html, String source, String target) {
        check(source, target);
        log.debug("Translation requested: fields={}, languagePair={}->{}", values.size(), source, target);
        if (!available())
            throw ApiException.badRequest("Hindi translation is not configured. Set BHASHINI_PLUGIN_URL (Bhashini Website Translation Plugin), or BHASHINI_USER_ID + BHASHINI_API_KEY, or an AI endpoint.");
        if (source.equals(target)) return new Result(values, "NONE");
        int total = values.stream().mapToInt(v -> v == null ? 0 : v.length()).sum();
        if (total > 120_000) throw ApiException.badRequest("Too much text to translate at once");

        // Flatten every field into translatable segments, remembering how to rebuild each one.
        List<String> segs = new ArrayList<>();
        List<List<Object>> plans = new ArrayList<>();
        for (int i = 0; i < values.size(); i++) {
            String v = values.get(i);
            List<Object> plan = new ArrayList<>();
            if (v != null && !v.isBlank()) {
                boolean isHtml = i < html.size() && Boolean.TRUE.equals(html.get(i));
                if (isHtml) {
                    Matcher m = TAG.matcher(v);
                    int last = 0;
                    while (m.find()) {
                        addText(plan, segs, v.substring(last, m.start()), true);
                        plan.add(m.group());
                        last = m.end();
                    }
                    addText(plan, segs, v.substring(last), true);
                } else {
                    String[] lines = v.split("\n", -1);
                    for (int l = 0; l < lines.length; l++) {
                        if (l > 0) plan.add("\n");
                        addText(plan, segs, lines[l], false);
                    }
                }
            }
            plans.add(plan);
        }

        List<String> done = new ArrayList<>(segs.size());
        String engine = engine();
        for (int from = 0; from < segs.size(); from += BATCH) {
            List<String> chunk = segs.subList(from, Math.min(segs.size(), from + BATCH));
            List<String> out = bhashini.enabled() ? bhashini.translate(chunk, source, target) : null;
            if (out == null && ai.enabled()) {
                out = aiTranslate(chunk, source, target);
                engine = bhashini.enabled() ? "AI (Bhashini unavailable)" : "AI";
            }
            if (out == null) throw ApiException.badRequest("Bhashini translation did not respond - please try again. (In production the site domain must be registered with the Bhashini Translation Plugin.)");
            done.addAll(out);
        }

        List<String> result = new ArrayList<>();
        for (int i = 0; i < values.size(); i++) {
            String v = values.get(i);
            if (v == null || v.isBlank()) { result.add(v); continue; }
            boolean isHtml = i < html.size() && Boolean.TRUE.equals(html.get(i));
            StringBuilder sb = new StringBuilder();
            for (Object p : plans.get(i)) {
                if (p instanceof Integer idx) {
                    String t = done.get(idx);
                    sb.append(isHtml ? HtmlUtils.htmlEscape(t, "UTF-8") : t);
                } else sb.append(p);
            }
            result.add(sb.toString());
        }
        log.info("Translation completed: fields={}, engine={}", result.size(), engine);
        return new Result(result, engine);
    }

    public String translate(String text, String source, String target, boolean html) {
        return translateFields(java.util.Collections.singletonList(text), List.of(html), source, target).texts().get(0);
    }

    /** Keeps leading / trailing whitespace and splits long text into sentence-sized segments. */
    private static void addText(List<Object> plan, List<String> segs, String raw, boolean html) {
        if (raw.isEmpty()) return;
        String text = html ? HtmlUtils.htmlUnescape(raw) : raw;
        if (!LETTER.matcher(text).find()) { plan.add(raw); return; }
        int a = 0, b = text.length();
        while (a < b && Character.isWhitespace(text.charAt(a))) a++;
        while (b > a && Character.isWhitespace(text.charAt(b - 1))) b--;
        if (a > 0) plan.add(text.substring(0, a));
        String core = text.substring(a, b);
        List<String> parts = new ArrayList<>();
        if (core.length() <= MAX_SEGMENT) parts.add(core);
        else {
            StringBuilder cur = new StringBuilder();
            for (String s : core.split("(?<=[.!?\u0964])\\s+")) {
                if (cur.length() > 0 && cur.length() + s.length() > MAX_SEGMENT) { parts.add(cur.toString()); cur.setLength(0); }
                if (cur.length() > 0) cur.append(' ');
                cur.append(s);
            }
            if (cur.length() > 0) parts.add(cur.toString());
        }
        for (int i = 0; i < parts.size(); i++) {
            if (i > 0) plan.add(" ");
            plan.add(segs.size());
            segs.add(parts.get(i));
        }
        if (b < text.length()) plan.add(text.substring(b));
    }

    private List<String> aiTranslate(List<String> texts, String source, String target) {
        try {
            String out = ai.complete(List.of(
                    Map.of("role", "system", "content", "You are an official Government of India translator (" + LANGUAGES.getOrDefault(source, source)
                            + " to " + LANGUAGES.getOrDefault(target, target) + "). Translate each string faithfully in formal, simple "
                            + LANGUAGES.getOrDefault(target, target) + " (use Devanagari for Hindi). Keep numbers, units, names, acronyms (CAMPA, DFO, NPV, CAT) "
                            + "and punctuation. Return JSON only: {\"t\": [translations in the same order]}."),
                    Map.of("role", "user", "content", mapper.writeValueAsString(Map.of("strings", texts)))), 0.1, true);
            if (out == null) return null;
            JsonNode j = mapper.readTree(out.replaceAll("(?s)^```(?:json)?|```$", "").trim());
            JsonNode t = j.path("t");
            if (!t.isArray() || t.size() != texts.size()) return null;
            List<String> r = new ArrayList<>();
            t.forEach(x -> r.add(x.asText()));
            return r;
        } catch (Exception e) {
            log.warn("AI translation fallback failed");
            return null;
        }
    }

    public List<String> transliterate(String text, String target) {
        check("en", target);
        log.debug("Transliteration requested: target={}", target);
        return bhashini.transliterate(text, target, 5);
    }

    private static void check(String source, String target) {
        if (!LANGUAGES.containsKey(source) || !LANGUAGES.containsKey(target))
            throw ApiException.badRequest("Supported languages: en, hi");
    }
}
