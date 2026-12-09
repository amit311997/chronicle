package in.gov.campa.chronicle.master;

import java.time.Instant;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;

import in.gov.campa.chronicle.common.ApiException;

/**
 * State -> Circle -> Division hierarchy. Served from the database (seeded from the bundled PARIVESH snapshot);
 * a state / circle without rows is fetched live from PARIVESH on first use, and National can refresh on demand.
 */
@Service
public class LocationService {
    private static final Logger log = LoggerFactory.getLogger(LocationService.class);

    private final MasterStateRepository states;
    private final MasterCircleRepository circles;
    private final MasterDivisionRepository divisions;
    private final PariveshMasterClient parivesh;

    public LocationService(MasterStateRepository states, MasterCircleRepository circles, MasterDivisionRepository divisions,
            PariveshMasterClient parivesh) {
        this.states = states;
        this.circles = circles;
        this.divisions = divisions;
        this.parivesh = parivesh;
    }

    @Transactional(readOnly = true)
    public List<StateDto> states() {
        return states.findByActiveTrueOrderByNameAsc().stream().map(LocationService::dto).toList();
    }

    @Transactional
    public List<CircleDto> circles(Integer stateId) {
        requireState(stateId);
        if (circles.countByStateId(stateId) == 0) {
            try {
                upsertCircles(stateId, parivesh.circles(stateId));
            } catch (IllegalStateException e) {
                log.warn("Circles for state {} unavailable: {}", stateId, e.getMessage());
            }
        }
        return circles.findByStateIdOrderByNameAsc(stateId).stream().map(LocationService::dto).toList();
    }

    /** Divisions of a circle, or of the whole state when {@code circleId} is null. */
    @Transactional
    public List<DivisionDto> divisions(Integer stateId, Long circleId) {
        requireState(stateId);
        if (circleId == null) return divisions.findByStateIdOrderByNameAsc(stateId).stream().map(LocationService::dto).toList();
        if (circles.findByStateIdAndCircleId(stateId, circleId).isEmpty()) throw ApiException.notFound("Circle");
        if (divisions.countByStateIdAndCircleId(stateId, circleId) == 0) {
            try {
                upsertDivisions(stateId, circleId, parivesh.divisions(stateId, circleId));
            } catch (IllegalStateException e) {
                log.warn("Divisions for circle {} unavailable: {}", circleId, e.getMessage());
            }
        }
        return divisions.findByStateIdAndCircleIdOrderByNameAsc(stateId, circleId).stream().map(LocationService::dto).toList();
    }

    /** div_id -> division (with its circle) for joining APO works to the hierarchy. */
    @Transactional(readOnly = true)
    public Map<Long, DivisionDto> divisionsById(Collection<Long> divIds) {
        Map<Long, DivisionDto> out = new HashMap<>();
        if (divIds.isEmpty()) return out;
        for (MasterDivision d : divisions.findByDivIdIn(divIds)) out.putIfAbsent(d.getDivId(), dto(d));
        return out;
    }

    /** Re-fetches circles and divisions from PARIVESH for one state, or all states when {@code stateId} is null. */
    @Transactional
    public SyncResultDto sync(Integer stateId) {
        List<MasterState> targets = stateId == null ? states.findByActiveTrueOrderByNameAsc() : List.of(requireState(stateId));
        log.debug("Starting PARIVESH hierarchy sync for {} state(s)", targets.size());
        int[] n = { 0, 0 };
        int failed = 0;
        for (MasterState s : targets) {
            try {
                List<PariveshMasterClient.Circle> cs = parivesh.circles(s.getId());
                add(n, upsertCircles(s.getId(), cs));
                for (PariveshMasterClient.Circle c : cs) add(n, upsertDivisions(s.getId(), c.id(), parivesh.divisions(s.getId(), c.id())));
            } catch (IllegalStateException e) {
                failed++;
                log.warn("Hierarchy sync failed for {}: {}", s.getName(), e.getMessage());
            }
        }
        boolean live = failed < targets.size();
        SyncResultDto result = new SyncResultDto("HIERARCHY", live, n[0], n[1], live
                ? "Synced " + (targets.size() - failed) + " state(s) from PARIVESH" + (failed > 0 ? ", " + failed + " failed" : "")
                : "PARIVESH hierarchy API unavailable - existing data kept");
        log.info("PARIVESH hierarchy sync completed: live={}, created={}, updated={}, failedStates={}",
                live, n[0], n[1], failed);
        return result;
    }

    /** Loads the bundled snapshot ([{id, code, name, abbr, censusCode, region, type, circles[{id, name, officeType, divisions[]}]}]). */
    @Transactional
    public int seed(JsonNode snapshot) {
        int n = 0;
        for (JsonNode s : snapshot) {
            int id = s.path("id").asInt();
            MasterState st = states.findById(id).orElseGet(MasterState::new);
            st.setId(id);
            st.setCode(s.path("code").asInt());
            st.setName(displayName(s.path("name").asText()));
            st.setAbbr(s.path("abbr").asText(null));
            st.setCensusCode(s.path("censusCode").asText(null));
            st.setRegionName(s.path("region").asText(null));
            st.setType(s.path("type").asText("S"));
            st.setActive(true);
            states.save(st);
            n++;
            for (JsonNode c : s.path("circles")) {
                long cid = c.path("id").asLong();
                upsertCircles(id, List.of(new PariveshMasterClient.Circle(cid, c.path("name").asText(), c.path("officeType").asText(null))));
                List<PariveshMasterClient.Division> ds = new java.util.ArrayList<>();
                for (JsonNode d : c.path("divisions"))
                    ds.add(new PariveshMasterClient.Division(d.path("id").asLong(), d.path("name").asText(), d.path("officeType").asText(null)));
                upsertDivisions(id, cid, ds);
            }
        }
        return n;
    }

