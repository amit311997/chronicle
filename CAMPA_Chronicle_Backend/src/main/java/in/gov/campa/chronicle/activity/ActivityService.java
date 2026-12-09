package in.gov.campa.chronicle.activity;

import java.io.InputStream;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.common.AppProperties;

@Service
public class ActivityService {
    private static final Logger log = LoggerFactory.getLogger(ActivityService.class);

    private final ActivityRepository activities;
    private final AppProperties props;
    private final ObjectMapper mapper;
    private final RestClient http;
    private JsonNode logframes;

    public ActivityService(ActivityRepository activities, AppProperties props, ObjectMapper mapper) {
        this.activities = activities;
        this.props = props;
        this.mapper = mapper;
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(Duration.ofSeconds(15));
        f.setReadTimeout(Duration.ofSeconds(60));
        this.http = RestClient.builder().requestFactory(f).build();
    }

    /** Log frame library from the M&E framework (Table 9). */
    public synchronized JsonNode logframes() {
        if (logframes == null) {
            try (InputStream in = new ClassPathResource("seed/logframes.json").getInputStream()) {
                logframes = mapper.readTree(in);
                log.debug("Loaded CAMPA log frame data");
            } catch (Exception e) {
                throw new IllegalStateException("Cannot read log frames", e);
            }
        }
        return logframes;
    }

    /** Find the log frame that best matches an activity name (keyword match). */
    public JsonNode matchLogframe(String activityName, String groupName) {
        String text = ((activityName == null ? "" : activityName) + " " + (groupName == null ? "" : groupName))
                .toLowerCase(Locale.ROOT);
        JsonNode best = null;
        int bestScore = 0;
        for (JsonNode a : logframes().path("activities")) {
            int score = text.contains(a.path("name").asText().toLowerCase(Locale.ROOT)) ? 10 : 0;
            if (text.contains("(" + a.path("code").asText().toLowerCase(Locale.ROOT) + ")")) score += 8;
            for (JsonNode k : a.path("keywords")) if (text.contains(k.asText())) score += 3;
            if (score > bestScore) {
                bestScore = score;
                best = a;
            }
        }
        return best;
    }

    @Transactional
    public int seedFromLogframes() {
        int n = 0;
        for (JsonNode a : logframes().path("activities")) {
            String code = a.path("code").asText();
            n += upsert(code, a.path("name").asText(), a.path("category").asText(), null, null, "SEED");
        }
        for (String[] other : new String[][] { { "OTH-COMM", "Community and Livelihood" },
                { "OTH-SCI", "Science and Innovation" }, { "OTH-POL", "Policy and Governance" },
                { "OTH-EVT", "Upcoming Events and Opportunities" } }) {
            n += upsert(other[0], other[1], "OTHER", null, null, "SEED");
        }
        log.info("Seeded {} activity record(s) from log frames", n);
        return n;
    }

    public record SyncResult(boolean apiReachable, int created, int total, String message) {}

    /**
     * Pull activity / sub-activity list from the CAMPA progress API. When the API is unavailable,
     * activities from the M&E framework log frames are used instead.
     */
    @Transactional
    public SyncResult syncFromCampa(String finYear) {
        String fy = finYear == null || finYear.isBlank() ? props.campa().defaultFinYear() : finYear;
        log.debug("Starting CAMPA activity sync for financial year {}", fy);
        String url = UriComponentsBuilder.fromUriString(props.campa().progressUrl())
                .queryParam("state_id", 0).queryParam("div_id", 0).queryParam("fin_year", fy)
                .queryParam("work_type", 0).queryParam("unit", 0).queryParam("sub_activity", 0)
                .queryParam("activity", 0).toUriString();
        try {
            String body = http.get().uri(url).retrieve().body(String.class);
            JsonNode root = mapper.readTree(body);
            List<JsonNode> rows = new ArrayList<>();
            collectRows(root, rows);
            int created = 0;
            Map<String, Boolean> seen = new LinkedHashMap<>();
            for (JsonNode r : rows) {
                String activity = pick(r, "activity_name", "activityName", "activity", "main_activity");
                String sub = pick(r, "sub_activity_name", "subActivityName", "sub_activity", "subactivity");
                if (activity == null && sub == null) continue;
                String name = sub != null ? sub : activity;
                String id = pick(r, "sub_activity_id", "subActivityId", "activity_id", "activityId", "id");
                String code = "API-" + (id != null ? id : Integer.toHexString(name.toLowerCase(Locale.ROOT).hashCode()));
                if (seen.put(code, true) != null) continue;
                String category = guessCategory(activity + " " + name);
                created += upsert(code, name, category, sub != null ? activity : null,
                        pick(r, "unit", "unit_name", "unitName"), "CAMPA_API");
                Activity a = activities.findByCode(code).orElseThrow();
                a.setWorkType(pick(r, "work_type", "workType", "work_type_name"));
                a.setExternalId(id);
            }
            SyncResult result = new SyncResult(true, created, (int) activities.count(),
                    rows.isEmpty() ? "CAMPA API returned no rows" : "Synced " + seen.size() + " activities from CAMPA");
            log.info("CAMPA activity sync completed: created={}, total={}", result.created(), result.total());
            return result;
        } catch (Exception e) {
            log.warn("CAMPA activity API unavailable: {}", e.getMessage());
            int created = seedFromLogframes();
            return new SyncResult(false, created, (int) activities.count(),
                    "CAMPA API unavailable (" + e.getMessage() + "). Using M&E framework activity list.");
        }
    }

    private void collectRows(JsonNode n, List<JsonNode> out) {
        if (n == null) return;
        if (n.isArray()) {
            for (JsonNode x : n) {
                if (x.isObject() && x.size() > 0 && !hasNestedArray(x)) out.add(x);
                else collectRows(x, out);
            }
        } else if (n.isObject()) {
            Iterator<JsonNode> it = n.elements();
            while (it.hasNext()) {
                JsonNode c = it.next();
                if (c.isContainerNode()) collectRows(c, out);
            }
        }
    }

    private boolean hasNestedArray(JsonNode o) {
        Iterator<JsonNode> it = o.elements();
        while (it.hasNext()) if (it.next().isArray()) return true;
        return false;
    }

    private int upsert(String code, String name, String category, String group, String unit, String source) {
        var existing = activities.findByCode(code);
        Activity a = existing.orElseGet(Activity::new);
        a.setCode(code);
        a.setName(name);
        a.setCategory(category);
        a.setGroupName(group);
        if (unit != null) a.setUnit(unit);
        a.setSource(source);
        a.setActive(true);
        a.setSyncedAt(Instant.now());
        activities.save(a);
        return existing.isPresent() ? 0 : 1;
    }

    private String guessCategory(String text) {
        JsonNode lf = matchLogframe(text, null);
        if (lf != null) return lf.path("category").asText();
        return "OTHER";
    }

    private static String pick(JsonNode n, String... keys) {
        for (String k : keys) {
            Iterator<String> it = n.fieldNames();
            while (it.hasNext()) {
                String f = it.next();
                if (f.equalsIgnoreCase(k) && !n.get(f).isNull() && !n.get(f).asText().isBlank()) return n.get(f).asText();
            }
        }
        return null;
    }
}
