package in.gov.campa.chronicle.ai;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import in.gov.campa.chronicle.content.NewsComponent;
import in.gov.campa.chronicle.user.AppUser;

/**
 * AI features. Uses an LLM when AI_BASE_URL is configured; every method has a deterministic, rule-based fallback
 * so the portal works fully offline / on NIC infrastructure without external AI.
 */
@Service
public class AiService {
    private static final Logger log = LoggerFactory.getLogger(AiService.class);

    private final AiClient client;
    private final ObjectMapper mapper;

    public AiService(AiClient client, ObjectMapper mapper) {
        this.client = client;
        this.mapper = mapper;
    }

    public boolean llmEnabled() {
        return client.enabled();
    }

    // ---------------------------------------------------------------- content

    private static final Map<NewsComponent, String[]> KEYWORDS = new LinkedHashMap<>();
    static {
        KEYWORDS.put(NewsComponent.GIS_CORNER, new String[] { "gis", "satellite", "ndvi", "remote sensing", "map", "drone", "kml", "geospatial", "bhuvan" });
        KEYWORDS.put(NewsComponent.SCHEME_SPOTLIGHT, new String[] { "nagar van", "scheme", "green india", "ek ped maa ke naam", "mission", "yojana", "lifE", "amrit" });
        KEYWORDS.put(NewsComponent.FLORA_FAUNA, new String[] { "species", "bird", "flora", "fauna", "wildlife", "orchid", "butterfly", "elephant", "tiger", "biodiversity", "endemic" });
        KEYWORDS.put(NewsComponent.COMMUNITY_LIVELIHOOD, new String[] { "community", "livelihood", "shg", "self help", "jfmc", "vss", "women", "tribal", "income", "villager", "eco-development", "gram sabha" });
        KEYWORDS.put(NewsComponent.SCIENCE_INNOVATION, new String[] { "innovation", "research", "technology", "app ", "iot", "sensor", "mycorrhiza", "clonal", "tissue culture", "biochar", "study" });
        KEYWORDS.put(NewsComponent.POLICY_GOVERNANCE, new String[] { "policy", "guideline", "notification", "governance", "circular", "rules", "order", "steering committee", "audit" });
        KEYWORDS.put(NewsComponent.EVENTS_OPPORTUNITIES, new String[] { "workshop", "training", "event", "webinar", "conference", "competition", "upcoming", "launch", "celebrat", "day " });
        KEYWORDS.put(NewsComponent.SNAPSHOTS, new String[] { "at a glance", "snapshot", "statistics", "achievement figures", "progress", "hectare", "lakh saplings" });
    }

    public NewsComponent classifyComponent(String text) {
        String t = " " + (text == null ? "" : text.toLowerCase(Locale.ROOT)) + " ";
        NewsComponent best = NewsComponent.SUCCESS_STORY;
        int bestHits = 0;
        for (var e : KEYWORDS.entrySet()) {
            int hits = 0;
            for (String k : e.getValue()) if (t.contains(k.toLowerCase(Locale.ROOT))) hits++;
            if (hits > bestHits) {
                bestHits = hits;
                best = e.getKey();
            }
        }
        return best;
    }

    public Map<String, Object> contentAssist(String task, String title, String text) {
        log.debug("AI content assistance requested");
        Map<String, Object> out = new LinkedHashMap<>();
        NewsComponent comp = classifyComponent(title + " " + text);
        out.put("component", comp.name());
        out.put("componentLabel", comp.getLabel());
        out.put("ai", client.enabled());
        String instruction = switch (task == null ? "" : task) {
            case "headline" -> "Suggest one catchy, factual newsletter headline (max 12 words). Return only the headline.";
            case "improve" -> "Rewrite this as an engaging, factual newsletter story in clear English (max 400 words). Keep all facts and numbers.";
            case "social" -> "Write a social media post (max 260 characters) with 2-3 relevant hashtags such as #CAMPA #ForestRestoration.";
            case "translate" -> "Translate this into simple Hindi (Devanagari). Keep numbers and names.";
            default -> "Summarise this in 2-3 sentences (max 80 words) for the newsletter summary field.";
        };
        String result = null;
        if (client.enabled()) {
            result = client.complete(List.of(
                    msg("system", "You are an editor for 'CAMPA Chronicle', the national newsletter of CAMPA, MoEFCC, India. " + instruction),
                    msg("user", "Title: " + title + "\n\n" + text)), 0.5, false);
        }
        if (result == null) result = switch (task == null ? "" : task) {
            case "headline" -> ruleHeadline(title, text);
            case "social" -> draftSocialPost(title, null, List.of());
            case "improve", "translate" -> text;
            default -> firstSentences(text, 2, 480);
        };
        out.put("result", result);
        return out;
    }