    /** Finds a state by its name (case-insensitive, "&" = "and"), e.g. the PARIVESH login stateName. */
    @Transactional(readOnly = true)
    public java.util.Optional<StateDto> stateByName(String name) {
        if (name == null || name.isBlank()) return java.util.Optional.empty();
        String key = key(name);
        return states.findByActiveTrueOrderByNameAsc().stream().filter(s -> key(s.getName()).equals(key)).findFirst().map(LocationService::dto);
    }

    /** Circle of a division (matched by name within the state), e.g. for a DFO signing in via PARIVESH. */
    @Transactional(readOnly = true)
    public java.util.Optional<String> circleNameOf(String stateName, String divisionName) {
        if (divisionName == null || divisionName.isBlank()) return java.util.Optional.empty();
        String dk = key(divisionName), sk = divKey(divisionName);
        return stateByName(stateName).flatMap(st -> {
            List<MasterDivision> all = divisions.findByStateIdOrderByNameAsc(st.id());
            var exact = all.stream().filter(d -> key(d.getName()).equals(dk)).findFirst();
            // "Haridwar" -> "Haridwar Forest Division": accept a loose match only when it is unambiguous.
            var loose = all.stream().filter(d -> divKey(d.getName()).equals(sk)).map(MasterDivision::getCircleId).distinct().toList();
            Long circleId = exact.map(MasterDivision::getCircleId).orElse(loose.size() == 1 ? loose.get(0) : null);
            return circleId == null ? java.util.Optional.<String>empty()
                    : circles.findByStateIdAndCircleId(st.id(), circleId).map(MasterCircle::getName);
        });
    }

    private static String divKey(String name) {
        return key(name).replaceAll("(campa|territorial|forest|wildlife|sf|social|forestry)*(division|div)$", "");
    }

    /** Uniform display case: PARIVESH sends many names in CAPITALS ("UTTAR PRADESH") - they are shown as "Uttar Pradesh". */
    public static String displayName(String raw) {
        if (raw == null) return null;
        String s = raw.trim().replaceAll("\\s*,\\s*", ", ").replaceAll("\\s+", " ");
        if (s.regionMatches(true, 0, "THE ", 0, 4) && s.length() > 30) s = s.substring(4);
        if (!s.equals(s.toUpperCase()) || s.chars().noneMatch(Character::isLetter)) return s;
        StringBuilder b = new StringBuilder();
        for (String w : s.toLowerCase().split(" ")) {
            if (!b.isEmpty()) b.append(' ');
            if (b.length() > 0 && java.util.Set.of("and", "of", "the", "in", "for", "at").contains(w)) b.append(w);
            else if ((w.matches("[ivx]+") && w.length() <= 4) || w.matches("[^aeiou]+")) b.append(w.toUpperCase());
            else b.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
        }
        return b.toString();
    }

    private static String key(String name) {
        String k = name.toLowerCase().replace("&", "and").replaceAll("[^a-z]", "");
        return k.startsWith("the") && k.length() > 30 ? k.substring(3) : k;
    }

    public long stateCount() {
        return states.count();
    }

    private int[] upsertCircles(int stateId, List<PariveshMasterClient.Circle> list) {
        int[] r = { 0, 0 };
        for (PariveshMasterClient.Circle c : list) {
            if (c.id() == 0 || c.name().isBlank()) continue;
            MasterCircle e = circles.findByStateIdAndCircleId(stateId, c.id()).orElse(null);
            if (e == null) {
                e = new MasterCircle();
                e.setStateId(stateId);
                e.setCircleId(c.id());
                r[0]++;
            } else {
                r[1]++;
            }
            e.setName(displayName(c.name()));
            e.setOfficeType(c.officeType());
            e.setSyncedAt(Instant.now());
            circles.save(e);
        }
        return r;
    }

    private int[] upsertDivisions(int stateId, long circleId, List<PariveshMasterClient.Division> list) {
        int[] r = { 0, 0 };
        for (PariveshMasterClient.Division d : list) {
            if (d.id() == 0 || d.name().isBlank()) continue;
            MasterDivision e = divisions.findByCircleIdAndDivId(circleId, d.id()).orElse(null);
            if (e == null) {
                e = new MasterDivision();
                e.setCircleId(circleId);
                e.setDivId(d.id());
                r[0]++;
            } else {
                r[1]++;
            }
            e.setStateId(stateId);
            e.setName(displayName(d.name()));
            e.setOfficeType(d.officeType());
            e.setSyncedAt(Instant.now());
            divisions.save(e);
        }
        return r;
    }

    private MasterState requireState(Integer stateId) {
        if (stateId == null) throw ApiException.badRequest("stateId is required");
        return states.findById(stateId).filter(MasterState::isActive).orElseThrow(() -> ApiException.notFound("State"));
    }

    private static void add(int[] total, int[] r) {
        total[0] += r[0];
        total[1] += r[1];
    }

    static StateDto dto(MasterState s) {
        return new StateDto(s.getId(), s.getCode(), s.getName(), s.getAbbr(), s.getCensusCode(), s.getRegionName(), s.getType());
    }

    static CircleDto dto(MasterCircle c) {
        return new CircleDto(c.getCircleId(), c.getStateId(), c.getName(), c.getOfficeType());
    }

    static DivisionDto dto(MasterDivision d) {
        return new DivisionDto(d.getDivId(), d.getCircleId(), d.getStateId(), d.getName(), d.getOfficeType());
    }
}
