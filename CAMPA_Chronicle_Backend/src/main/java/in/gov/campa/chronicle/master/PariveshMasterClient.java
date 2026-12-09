package in.gov.campa.chronicle.master;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.common.AppProperties;

/** Thin client for the PARIVESH CAMPA master APIs (circle / division hierarchy and activity headings). */
@Component
public class PariveshMasterClient {
    private final RestClient http;
    private final ObjectMapper mapper;
    private final String base;

    public PariveshMasterClient(AppProperties props, ObjectMapper mapper) {
        this.mapper = mapper;
        String progress = props.campa().progressUrl();
        this.base = progress.substring(0, progress.lastIndexOf('/') + 1);
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(Duration.ofSeconds(10));
        f.setReadTimeout(Duration.ofSeconds(40));
        this.http = RestClient.builder().requestFactory(f).build();
    }

    public record Circle(long id, String name, String officeType) {}

    public record Division(long id, String name, String officeType) {}

    /** One row of getCampaSubHeadings (heading names arrive with stray spaces, so they are trimmed). */
    public record Heading(long id, long parentId, Integer category, String name, Long unitParentId, String unitName, boolean kml,
            boolean species, boolean area, boolean caSite, boolean descriptionSite) {}

    public List<Circle> circles(int stateId) {
        List<Circle> out = new ArrayList<>();
        for (JsonNode n : get("getCircleByStateFromHierarchy", "stateId", stateId))
            out.add(new Circle(n.path("circle_id").asLong(), n.path("circle_name").asText("").trim(), n.path("office_type").asText(null)));
        return out;
    }

    public List<Division> divisions(int stateId, long circleId) {
        List<Division> out = new ArrayList<>();
        for (JsonNode n : get("getDivisionByCircleFromHierarchy", "stateId", stateId, "circleId", circleId))
            out.add(new Division(n.path("div_id").asLong(), n.path("division_name").asText("").trim(), n.path("office_type").asText(null)));
        return out;
    }

    /** headingId 0 = main headings; a sub-activity id with workType 1..5 = the activities of that work type. */
    public List<Heading> subHeadings(long headingId, int workType) {
        List<Heading> out = new ArrayList<>();
        for (JsonNode n : get("getCampaSubHeadings", "heading_id", headingId, "work_type", workType, "rule_5_id", 0)) {
            if (!n.path("is_active").asBoolean(true)) continue;
            out.add(new Heading(n.path("id").asLong(), n.path("parent_id").asLong(), n.path("category").isNumber() ? n.path("category").asInt() : null,
                    n.path("heading").asText("").trim(), n.path("unit_parent_id").isNumber() ? n.path("unit_parent_id").asLong() : null,
                    n.path("unit_name").asText(null), n.path("kml_flag").asBoolean(false), n.path("species_flag").asBoolean(false),
                    n.path("area_flag").asBoolean(false), n.path("ca_site_flag").asBoolean(false),
                    n.path("description_site_flag").asBoolean(false)));
        }
        return out;
    }

    private JsonNode get(String api, Object... params) {
        UriComponentsBuilder b = UriComponentsBuilder.fromUriString(base + api);
        for (int i = 0; i < params.length; i += 2) b.queryParam((String) params[i], params[i + 1]);
        try {
            JsonNode root = mapper.readTree(http.get().uri(b.toUriString()).retrieve().body(String.class));
            JsonNode data = root.path("data");
            if (!data.isArray()) throw new IllegalStateException(root.path("message").asText("Unexpected PARIVESH response"));
            return data;
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("PARIVESH " + api + " unavailable: " + e.getMessage(), e);
        }
    }
}