    public String editorialNote(String theme, List<String> titles) {
        log.debug("Editorial note requested: storyCount={}", titles.size());
        String rule = "Dear readers,\n\nThis issue of CAMPA Chronicle" + (theme == null ? "" : " - \"" + theme + "\" -")
                + " brings together field stories, data and innovations shared by States/UTs and divisions through the Harit GyaanKosh."
                + (titles.isEmpty() ? "" : " Highlights include " + String.join("; ", titles.subList(0, Math.min(4, titles.size()))) + ".")
                + "\n\nWe thank every forest officer, frontline staff member and community partner whose work is featured here.\n\n- National Editorial Team, CAMPA";
        if (!client.enabled()) return rule;
        String out = client.complete(List.of(
                msg("system", "Write a warm, formal editorial note (max 150 words) for the CAMPA Chronicle newsletter. Sign off as 'National Editorial Team, CAMPA'."),
                msg("user", "Theme: " + theme + "\nStories: " + String.join("; ", titles))), 0.6, false);
        return out == null ? rule : out;
    }

    public String draftSocialPost(String title, String theme, List<String> highlights) {
        log.debug("Social post draft requested: highlightCount={}", highlights == null ? 0 : highlights.size());
        String rule = "CAMPA Chronicle: " + title + (theme == null ? "" : " | " + theme)
                + (highlights == null || highlights.isEmpty() ? "" : " - featuring " + String.join(", ", highlights.subList(0, Math.min(3, highlights.size()))))
                + " #CAMPA #ForestRestoration #GreenIndia";
        if (rule.length() > 270) rule = rule.substring(0, 266) + "...";
        if (!client.enabled()) return rule;
        String out = client.complete(List.of(
                msg("system", "Write one social media post (max 240 characters) announcing a newsletter issue. Include 2-3 hashtags like #CAMPA #ForestRestoration. Return only the post text."),
                msg("user", "Title: " + title + "\nTheme: " + theme + "\nHighlights: " + highlights)), 0.7, false);
        return out == null ? rule : out;
    }

    // ------------------------------------------------------- newsletter compiler

    /** A repository submission rewritten as a newsletter story. */
    public record Story(String headline, String lead, List<String> paragraphs, List<String> highlights, boolean ai) {}

    /**
     * Turns one Harit GyaanKosh submission into a crisp newsletter story. Uses the LLM when configured (facts and
     * numbers must be kept), otherwise a rule-based edit: lead from the summary, body trimmed to ~200 words and up to
     * four highlight bullets from the achievements / outcomes.
     */
    public Story newsletterStory(String title, String summary, String body, String achievements, String outcomes,
            String place) {
        log.debug("Newsletter story generation requested");
        if (client.enabled()) {
            String out = client.complete(List.of(
                    msg("system", "You are the editor of 'CAMPA Chronicle', the national newsletter of CAMPA, MoEFCC, India. "
                            + "Rewrite the field submission below as a newsletter story. Keep every fact, number and name; do not invent anything. "
                            + "Write in the language of the submission. Return JSON only: {\"headline\": max 12 words, \"lead\": 1-2 sentences, "
                            + "\"paragraphs\": 2-3 short paragraphs (max 220 words in total), \"highlights\": up to 4 short facts with numbers}."),
                    msg("user", "Title: " + nz(title) + "\nPlace: " + nz(place) + "\nSummary: " + nz(summary) + "\n\nStory:\n" + nz(body)
                            + "\n\nAchievements:\n" + nz(achievements) + "\n\nOutcomes:\n" + nz(outcomes))), 0.4, true);
            JsonNode j = parse(out);
            if (j != null && j.hasNonNull("lead") && j.path("paragraphs").isArray()) {
                List<String> ps = new ArrayList<>();
                j.path("paragraphs").forEach(p -> { if (!p.asText().isBlank()) ps.add(p.asText().trim()); });
                List<String> hs = new ArrayList<>();
                j.path("highlights").forEach(h -> { if (!h.asText().isBlank() && hs.size() < 4) hs.add(h.asText().trim()); });
                String hl = j.path("headline").asText("").trim();
                return new Story(hl.isEmpty() ? title : hl, j.path("lead").asText().trim(), ps, hs, true);
            }
        }
        String lead = summary != null && !summary.isBlank() ? sentences(summary, 2, 320) : sentences(body, 1, 260);
        List<String> paras = new ArrayList<>();
        int budget = 1300;
        for (String p : nz(body).split("\\r?\\n\\s*\\r?\\n|\\r?\\n")) {
            String t = p.trim();
            if (t.isEmpty() || t.equals(lead)) continue;
            if (t.length() > budget) {
                if (budget > 200) paras.add(sentences(t, 4, budget));
                break;
            }
            paras.add(t);
            budget -= t.length();
        }
        List<String> hs = new ArrayList<>();
        for (String src : new String[] { achievements, outcomes }) {
            for (String line : nz(src).split("\\r?\\n|;|\u2022")) {
                String t = line.replaceFirst("^\\s*(?:[-*\u2022]|\\d+[.)])\\s+", "").trim();
                if (t.length() > 3 && hs.size() < 4) hs.add(t.length() > 160 ? t.substring(0, 157) + "..." : t);
            }
        }
        return new Story(title, lead, paras, hs, false);
    }

