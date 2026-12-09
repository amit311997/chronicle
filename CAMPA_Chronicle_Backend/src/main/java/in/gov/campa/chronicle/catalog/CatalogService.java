package in.gov.campa.chronicle.catalog;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import in.gov.campa.chronicle.agency.AgencySchemeRepository;
import jakarta.annotation.PostConstruct;

/**
 * Master data for Harit GyaanKosh submissions (CAMPA Chronicle Newsletter Guidelines): activity categories,
 * National CAMPA schemes and the quarterly themes with their activity areas and sub-activities.
 */
@Service
public class CatalogService {
    private static final Logger log = LoggerFactory.getLogger(CatalogService.class);

    public record Category(String value, String label, List<String> activities, boolean nationalOnly) {
        Category(String value, String label, List<String> activities) {
            this(value, label, activities, false);
        }
    }

    /** Categories reserved for National CAMPA (IT & Social Media Cell, Editorial, Admin, CEO) and National Institutions. */
    public static final java.util.Set<String> NATIONAL_CATEGORIES = java.util.Set.of("NATIONAL", "INSTITUTIONS");

    public record Area(String code, String title, List<String> items) {}

    public record Quarter(String value, String label, String months, String theme, String intro, List<Area> areas) {}

    public record Catalog(List<Category> categories, List<Quarter> quarters, List<String> schemes, String schemesSource,
            String currentQuarter, String currentFinYear) {}

    static final List<Category> CATEGORIES = List.of(
            new Category("MANDATORY", "A. Mandatory Activities", List.of(
                    "Compensatory Afforestation (CA)",
                    "Integrated Wildlife Management Plan (IWMP) Activities",
                    "Catchment Area Treatment (CAT)")),
            new Category("NPV", "B. Net Present Value (NPV) Activities", List.of(
                    "Artificial Regeneration (AR)",
                    "Assisted Natural Regeneration (ANR)",
                    "Forest Protection and Forest Fire Mitigation",
                    "Soil and Moisture Conservation Works",
                    "Village Relocation",
                    "Establishment and Modernisation of Nurseries",
                    "Supply of Wood-Saving and Improved Cooking Appliances",
                    "Improvement of Wildlife Habitats and Wildlife Corridors",
                    "Forest Infrastructure Development",
                    "Improvement of Community-Level Forest Protection",
                    "Survey and Mapping of Forest Areas")),
            new Category("OTHER", "C. Other Activities", List.of(
                    "Community and Livelihood",
                    "Science and Innovation",
                    "Policy and Governance",
                    "Upcoming Events and Opportunities")),
            new Category("NATIONAL", "D. National CAMPA Activities", List.of(
                    "Governing Body and Executive Committee Meetings",
                    "National Conferences, Workshops and Events",
                    "Capacity Building and Training Programmes",
                    "Awareness, Outreach and Social Media Campaigns",
                    "Publications and Knowledge Products",
                    "Monitoring, Evaluation and Third-Party Assessment",
                    "Other National CAMPA Initiatives"), true),
            new Category("INSTITUTIONS", "E. National Institutions", List.of(
                    "Indian Council of Forestry Research and Education (ICFRE)",
                    "Indian Institute of Forest Management (IIFM)",
                    "Wildlife Institute of India (WII)",
                    "Forest Survey of India (FSI)",
                    "National Tiger Conservation Authority (NTCA)",
                    "Bombay Natural History Society (BNHS)",
                    "Uttarakhand State Council for Science and Technology (UCOST)",
                    "Other National Institution"), true));

    private static final String[] ROMAN = { "I", "II", "III", "IV" };

    private final AgencySchemeRepository registered;
    private List<Quarter> quarters = List.of();

    public CatalogService(AgencySchemeRepository registered) {
        this.registered = registered;
    }

    @PostConstruct
    void load() {
        List<Quarter> out = new ArrayList<>();
        try (var in = new BufferedReader(new InputStreamReader(
                new ClassPathResource("seed/quarter-activities.txt").getInputStream(), StandardCharsets.UTF_8))) {
            String value = null, months = null, theme = null, intro = "", code = null, title = null;
            List<Area> areas = new ArrayList<>();
            List<String> items = null;
            for (String raw; (raw = in.readLine()) != null;) {
                String line = raw.strip();
                if (line.isEmpty() || line.startsWith("# ")) continue;
                char k = line.charAt(0);
                String rest = line.substring(1).strip();
                if (k == '@') {
                    if (items != null) areas.add(new Area(code, title, List.copyOf(items)));
                    if (value != null) out.add(quarter(value, months, theme, intro, areas));
                    String[] p = rest.split("\\|", 3);
                    value = p[0];
                    months = p[1];
                    theme = p[2];
                    intro = "";
                    areas = new ArrayList<>();
                    items = null;
                } else if (k == '>') {
                    intro = rest;
                } else if (k == '#') {
                    if (items != null) areas.add(new Area(code, title, List.copyOf(items)));
                    String[] p = rest.split("\\|", 2);
                    code = p[0];
                    title = p[1];
                    items = new ArrayList<>();
                } else if (k == '-' && items != null) {
                    items.add(rest);
                }
            }
            if (items != null) areas.add(new Area(code, title, List.copyOf(items)));
            if (value != null) out.add(quarter(value, months, theme, intro, areas));
        } catch (Exception e) {
            log.error("Could not load seed/quarter-activities.txt", e);
        }
        quarters = List.copyOf(out);
        log.info("Submission catalog: {} quarters, {} activity areas", quarters.size(),
                quarters.stream().mapToInt(q -> q.areas().size()).sum());
    }

    private static Quarter quarter(String value, String months, String theme, String intro, List<Area> areas) {
        int n = Integer.parseInt(value.substring(1));
        return new Quarter(value, "Quarter " + ROMAN[n - 1] + ": " + months, months, theme, intro, List.copyOf(areas));
    }

    public Catalog catalog() {
        LocalDate today = LocalDate.now();
        Catalog result = new Catalog(CATEGORIES, quarters, schemes(), "REGISTERED", currentQuarter(today), currentFinYear(today));
        log.debug("Catalog requested: quarters={}, schemes={}", result.quarters().size(), result.schemes().size());
        return result;
    }

    /** Theme of a quarter (Q1..Q4), or null. */
    public String theme(String quarter) {
        return quarters.stream().filter(q -> q.value().equalsIgnoreCase(quarter)).map(Quarter::theme).findFirst()
                .orElse(null);
    }

    /** Active schemes registered by National (Agencies -> Scheme Creation), A-Z. */
    public List<String> schemes() {
        List<String> out = new ArrayList<>();
        registered.findByActiveTrueOrderByNameAsc().forEach(s -> {
            if (out.stream().noneMatch(x -> x.equalsIgnoreCase(s.getName()))) out.add(s.getName());
        });
        log.debug("Loaded {} active scheme(s) for the catalog", out.size());
        return out;
    }

    /** April-June = Q1 ... January-March = Q4 (Indian financial year). */
    public static String currentQuarter(LocalDate d) {
        int m = d.getMonthValue();
        return m >= 4 && m <= 6 ? "Q1" : m >= 7 && m <= 9 ? "Q2" : m >= 10 ? "Q3" : "Q4";
    }

    public static String currentFinYear(LocalDate d) {
        int y = d.getMonthValue() >= 4 ? d.getYear() : d.getYear() - 1;
        return y + "-" + (y + 1);
    }
}
