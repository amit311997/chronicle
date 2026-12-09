package in.gov.campa.chronicle.security;

import java.net.URI;
import java.time.Duration;
import java.util.Iterator;
import java.util.Map;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.AppProperties;

/**
 * Calls the PARIVESH integration login API:
 * POST {loginUrl}?secretKey=... with {"username","password"}.
 * Response envelope: {"data": ..., "message": ..., "error": ..., "status": "200"}.
 */
@Component
public class PariveshClient {
    private static final Logger log = LoggerFactory.getLogger(PariveshClient.class);

    private final AppProperties.Parivesh cfg;
    private final ObjectMapper mapper;
    private final RestClient http;

    public PariveshClient(AppProperties props, ObjectMapper mapper) {
        this.cfg = props.parivesh();
        this.mapper = mapper;
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(Objects.requireNonNull(Duration.ofSeconds(15)));
        f.setReadTimeout(Objects.requireNonNull(Duration.ofSeconds(30)));
        this.http = RestClient.builder().requestFactory(f).build();
    }

    public record PariveshRole(Long roleId, String roleName, String roleAbbreviation, Long officeId,
            String officeName, String officeTypeName) {}

    public record PariveshProfile(String username, String fullName, String email, String mobile, String designation,
            String roleName, String stateName, String divisionName, String token, java.util.List<PariveshRole> roles) {}