    /** Editorial note for an issue compiled from many divisions' submissions. */
    public String compiledEditorial(String theme, List<String> titles, List<String> divisions, int states,
            int contributors) {
        log.debug("Compiled editorial requested: stories={}, divisions={}, states={}", titles.size(), divisions.size(),
                states);
        String places = divisions.size() <= 4 ? String.join(", ", divisions)
                : String.join(", ", divisions.subList(0, 4)) + " and " + (divisions.size() - 4) + " other divisions";
        String rule = "Dear readers,\n\nThis issue of CAMPA Chronicle" + (theme == null ? "" : " - \"" + theme + "\" -")
                + " brings together " + titles.size() + " field stor" + (titles.size() == 1 ? "y" : "ies") + " from "
                + divisions.size() + " division" + (divisions.size() == 1 ? "" : "s") + " across " + states + " State"
                + (states == 1 ? "" : "s") + "/UT" + (states == 1 ? "" : "s") + " (" + places + "), shared through the Harit GyaanKosh."
                + (titles.isEmpty() ? "" : " Highlights include " + String.join("; ", titles.subList(0, Math.min(3, titles.size()))) + ".")
                + "\n\nWe thank the " + contributors + " forest officers, frontline staff and community partners credited in this issue for documenting their work.\n\n- National Editorial Team, CAMPA";
        if (!client.enabled()) return rule;
        String out = client.complete(List.of(
                msg("system", "Write a warm, formal editorial note (max 160 words) for the CAMPA Chronicle newsletter. Mention that the issue compiles "
                        + "stories from several forest divisions and thank the contributors. Sign off as 'National Editorial Team, CAMPA'."),
                msg("user", "Theme: " + theme + "\nDivisions: " + String.join(", ", divisions) + "\nStates: " + states
                        + "\nContributors: " + contributors + "\nStories: " + String.join("; ", titles))), 0.6, false);
        return out == null ? rule : out;
    }

