package in.gov.campa.chronicle.common;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String corsOrigins,
        String publicBaseUrl,
        String uploadDir,
        Jwt jwt,
        Bootstrap bootstrap,
        Parivesh parivesh,
        Campa campa,
        Ai ai,
        Push push,
        Social social,
        Bhashini bhashini,
        Pdf pdf) {

    /**
     * Bhashini (MeitY). Two modes:
     * ULCA pipeline (userId + apiKey from "My Profile" on bhashini.gov.in) - translation + transliteration;
     * Website Translation Plugin (pluginUrl, no key) - translation only, authorised by the registered site domain
     * sent as Origin (pluginOrigin, defaults to the public base URL; localhost works for development).
     */
    public record Bhashini(String userId, String apiKey, String pipelineId, String configUrl,
            String pluginUrl, String pluginOrigin, String pluginToken) {
        public boolean ulcaEnabled() {
            return userId != null && !userId.isBlank() && apiKey != null && !apiKey.isBlank();
        }

        public boolean pluginEnabled() {
            return pluginUrl != null && !pluginUrl.isBlank();
        }

        public boolean enabled() {
            return ulcaEnabled() || pluginEnabled();
        }
    }

    /** Design-faithful newsletter PDF: headless Chrome / Edge prints the Angular print view. */
    public record Pdf(String browserPath, String renderBaseUrl, int timeoutSeconds) {}

    public record Jwt(String secret, long ttlMinutes) {}

    public record Bootstrap(String adminUsername, String adminPassword) {}

    /**
     * PARIVESH role ids (roleNameAbbreviationDtos[].roleId) allowed into the portal, by jurisdiction.
     * Users holding none of these roles are refused.
     */
    public record Parivesh(String loginUrl, String secretKey, java.util.List<Long> nationalRoleIds,
            java.util.List<Long> stateRoleIds, java.util.List<Long> divisionRoleIds) {
        public Parivesh {
            nationalRoleIds = nationalRoleIds == null ? java.util.List.of() : nationalRoleIds;
            stateRoleIds = stateRoleIds == null ? java.util.List.of() : stateRoleIds;
            divisionRoleIds = divisionRoleIds == null ? java.util.List.of() : divisionRoleIds;
        }
    }

    public record Campa(String progressUrl, String defaultFinYear) {}

    public record Ai(String baseUrl, String apiKey, String model) {
        public boolean enabled() {
            return baseUrl != null && !baseUrl.isBlank();
        }
    }

    public record Push(String publicKey, String privateKey, String subject) {}

    public record Social(String twitterWebhook, String facebookPageId, String facebookToken, String linkedinWebhook) {}
}