    public PariveshProfile login(String username, String password) {
        if (cfg.secretKey() == null || cfg.secretKey().isBlank())
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "PARIVESH login is not configured. Set PARIVESH_SECRET_KEY on the server.");
        String loginUrl = cfg.loginUrl();
        if (loginUrl == null || loginUrl.isBlank())
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "PARIVESH login is not configured. Set PARIVESH_LOGIN_URL on the server.");
        String url = UriComponentsBuilder.fromUriString(loginUrl)
                .queryParam("secretKey", cfg.secretKey()).toUriString();
        log.info("PARIVESH login request: POST {}?secretKey=[REDACTED], body fields=[username, password] (values redacted)",
                endpointForLog(url));
        String body;
        try {
            ResponseEntity<String> response = http.post().uri(url).contentType(MediaType.APPLICATION_JSON)
                    .body(Objects.requireNonNull(Map.of("username", username, "password", password)))
                    .retrieve().toEntity(String.class);
            body = response.getBody();
            logResponse(response.getStatusCode(), body);
        } catch (RestClientResponseException e) {
            body = e.getResponseBodyAsString();
            logResponse(e.getStatusCode(), body);
        } catch (Exception e) {
            log.warn("PARIVESH request failed: {}", e.getClass().getSimpleName());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "PARIVESH server is not reachable. Try again later.");
        }
        JsonNode root;
        try {
            root = mapper.readTree(body == null ? "{}" : body);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Unexpected response from PARIVESH");
        }
        String status = root.path("status").asText("");
        JsonNode data = root.path("data");
        boolean ok = (status.isEmpty() || status.startsWith("2")) && !data.isMissingNode() && !data.isNull()
                && !(data.isTextual() && data.asText().isBlank());
        if (!ok) {
            String err = root.path("error").asText("");
            String msg = err.contains("Invalid login credentials") ? "Invalid PARIVESH username or password"
                    : root.path("message").asText("PARIVESH login failed");
            throw new ApiException(HttpStatus.UNAUTHORIZED, msg);
        }
        String token = data.isTextual() ? data.asText()
                : first(data, "token", "accessToken", "access_token", "jwt", "authToken");
        JsonNode user = data.isObject() && data.has("user") ? data.get("user") : data;
        if (user.isObject()) {
            java.util.List<String> keys = new java.util.ArrayList<>();
            user.fieldNames().forEachRemaining(keys::add);
            log.info("PARIVESH profile fields returned: {}", keys);
        }
        java.util.List<PariveshRole> roles = new java.util.ArrayList<>();
        JsonNode dtos = user.path("roleNameAbbreviationDtos");
        if (dtos.isArray()) {
            for (JsonNode d : dtos) {
                roles.add(new PariveshRole(longOrNull(d.path("roleId")), text(d, "roleName"), text(d, "roleAbbreviation"),
                        longOrNull(d.path("officeId")), text(d, "officeName"), text(d, "officeTypeName")));
            }
        }
        log.info("PARIVESH roles returned: {}", roles.stream()
                .map(r -> r.roleId() + ":" + r.roleAbbreviation() + "@" + r.officeName()).toList());
        return new PariveshProfile(
                firstOr(user, username, "username", "userName", "email", "emailId", "loginId"),
                firstOr(user, username, "name", "fullName", "full_name", "userFullName", "displayName", "firstName"),
                firstOr(user, username.contains("@") ? username : null, "email", "emailId", "email_id"),
                first(user, "mobile", "mobileNo", "mobile_no", "phone"),
                first(user, "designation", "designationName"),
                first(user, "role", "roleName", "role_name", "userRole", "roles"),
                first(user, "state", "stateName", "state_name"),
                first(user, "division", "divisionName", "division_name", "forestDivision", "forest_division",
                        "divName", "div_name", "office", "officeName", "district"),
                token, roles);
    }

    private void logResponse(HttpStatusCode status, String body) {
        String safeBody;
        try {
            JsonNode response = mapper.readTree(body == null ? "{}" : body);
            redactSensitiveFields(response);
            safeBody = response.toString();
        } catch (Exception e) {
            safeBody = "<non-JSON response omitted>";
        }
        log.info("PARIVESH login response: status={}, body={}", status.value(), safeBody);
    }

    private static String endpointForLog(String url) {
        try {
            URI uri = URI.create(url);
            if (uri.getScheme() == null || uri.getHost() == null) return "<configured endpoint>";
            return uri.getScheme() + "://" + uri.getHost()
                    + (uri.getPort() < 0 ? "" : ":" + uri.getPort())
                    + (uri.getRawPath() == null ? "" : uri.getRawPath());
        } catch (IllegalArgumentException e) {
            return "<configured endpoint>";
        }
    }

    private static void redactSensitiveFields(JsonNode node) {
        if (node.isObject()) {
            ObjectNode object = (ObjectNode) node;
            for (Map.Entry<String, JsonNode> field : object.properties()) {
                String key = field.getKey().toLowerCase(java.util.Locale.ROOT)
                        .replace("_", "").replace("-", "");
                if (key.contains("token") || key.contains("password") || key.contains("secret")
                        || key.contains("email") || key.contains("mobile") || key.contains("phone")
                        || key.contains("username") || key.equals("name") || key.endsWith("fullname")
                        || key.equals("firstname") || key.equals("lastname") || key.equals("displayname")
                        || key.contains("authorization")
                        || (key.equals("data") && field.getValue().isTextual())) {
                    object.put(field.getKey(), "[REDACTED]");
                } else {
                    redactSensitiveFields(field.getValue());
                }
            }
        } else if (node.isArray()) {
            node.forEach(PariveshClient::redactSensitiveFields);
        }
    }

    private static Long longOrNull(JsonNode v) {
        return v == null || v.isNull() || v.isMissingNode() || !v.canConvertToLong() && !v.asText().matches("\\d+")
                ? null : v.asLong();
    }

    private static String text(JsonNode n, String key) {
        JsonNode v = n.path(key);
        return v.isNull() || v.isMissingNode() || v.asText().isBlank() ? null : v.asText().trim();
    }

    private static String firstOr(JsonNode n, String fallback, String... keys) {
        String v = first(n, keys);
        return v == null ? fallback : v;
    }

    private static String first(JsonNode n, String... keys) {
        if (n == null || !n.isObject()) return null;
        for (String k : keys) {
            Iterator<String> it = n.fieldNames();
            while (it.hasNext()) {
                String f = it.next();
                if (f.equalsIgnoreCase(k)) {
                    JsonNode v = n.get(f);
                    if (v.isArray() && !v.isEmpty()) v = v.get(0);
                    if (v.isObject()) v = v.has("name") ? v.get("name") : v.elements().next();
                    if (v != null && !v.isNull() && !v.asText().isBlank()) return v.asText();
                }
            }
        }
        return null;
    }
}