    private static String sentences(String text, int n, int max) {
        if (text == null) return "";
        String[] parts = text.trim().replaceAll("\\s+", " ").split("(?<=[.!?\u0964])\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(n, parts.length); i++) sb.append(parts[i]).append(' ');
        String s = sb.toString().trim();
        return s.length() > max ? s.substring(0, max - 3) + "..." : s;
    }

    // ------------------------------------------------------------------- chat

    public record ChatTurn(String role, String content) {}

    public String chat(AppUser user, String message, List<ChatTurn> history, String statsContext) {
        String m = message == null ? "" : message.trim();
        if (m.isEmpty()) return "Please type a question.";
        log.debug("Chat request processed: audience={}, historyTurns={}", user == null ? "public" : user.getRole(),
                history == null ? 0 : history.size());
        if (client.enabled()) {
            List<Map<String, String>> msgs = new ArrayList<>();
            msgs.add(msg("system", SYSTEM_GUIDE
                    + "\nCurrent user: " + (user == null ? "public visitor (not logged in)"
                            : user.getFullName() + ", role " + user.getRole().getLabel()
                                    + (user.getStateName() == null ? "" : ", state " + user.getStateName()))
                    + (statsContext == null ? "" : "\nLive portal statistics visible to this user (JSON): " + statsContext)));
            if (history != null) history.stream().skip(Math.max(0, history.size() - 10))
                    .forEach(h -> msgs.add(msg("assistant".equals(h.role()) ? "assistant" : "user", h.content())));
            msgs.add(msg("user", m));
            String out = client.complete(msgs, 0.4, false);
            if (out != null) return out;
        }
        return ruleChat(user, m, statsContext);
    }

    private static final String SYSTEM_GUIDE = """
            You are "Van Mitra", the AI assistant of the CAMPA Chronicle portal and Harit GyaanKosh repository (National CAMPA, \
            Ministry of Environment, Forest and Climate Change, India). Answer briefly and helpfully in the user's language \
            (English, Hindi or Hinglish).
            Portal facts:
            - Login: PARIVESH single sign-on (DFOs / State CAMPA officials) or a local Chronicle account created by National Admin.
            - Roles: DFO / Implementing Agency, State/UT CAMPA reviewer, Institution, National IT & Media Cell, National Editorial \
            Team, CEO National CAMPA and National Admin. (Site inspections and TPM&E teams are in the separate TPM&E portal.)
            - Harit GyaanKosh repository: DFO submits content (text, photos, video, PDF, data tables, contributors) -> State CAMPA \
            reviews (approve/return/reject); institutions go to the National IT & Media Cell. Approved items are used by the \
            National Editorial Team.
            - Multi-division compose: Editorial multi-selects divisions and items from the repository; AI writes each story, an \
            editorial and a contributors list into one issue.
            - CAMPA Chronicle newsletter: 9 components (Snapshots, GIS Corner, Success Story, Scheme Spotlight, Flora & Fauna, \
            Community & Livelihood, Science & Innovation, Policy & Governance, Events), quarterly themes Q1 Preparing the Ground \
            for Restoration, Q2 Season of Restoration, Q3 Nurturing Forest Recovery, Q4 Measuring Impact, Inspiring Change. \
            Editorial composes using 20 templates and 1-4 column blocks, CEO approves and publishes; it can be set as the site \
            headline and shared on social media. Hindi editions via Bhashini; PDFs keep the chosen design.
            - The public homepage (notices, events, gallery, documents) is managed from Portal Content (IT & Media Cell).
            - Every table has PDF, print, CSV and Excel (with pivot) export.
            - Install on iPhone: open in Safari -> Share -> Add to Home Screen, then enable notifications (iOS 16.4+).
            Never invent numbers: use only the statistics provided.""";

    private record Faq(String[] keys, String answer) {}

    private static final List<Faq> FAQ = List.of(
            new Faq(new String[] { "inspection", "logbook", "site visit", "facilitator", "team lead", "ground worker", "tpm" },
                    "Site inspections, logbook forms and TPM&E teams (Facilitator / Team Lead / Ground Worker) are handled in the separate **CAMPA TPM&E portal**. Use the *TPM&E* link in the header to open it."),
            new Faq(new String[] { "repository", "harit gyan", "submit story", "content", "kosh", "success story", "upload" },
                    "Harit GyaanKosh: DFOs submit stories/data from **Repository -> New submission** (photos, video, PDF, data table, contributors and declaration). The State CAMPA reviewer approves, returns or rejects. Approved items are available to the National Editorial Team for the newsletter."),
            new Faq(new String[] { "multi", "division", "compile", "compose", "contributor" },
                    "Multi-division newsletter: Editorial opens **Newsletters -> Compose from divisions**, multi-selects divisions (e.g. 10 divisions) and the items to include. AI rewrites each item as a story, writes the editorial and lists all contributors with their division - all in one issue."),
            new Faq(new String[] { "newsletter", "chronicle", "publish", "template", "editorial" },
                    "CAMPA Chronicle: the Editorial Team opens **Newsletters -> New / Compose**, picks items from the approved repository, chooses one of 20 templates and lays out single / 2 / 3 / 4-column blocks with images, video or PDF, then submits to the CEO. On publishing it appears for everyone, can be set as the headline banner and is shared on social media. Every issue can be downloaded as PDF or printed."),
            new Faq(new String[] { "hindi", "bhashini", "translate", "anuvad" },
                    "Hindi: use **Translate to Hindi** on a repository item or *Create Hindi edition* on a newsletter (Bhashini, with AI fallback). The *हिं* toggle lets you type Hindi in Roman letters. Hindi PDFs keep the same design."),
            new Faq(new String[] { "theme", "quarter" },
                    "Quarterly themes: Q1 (Apr-Jun) Preparing the Ground for Restoration; Q2 (Jul-Sep) Season of Restoration; Q3 (Oct-Dec) Nurturing Forest Recovery; Q4 (Jan-Mar) Measuring Impact, Inspiring Change."),
            new Faq(new String[] { "component", "section" },
                    "The 9 newsletter components: Snapshots / CAMPA at a Glance, GIS Corner, Success Story, Scheme Spotlight, Flora & Fauna Corner, Community & Livelihood, Science & Innovation, Policy & Governance, Upcoming Events & Opportunities."),
            new Faq(new String[] { "homepage", "home page", "notice", "gallery", "event", "portal content" },
                    "The public homepage is managed from **Portal Content** (IT & Media Cell / National Admin): notices, events, gallery images, documents and quick links."),
            new Faq(new String[] { "excel", "pdf", "export", "download", "print", "pivot" },
                    "Every table has buttons for **Excel** (includes a ready Pivot sheet), **PDF**, **CSV** and **Print**. Newsletters also have their own design-exact PDF download."),
            new Faq(new String[] { "notification", "push", "iphone", "ios", "install", "app", "home screen" },
                    "Install the app: on iPhone open the portal in Safari -> Share -> *Add to Home Screen*, open it from the icon and tap *Enable notifications* (iOS 16.4+). On Android/desktop use the *Install* prompt. You will then receive push alerts for reviews and new newsletters."),
            new Faq(new String[] { "parivesh", "login", "password", "sign in" },
                    "Two logins are available: **PARIVESH** (use your PARIVESH credentials - for DFOs and State CAMPA) and **Chronicle** (username/password created by National Admin). You can change your password from the profile menu."));

    private String ruleChat(AppUser user, String m, String stats) {
        String l = " " + m.toLowerCase(Locale.ROOT) + " ";
        if (l.matches(".*\\b(hi|hello|hey|namaste|namaskar|helo)\\b.*") && l.length() < 30)
            return "Namaste" + (user == null ? "" : " " + user.getFullName()) + "! I am Van Mitra, your CAMPA assistant. Ask me about the Harit GyaanKosh repository, the CAMPA Chronicle newsletter, Hindi editions or the homepage.";
        if (stats != null && l.matches(".*(how many|kitne|kitna|count|total|status|stats|summary|pending|dashboard|average|report).*"))
            return "Here is the latest summary visible to you:\n" + humanStats(stats);
        Faq best = null;
        int bestHits = 0;
        for (Faq f : FAQ) {
            int hits = 0;
            for (String k : f.keys()) if (l.contains(k)) hits++;
            if (hits > bestHits) {
                bestHits = hits;
                best = f;
            }
        }
        if (best != null) return best.answer();
        return "I can help with: logging in (PARIVESH / Chronicle), "
                + "repository submissions, newsletters, exports and installing the app on iPhone. Please rephrase your question"
                + (client.enabled() ? "." : " (advanced AI answers are enabled when the administrator configures AI_BASE_URL).");
    }

    private String humanStats(String stats) {
        try {
            JsonNode n = mapper.readTree(stats);
            StringBuilder sb = new StringBuilder();
            n.fields().forEachRemaining(e -> {
                if (e.getValue().isObject()) {
                    sb.append("- ").append(label(e.getKey())).append(": ");
                    List<String> parts = new ArrayList<>();
                    e.getValue().fields().forEachRemaining(x -> parts.add(label(x.getKey()) + " " + x.getValue().asText()));
                    sb.append(String.join(", ", parts)).append("\n");
                } else if (e.getValue().isValueNode()) {
                    sb.append("- ").append(label(e.getKey())).append(": ").append(e.getValue().asText()).append("\n");
                }
            });
            return sb.toString().trim();
        } catch (Exception e) {
            log.warn("AI dashboard statistics summary failed; returning original statistics");
            return stats;
        }
    }

    private static String label(String key) {
        String s = key.replaceAll("([a-z])([A-Z])", "$1 $2").replace('_', ' ').toLowerCase(Locale.ROOT);
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    // ---------------------------------------------------------------- helpers

    private static String ruleHeadline(String title, String text) {
        if (title != null && !title.isBlank()) return title.trim();
        return firstSentences(text, 1, 90);
    }

    private static String firstSentences(String text, int n, int max) {
        if (text == null) return "";
        String[] parts = text.trim().split("(?<=[.!?])\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(n, parts.length); i++) sb.append(parts[i]).append(' ');
        String s = sb.toString().trim();
        return s.length() > max ? s.substring(0, max - 3) + "..." : s;
    }

    private JsonNode parse(String s) {
        if (s == null) return null;
        try {
            String t = s.trim();
            if (t.startsWith("```")) t = t.replaceAll("^```(json)?", "").replaceAll("```$", "").trim();
            return mapper.readTree(t);
        } catch (Exception e) {
            log.warn("AI response could not be parsed");
            return null;
        }
    }

    private static Map<String, String> msg(String role, String content) {
        return Map.of("role", role, "content", content == null ? "" : content);
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
