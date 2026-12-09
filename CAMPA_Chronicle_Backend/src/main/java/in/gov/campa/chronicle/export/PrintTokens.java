package in.gov.campa.chronicle.export;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * Short-lived tokens that let the headless PDF browser open one newsletter (draft or published) and its media files
 * without a user session. Each token is bound to a single issue and the exact files it references.
 */
@Component
public class PrintTokens {
    private static final long TTL_SECONDS = 180;
    private final SecureRandom random = new SecureRandom();
    private final Map<String, Grant> grants = new ConcurrentHashMap<>();

    public record Grant(Long newsletterId, Set<Long> fileIds, Instant expires) {}

    public String issue(Long newsletterId, Set<Long> fileIds) {
        grants.values().removeIf(g -> g.expires().isBefore(Instant.now()));
        byte[] b = new byte[24];
        random.nextBytes(b);
        String t = Base64.getUrlEncoder().withoutPadding().encodeToString(b);
        grants.put(t, new Grant(newsletterId, Set.copyOf(fileIds), Instant.now().plusSeconds(TTL_SECONDS)));
        return t;
    }

    public void revoke(String token) {
        if (token != null) grants.remove(token);
    }

    public boolean allowsIssue(String token, Long id) {
        Grant g = valid(token);
        return g != null && g.newsletterId().equals(id);
    }

    public boolean allowsFile(String token, Long fileId) {
        Grant g = valid(token);
        return g != null && g.fileIds().contains(fileId);
    }

    private Grant valid(String token) {
        if (token == null) return null;
        Grant g = grants.get(token);
        return g == null || g.expires().isBefore(Instant.now()) ? null : g;
    }
}
