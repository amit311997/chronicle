package in.gov.campa.chronicle.content;

import java.util.List;

import com.fasterxml.jackson.databind.JsonNode;

/** Story sections and suggested word limits from the CAMPA Chronicle Newsletter Guidelines. */
public final class ContentSections {
    public record Section(String key, String label, int minWords, int maxWords, String hint) {}

    public static final List<Section> ALL = List.of(
            new Section("background", "Background and Context", 300, 350,
                    "Site/activity context, need, location, and key issue"),
            new Section("intervention", "Activity/Intervention Undertaken", 400, 500,
                    "Intervention, approach, activities, stakeholders, and timeline"),
            new Section("achievements", "Key Achievements/Results", 400, 500,
                    "Outputs, measurable achievements, and changes observed"),
            new Section("impact", "Impact/Significance", 100, 200,
                    "Ecological, social, institutional, or landscape-level significance"),
            new Section("challenges", "Challenges Addressed", 200, 250, "Challenges and measures taken"),
            new Section("bestPractices", "Best Practices, Innovation & Lessons Learnt", 350, 400,
                    "Innovation, good practices, replication/scaling, and lessons"),
            new Section("benefits", "Community/Ecological Benefits", 300, 400,
                    "Benefits to forests, wildlife, biodiversity, communities, and livelihoods"),
            new Section("wayForward", "Way Forward", 200, 400,
                    "Sustainability, continuation, replication/scaling, and next steps"));

    private ContentSections() {}

    public static String text(JsonNode sections, String key) {
        if (sections == null || !sections.hasNonNull(key)) return "";
        return sections.get(key).asText("").strip();
    }

    public static boolean hasAny(JsonNode sections) {
        return sections != null && ALL.stream().anyMatch(s -> !text(sections, s.key()).isEmpty());
    }

    /** First one or two sentences (max ~600 chars) - used as the summary / lead. */
    public static String lead(String text) {
        if (text == null || text.isBlank()) return null;
        String t = text.strip().replaceAll("\\s+", " ");
        int end = -1, sentences = 0;
        for (int i = 0; i < t.length() && i < 600; i++) {
            char ch = t.charAt(i);
            if ((ch == '.' || ch == '!' || ch == '?' || ch == '\u0964') && (i + 1 == t.length() || t.charAt(i + 1) == ' ')) {
                end = i + 1;
                if (++sentences == 2) break;
            }
        }
        if (end < 0) end = Math.min(t.length(), 600);
        return t.substring(0, end).strip();
    }
}
