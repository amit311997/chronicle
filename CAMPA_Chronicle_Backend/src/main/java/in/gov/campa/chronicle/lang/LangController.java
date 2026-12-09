package in.gov.campa.chronicle.lang;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.common.ApiException;

@RestController
@RequestMapping("/api/lang")
public class LangController {
    private final TranslationService service;

    public LangController(TranslationService service) {
        this.service = service;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of("engine", service.engine(), "available", service.available(), "bhashiniMode", service.bhashiniMode(),
                "transliteration", service.transliterationAvailable(), "languages", TranslationService.LANGUAGES);
    }

    public record TranslateRequest(List<String> texts, List<Boolean> html, String source, String target) {}

    @PostMapping("/translate")
    public TranslationService.Result translate(@RequestBody TranslateRequest r) {
        if (r.texts() == null || r.texts().isEmpty()) throw ApiException.badRequest("Nothing to translate");
        if (r.texts().size() > 300) throw ApiException.badRequest("Too many fields");
        return service.translateFields(r.texts(), r.html() == null ? List.of() : r.html(),
                r.source() == null ? "en" : r.source(), r.target() == null ? "hi" : r.target());
    }

    public record TransliterateRequest(String text, String target) {}

    /** Bhashini transliteration suggestions; empty list when Bhashini is not configured (the app then uses its offline scheme). */
    @PostMapping("/transliterate")
    public Map<String, Object> transliterate(@RequestBody TransliterateRequest r) {
        if (r.text() == null || r.text().length() > 200) throw ApiException.badRequest("Send one word or a short phrase");
        List<String> s = service.transliterate(r.text(), r.target() == null ? "hi" : r.target());
        return Map.of("suggestions", s == null ? List.of() : s, "engine", s == null ? "OFFLINE" : "BHASHINI");
    }
}
