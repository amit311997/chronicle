package in.gov.campa.chronicle.newsletter;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

import in.gov.campa.chronicle.common.AppProperties;

/**
 * Automatic social media sharing on publish. Each channel is optional and enabled through env vars:
 * generic webhooks (Zapier / Make / IFTTT / Buffer) for X and LinkedIn, and the Facebook Graph API for a Page.
 */
@Service
public class SocialShareService {
    private static final Logger log = LoggerFactory.getLogger(SocialShareService.class);
    private final AppProperties.Social cfg;
    private final RestClient http;

    public SocialShareService(AppProperties props) {
        this.cfg = props.social();
        var rf = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(8000);
        rf.setReadTimeout(12000);
        this.http = RestClient.builder().requestFactory(rf).build();
    }

    public List<Map<String, Object>> share(String text, String url, String imageUrl) {
        List<Map<String, Object>> results = new ArrayList<>();
        if (cfg == null) return results;
        if (has(cfg.twitterWebhook())) results.add(webhook("X / Twitter", cfg.twitterWebhook(), text, url, imageUrl));
        if (has(cfg.linkedinWebhook())) results.add(webhook("LinkedIn", cfg.linkedinWebhook(), text, url, imageUrl));
        if (has(cfg.facebookPageId()) && has(cfg.facebookToken())) results.add(facebook(text, url));
        if (results.isEmpty()) {
            results.add(result("auto-share", false, "No social channels configured; use the share buttons"));
        }
        return results;
    }

    public boolean anyConfigured() {
        return cfg != null && (has(cfg.twitterWebhook()) || has(cfg.linkedinWebhook())
                || (has(cfg.facebookPageId()) && has(cfg.facebookToken())));
    }

    private Map<String, Object> webhook(String channel, String hook, String text, String url, String image) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("text", text);
            body.put("url", url);
            body.put("image", image);
            http.post().uri(hook).contentType(MediaType.APPLICATION_JSON).body(body).retrieve().toBodilessEntity();
            return result(channel, true, "Posted");
        } catch (Exception e) {
            log.warn("Social share to {} failed: {}", channel, e.getMessage());
            return result(channel, false, e.getMessage());
        }
    }

    private Map<String, Object> facebook(String text, String url) {
        try {
            var form = new LinkedMultiValueMap<String, String>();
            form.add("message", text);
            form.add("link", url);
            form.add("access_token", cfg.facebookToken());
            http.post().uri("https://graph.facebook.com/v19.0/{page}/feed", cfg.facebookPageId())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().toBodilessEntity();
            return result("Facebook", true, "Posted");
        } catch (Exception e) {
            log.warn("Facebook share failed: {}", e.getMessage());
            return result("Facebook", false, e.getMessage());
        }
    }

    private static Map<String, Object> result(String channel, boolean ok, String message) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("channel", channel);
        m.put("ok", ok);
        m.put("message", message == null ? "" : message.length() > 300 ? message.substring(0, 300) : message);
        return m;
    }

    private static boolean has(String s) {
        return s != null && !s.isBlank();
    }
}
