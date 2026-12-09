package in.gov.campa.chronicle.newsletter;

import java.text.Normalizer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.ai.AiService;
import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.WordLimits;
import in.gov.campa.chronicle.common.AppProperties;
import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.content.ContentItemRepository;
import in.gov.campa.chronicle.content.ContentSections;
import in.gov.campa.chronicle.content.NewsComponent;
import in.gov.campa.chronicle.files.FileController;
import in.gov.campa.chronicle.lang.TranslationService;
import in.gov.campa.chronicle.push.NotificationService;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserRepository;

@Service
public class NewsletterService {
    private static final Logger log = LoggerFactory.getLogger(NewsletterService.class);

    private final NewsletterRepository newsletters;
    private final ContentItemRepository content;
    private final UserRepository users;
    private final NotificationService notifications;
    private final SocialShareService social;
    private final FileController files;
    private final AiService ai;
    private final TranslationService translator;
    private final ObjectMapper mapper;
    private final String publicBase;
    private final AuditService audit;

    private void trail(AppUser u, String action, Newsletter n, String comment) {
        audit.log(u, action, AuditService.NEWSLETTER, n.getId(), n.getTitle(), n.getStatus().name(),
                comment == null || comment.isBlank() ? null : comment.trim(), null);
    }

    public NewsletterService(NewsletterRepository newsletters, ContentItemRepository content, UserRepository users,
            NotificationService notifications, SocialShareService social, FileController files, AiService ai,
            TranslationService translator, ObjectMapper mapper, AppProperties props, AuditService audit) {
        this.audit = audit;
        this.newsletters = newsletters;
        this.content = content;
        this.users = users;
        this.notifications = notifications;
        this.social = social;
        this.files = files;
        this.ai = ai;
        this.translator = translator;
        this.mapper = mapper;
        this.publicBase = props.publicBaseUrl() == null ? "" : props.publicBaseUrl().replaceAll("/+$", "");
    }

    public record SectionRequest(NewsComponent component, String title, String body, Long contentItemId,
            JsonNode media, JsonNode dataTable, String stateName, String divisionName, String credit, String blockType,
            String width, Integer mediaCols, String style, String bgColor, String textColor, String align,
            String videoUrl) {
        public SectionRequest(NewsComponent component, String title, String body, Long contentItemId, JsonNode media,
                JsonNode dataTable, String stateName, String divisionName, String credit) {
            this(component, title, body, contentItemId, media, dataTable, stateName, divisionName, credit, null, null,
                    null, null, null, null, null, null);
        }
    }

    private static final java.util.Set<String> BLOCKS = java.util.Set.of("STORY", "BANNER", "GALLERY", "VIDEO",
            "DOCUMENTS", "QUOTE", "STATS", "TEXT", "DIVIDER");
    private static final java.util.Set<String> WIDTHS = java.util.Set.of("full", "3/4", "2/3", "1/2", "1/3", "1/4");
    private static final java.util.Set<String> STYLES = java.util.Set.of("plain", "card", "tinted", "bordered", "dark", "overlay");
    private static final java.util.Set<String> ALIGNS = java.util.Set.of("left", "center", "right");

    private static String pick(String v, java.util.Set<String> allowed, String def) {
        return v != null && allowed.contains(v) ? v : def;
    }

    private static String color(String v) {
        return v != null && v.matches("^#[0-9a-fA-F]{3,8}$") ? v : null;
    }

    private static String video(String v) {
        if (v == null || v.isBlank()) return null;
        v = v.trim();
        if (!v.matches("(?i)^https://[^\\s<>\"']+$")) throw ApiException.badRequest("Video link must be an https:// URL");
        return v.length() > 1000 ? v.substring(0, 1000) : v;
    }

    public record NewsletterRequest(String title, String subtitle, String issueLabel, String quarter, String finYear,
            String theme, Integer templateId, Long coverAttachmentId, String editorialNote, String socialText,
            String headlineText, List<SectionRequest> sections, String language) {}

    static boolean isEditor(AppUser u) {
        return u.getRole() == Role.EDITORIAL || u.getRole() == Role.NATIONAL_ADMIN || u.getRole() == Role.CEO;
    }

    static boolean isApprover(AppUser u) {
        return u.getRole() == Role.CEO || u.getRole() == Role.NATIONAL_ADMIN;
    }

    private void requireEditor(AppUser u) {
        if (!isEditor(u)) throw ApiException.forbidden("Only the National Editorial Team can manage newsletters");
    }

    @Transactional(readOnly = true)
    public List<Newsletter> listAll(AppUser u) {
        requireEditor(u);
        List<Newsletter> results = newsletters.findAllByOrderByUpdatedAtDesc();
        log.debug("Listed {} newsletter(s)", results.size());
        return results;
    }

    @Transactional(readOnly = true)
    public Newsletter get(AppUser u, Long id) {
        requireEditor(u);
        Newsletter n = find(id);
        n.getSections().size();
        log.debug("Loaded newsletter: id={}", id);
        return n;
    }

    @Transactional
    public Newsletter create(AppUser u, NewsletterRequest r) {
        requireEditor(u);
        Newsletter n = new Newsletter();
        n.setCreatedBy(u);
        n.setSlug("draft-" + System.nanoTime());
        apply(n, r);
        newsletters.save(n);
        n.setSlug(slugFor(n));
        trail(u, "CREATED", n, null);
        log.info("Newsletter created: id={}", n.getId());
        return n;
    }

    /** URL slug; non-Latin (e.g. Hindi) titles fall back to the original issue's slug + language code. */
    private String slugFor(Newsletter n) {
        String lang = NewsletterDto.lang(n);
        String s = slugify(n.getTitle());
        if (!"en".equals(lang) && n.getTranslationOfId() != null) {
            s = newsletters.findById(n.getTranslationOfId()).map(o -> slugify(o.getTitle())).orElse(s);
        }
        if ("issue".equals(s)) s = "campa-chronicle";
        return s + ("en".equals(lang) || s.endsWith("-" + lang) ? "" : "-" + lang) + "-" + n.getId();
    }

    /** Language editions of the same issue (original + translations), excluding n itself. */
    @Transactional(readOnly = true)
    public List<NewsletterDto.Edition> editions(Newsletter n, boolean publishedOnly) {
        Long root = n.getTranslationOfId() == null ? n.getId() : n.getTranslationOfId();
        List<Newsletter> all = new ArrayList<>(newsletters.findByTranslationOfId(root));
        newsletters.findById(root).ifPresent(all::add);
        return all.stream().filter(x -> !x.getId().equals(n.getId()))
                .filter(x -> !publishedOnly || x.getStatus() == Newsletter.Status.PUBLISHED)
                .map(x -> new NewsletterDto.Edition(x.getId(), NewsletterDto.lang(x), x.getSlug(), x.getStatus())).toList();
    }

    private static boolean looksHtml(String t) {
        return t != null && t.matches("(?is).*</?(p|h[1-6]|ul|ol|li|br|b|strong|em|i)\\b.*");
    }

    /**
     * Creates (or returns the existing) translated edition of an issue - every text field, block, caption, credit and
     * table header is translated with Bhashini (AI fallback); layout, template, media and data stay identical.
     */
    @Transactional
    public Newsletter translateIssue(AppUser u, Long id, String target) {
        requireEditor(u);
        Newsletter src = find(id);
        String from = NewsletterDto.lang(src);
        if (target == null || !TranslationService.LANGUAGES.containsKey(target)) throw ApiException.badRequest("Unsupported language");
        if (from.equals(target)) throw ApiException.badRequest("Issue is already in this language");
        Long root = src.getTranslationOfId() == null ? src.getId() : src.getTranslationOfId();
        for (Newsletter x : newsletters.findByTranslationOfId(root))
            if (target.equals(NewsletterDto.lang(x))) return x;
        if (src.getTranslationOfId() != null) {
            Newsletter orig = find(root);
            if (target.equals(NewsletterDto.lang(orig))) return orig;
        }

        List<String> vals = new ArrayList<>();
        List<Boolean> html = new ArrayList<>();
        java.util.function.BiConsumer<String, Boolean> add = (v, h) -> { vals.add(v); html.add(h); };
        add.accept(src.getTitle(), false);
        add.accept(src.getSubtitle(), false);
        add.accept(src.getIssueLabel(), false);
        add.accept(src.getTheme(), false);
        add.accept(src.getEditorialNote(), false);
        add.accept(src.getSocialText(), false);
        add.accept(src.getHeadlineText(), false);
        List<JsonNode> medias = new ArrayList<>();
        List<JsonNode> tables = new ArrayList<>();
        for (NewsletterSection s : src.getSections()) {
            add.accept(s.getTitle(), false);
            add.accept(s.getBody(), looksHtml(s.getBody()));
            add.accept(s.getCredit(), false);
            add.accept(s.getStateName(), false);
            add.accept(s.getDivisionName(), false);
            JsonNode media = NewsletterDto.read(mapper, s.getMediaJson(), "[]");
            medias.add(media);
            for (JsonNode m : media) add.accept(m.path("caption").asText(null), false);
            JsonNode t = NewsletterDto.read(mapper, s.getDataTableJson(), null);
            tables.add(t);
            if (t != null) {
                t.path("columns").forEach(c -> add.accept(c.asText(), false));
                t.path("rows").forEach(r -> r.forEach(c -> add.accept(c.isTextual() && !c.asText().matches("[\\d\\s.,%+\\-/()]*") ? c.asText() : null, false)));
            }
        }
        List<String> out = translator.translateFields(vals, html, from, target).texts();
        java.util.Iterator<String> it = out.iterator();
        String title = it.next(), subtitle = it.next(), issueLabel = it.next(), theme = it.next(), note = it.next(),
                socialText = it.next(), headlineText = it.next();
        List<SectionRequest> secs = new ArrayList<>();
        int i = 0;
        for (NewsletterSection s : src.getSections()) {
            String st = it.next(), body = it.next(), credit = it.next(), state = it.next(), div = it.next();
            JsonNode media = medias.get(i).deepCopy();
            for (JsonNode m : media) {
                String cap = it.next();
                if (cap != null && m instanceof com.fasterxml.jackson.databind.node.ObjectNode o) o.put("caption", cap);
            }
            JsonNode table = tables.get(i) == null ? null : tables.get(i).deepCopy();
            if (table != null) {
                var cols = mapper.createArrayNode();
                table.path("columns").forEach(c -> cols.add(it.next()));
                ((com.fasterxml.jackson.databind.node.ObjectNode) table).set("columns", cols);
                var rows = mapper.createArrayNode();
                table.path("rows").forEach(r -> {
                    var row = mapper.createArrayNode();
                    r.forEach(c -> { String v = it.next(); if (v != null) row.add(v); else row.add(c); });
                    rows.add(row);
                });
                ((com.fasterxml.jackson.databind.node.ObjectNode) table).set("rows", rows);
            }
            secs.add(new SectionRequest(s.getComponent(), st, body, s.getContentItemId(), media, table, state, div,
                    credit == null ? null : (credit.length() > 250 ? credit.substring(0, 247) + "..." : credit),
                    s.getBlockType(), s.getWidth(), s.getMediaCols(), s.getStyle(), s.getBgColor(), s.getTextColor(),
                    s.getAlign(), s.getVideoUrl()));
            i++;
        }
        Newsletter n = new Newsletter();
        n.setCreatedBy(u);
        n.setSlug("draft-" + System.nanoTime());
        n.setLanguage(target);
        n.setTranslationOfId(root);
        apply(n, new NewsletterRequest(title, subtitle, issueLabel, src.getQuarter(), src.getFinYear(), theme,
                src.getTemplateId(), src.getCoverAttachmentId(), note, socialText, headlineText, secs, target));
        newsletters.save(n);
        n.setSlug(slugFor(n));
        trail(u, "TRANSLATED", n, "Edition in " + target + " of #" + src.getId());
        log.info("Newsletter translated: sourceId={}, editionId={}, language={}", id, n.getId(), target);
        return n;
    }

    @Transactional
    public Newsletter update(AppUser u, Long id, NewsletterRequest r) {
        requireEditor(u);
        Newsletter n = find(id);
        if (n.getStatus() == Newsletter.Status.PUBLISHED && u.getRole() != Role.NATIONAL_ADMIN)
            throw ApiException.badRequest("Published issues can only be corrected by the National Admin");
        if (n.getStatus() == Newsletter.Status.PENDING_APPROVAL && !isApprover(u))
            throw ApiException.badRequest("Issue is awaiting CEO approval");
        apply(n, r);
        if (n.getStatus() != Newsletter.Status.PUBLISHED) n.setSlug(slugFor(n));
        trail(u, "UPDATED", n, null);
        log.info("Newsletter updated: id={}", id);
        return n;
    }

    /** AI-assisted first draft: pick the best approved repository items per component for the quarter. */
    @Transactional
    public Newsletter autoCompose(AppUser u, String quarter, String finYear, Integer templateId) {
        requireEditor(u);
        log.debug("Auto-compose requested: quarter={}, financialYear={}", quarter, finYear);
        List<ContentItem> pool = content.findAll((root, q, cb) -> {
            var p = cb.equal(root.get("status"), ContentItem.Status.APPROVED);
            if (quarter != null && !quarter.isBlank()) p = cb.and(p, cb.equal(root.get("quarter"), quarter));
            if (finYear != null && !finYear.isBlank()) p = cb.and(p, cb.equal(root.get("finYear"), finYear));
            return p;
        });
        Map<NewsComponent, List<ContentItem>> by = new EnumMap<>(NewsComponent.class);
        pool.stream().sorted((a, b) -> Integer.compare(a.getUsedInNewsletters(), b.getUsedInNewsletters()))
                .forEach(c -> by.computeIfAbsent(c.getComponent() == null ? NewsComponent.SUCCESS_STORY : c.getComponent(),
                        k -> new ArrayList<>()).add(c));
        List<SectionRequest> secs = new ArrayList<>();
        for (NewsComponent comp : NewsComponent.values()) {
            List<ContentItem> list = by.getOrDefault(comp, List.of());
            int take = comp == NewsComponent.SUCCESS_STORY ? 3 : 2;
            for (ContentItem c : list.subList(0, Math.min(take, list.size()))) secs.add(fromContent(c));
        }
        String theme = themeFor(quarter);
        String title = "CAMPA Chronicle" + (quarter == null ? "" : " - " + quarter) + (finYear == null ? "" : " " + finYear);
        NewsletterRequest r = new NewsletterRequest(title, theme, quarter == null ? null : "Quarter " + quarter.substring(1),
                quarter, finYear, theme, templateId == null ? 1 : templateId, null,
                ai.editorialNote(theme, pool.stream().map(ContentItem::getTitle).limit(12).toList()), null, null, secs, null);
        return create(u, r);
    }

    public record ComposeRequest(List<Long> contentIds, String title, String subtitle, String quarter, String finYear,
            Integer templateId, String groupBy, Boolean aiRewrite, Boolean snapshot, Boolean contributorsRoll,
            Long appendTo) {}

    public record Person(String name, String designation, String division, String state) {}

    /**
     * Compiles one newsletter from repository items picked across many divisions: every item becomes an (AI-edited)
     * story credited to its contributors, grouped by division / state / component, with an "at a glance" snapshot, a
     * contributors roll and an AI editorial note + social post. With appendTo the stories are added to an existing draft.
     */
    @Transactional
    public Newsletter compose(AppUser u, ComposeRequest r) {
        requireEditor(u);
        List<Long> ids = r.contentIds() == null ? List.of() : r.contentIds().stream().filter(java.util.Objects::nonNull).distinct().toList();
        if (ids.isEmpty()) throw ApiException.badRequest("Select at least one Harit GyaanKosh item");
        if (ids.size() > 80) throw ApiException.badRequest("Select at most 80 items for one issue");
        Map<Long, ContentItem> byId = new LinkedHashMap<>();
        content.findAllById(ids).forEach(c -> byId.put(c.getId(), c));
        List<ContentItem> items = new ArrayList<>();
        for (Long id : ids) {
            ContentItem c = byId.get(id);
            if (c == null) throw ApiException.notFound("Content " + id);
            if (c.getStatus() != ContentItem.Status.APPROVED) throw ApiException.badRequest("\"" + c.getTitle() + "\" is not approved yet");
            items.add(c);
        }
        String group = r.groupBy() == null ? "DIVISION" : r.groupBy().toUpperCase();
        java.util.Comparator<ContentItem> order = switch (group) {
            case "COMPONENT" -> java.util.Comparator.comparing((ContentItem c) -> c.getComponent() == null ? 99 : c.getComponent().ordinal())
                    .thenComparing(c -> nz(c.getStateName())).thenComparing(c -> nz(c.getDivisionName()));
            case "STATE" -> java.util.Comparator.comparing((ContentItem c) -> nz(c.getStateName()))
                    .thenComparing(c -> c.getComponent() == null ? 99 : c.getComponent().ordinal());
            case "NONE" -> (a, b) -> 0;
            default -> java.util.Comparator.comparing((ContentItem c) -> nz(c.getStateName())).thenComparing(c -> nz(c.getDivisionName()))
                    .thenComparing(c -> c.getComponent() == null ? 99 : c.getComponent().ordinal());
        };
        items.sort(order);
        boolean useAi = r.aiRewrite() == null || r.aiRewrite();

        Map<String, Person> people = new LinkedHashMap<>();
        Map<String, int[]> perDivision = new LinkedHashMap<>();
        Map<String, Set<String>> peoplePerDivision = new LinkedHashMap<>();
        Set<String> states = new java.util.TreeSet<>();
        int mediaCount = 0;
        List<SectionRequest> stories = new ArrayList<>();
        String lastGroup = null;
        for (ContentItem c : items) {
            String div = c.getDivisionName() == null || c.getDivisionName().isBlank() ? "State / national level" : c.getDivisionName().trim();
            String st = c.getStateName() == null ? "" : c.getStateName().trim();
            if (!st.isEmpty()) states.add(st);
            String divKey = div + (st.isEmpty() ? "" : ", " + st);
            perDivision.computeIfAbsent(divKey, k -> new int[1])[0]++;
            List<Person> who = contributors(c, div, st);
            for (Person p : who) {
                people.putIfAbsent(p.name().toLowerCase(), p);
                peoplePerDivision.computeIfAbsent(divKey, k -> new java.util.LinkedHashSet<>()).add(p.name());
            }
            String g = switch (group) {
                case "COMPONENT" -> c.getComponent() == null ? "Field stories" : c.getComponent().getLabel();
                case "STATE" -> st.isEmpty() ? "National" : st;
                case "NONE" -> null;
                default -> divKey;
            };
            if (g != null && !g.equals(lastGroup)) {
                stories.add(new SectionRequest(null, g, null, null, null, null, null, null, null, "DIVIDER", "full",
                        null, "plain", null, null, "center", null));
                lastGroup = g;
            }
            SectionRequest base = fromContent(c);
            JsonNode media = base.media();
            if (media != null && media.isArray()) mediaCount += media.size();
            String title = c.getTitle();
            String body = base.body();
            if (useAi) {
                AiService.Story s = ai.newsletterStory(c.getTitle(), c.getSummary(), c.getBody(), c.getAchievements(),
                        c.getOutcomes(), divKey);
                title = s.headline() == null || s.headline().isBlank() ? c.getTitle() : s.headline();
                StringBuilder h = new StringBuilder();
                if (s.lead() != null && !s.lead().isBlank()) h.append("<p class=\"lead\">").append(esc(s.lead())).append("</p>");
                for (String p : s.paragraphs()) h.append("<p>").append(esc(p)).append("</p>");
                if (!s.highlights().isEmpty()) {
                    h.append("<h4>Key highlights</h4><ul>");
                    for (String x : s.highlights()) h.append("<li>").append(esc(x)).append("</li>");
                    h.append("</ul>");
                }
                body = h.toString();
            }
            String byline = who.stream().map(p -> p.name() + (p.designation() == null ? "" : " (" + p.designation() + ")"))
                    .distinct().reduce((a, b) -> a + ", " + b).orElse(null);
            String credit = byline == null ? null : "Contributed by " + byline;
            if (credit != null && credit.length() > 250) credit = credit.substring(0, 247) + "...";
            stories.add(new SectionRequest(c.getComponent(), title, body, c.getId(), media, base.dataTable(),
                    st.isEmpty() ? null : st, c.getDivisionName(), credit, "STORY", "full", null, "plain", null, null,
                    null, null));
        }

        if (r.appendTo() != null) {
            Newsletter n = find(r.appendTo());
            if (n.getStatus() != Newsletter.Status.DRAFT && n.getStatus() != Newsletter.Status.RETURNED)
                throw ApiException.badRequest("Stories can only be added to a draft or returned issue");
            List<NewsletterSection> list = n.getSections();
            NewsletterSection roll = list.stream().filter(s -> s.getContentItemId() == null && "Our contributors".equals(s.getTitle()))
                    .reduce((a, b) -> b).orElse(null);
            if (roll != null) list.remove(roll);
            String lastDivider = list.stream().filter(s -> "DIVIDER".equals(s.getBlockType())).map(NewsletterSection::getTitle)
                    .reduce((a, b) -> b).orElse(null);
            if (!stories.isEmpty() && "DIVIDER".equals(stories.get(0).blockType()) && stories.get(0).title() != null
                    && stories.get(0).title().equals(lastDivider)) stories.remove(0);
            for (SectionRequest s : stories) list.add(toSection(n, s, list.size()));
            if (roll != null) list.add(roll);
            for (int i = 0; i < list.size(); i++) list.get(i).setOrderNo(i);
            n.setUpdatedAt(Instant.now());
            log.info("Newsletter composed into existing draft: id={}, contentCount={}", n.getId(), items.size());
            return n;
        }

        List<SectionRequest> secs = new ArrayList<>();
        if (r.snapshot() == null || r.snapshot()) {
            String figures = "Field stories: " + items.size() + "\nDivisions: " + perDivision.size() + "\nStates / UTs: "
                    + Math.max(1, states.size()) + "\nContributors: " + people.size();
            secs.add(new SectionRequest(NewsComponent.SNAPSHOTS, "This issue at a glance", figures, null, null, null,
                    null, null, null, "STATS", "full", 4, "tinted", null, null, "center", null));
        }
        secs.addAll(stories);
        if (r.contributorsRoll() == null || r.contributorsRoll()) {
            var table = mapper.createObjectNode();
            table.putArray("columns").add("Division").add("Stories").add("Contributors");
            var rows = table.putArray("rows");
            perDivision.forEach((k, v) -> rows.addArray().add(k).add(v[0])
                    .add(String.join(", ", peoplePerDivision.getOrDefault(k, Set.of()))));
            secs.add(new SectionRequest(null, "Our contributors",
                    "<p>This issue was compiled from submissions to the Harit GyaanKosh by " + people.size()
                            + " contributors from " + perDivision.size() + " divisions. The National Editorial Team thanks each of them.</p>",
                    null, null, table, null, null, null, "STORY", "full", null, "bordered", null, null, null, null));
        }
        String quarter = r.quarter() != null && !r.quarter().isBlank() ? r.quarter() : items.get(0).getQuarter();
        String fy = r.finYear() != null && !r.finYear().isBlank() ? r.finYear() : items.get(0).getFinYear();
        String theme = themeFor(quarter);
        List<String> titles = items.stream().map(ContentItem::getTitle).toList();
        List<String> divNames = items.stream().map(c -> c.getDivisionName() == null || c.getDivisionName().isBlank()
                ? "State / national level" : c.getDivisionName().trim()).distinct().toList();
        String title = r.title() != null && !r.title().isBlank() ? r.title().trim()
                : "CAMPA Chronicle" + (quarter == null ? "" : " - " + quarter) + (fy == null ? "" : " " + fy)
                        + " · " + perDivision.size() + " Division" + (perDivision.size() == 1 ? "" : "s") + " Edition";
        String subtitle = r.subtitle() != null && !r.subtitle().isBlank() ? r.subtitle()
                : (theme == null ? "" : theme + " · ") + "Stories from " + perDivision.size() + " divisions, "
                        + Math.max(1, states.size()) + " State" + (states.size() > 1 ? "s" : "");
        String note = ai.compiledEditorial(theme, titles, divNames, Math.max(1, states.size()), people.size());
        String social = ai.draftSocialPost(title, theme, titles);
        NewsletterRequest req = new NewsletterRequest(title, subtitle, quarter == null ? null : "Quarter " + quarter.substring(1),
                quarter, fy, theme, r.templateId() == null ? 1 : r.templateId(), null, note, social, null, secs, null);
        Newsletter n = create(u, req);
        log.info("Newsletter composed: id={}, contentCount={}", n.getId(), items.size());
        if (mediaCount > 0) {
            for (ContentItem c : items) {
                JsonNode m = NewsletterDto.read(mapper, c.getMediaJson(), "[]");
                for (JsonNode f : m) {
                    String type = f.path("contentType").asText(f.path("mimeType").asText(""));
                    if (f.hasNonNull("fileId") && (type.isEmpty() || type.startsWith("image/"))) {
                        n.setCoverAttachmentId(f.path("fileId").asLong());
                        return n;
                    }
                }
            }
        }
        return n;
    }

    /** Submitter + contributors listed on the item (de-duplicated by name). */
    private List<Person> contributors(ContentItem c, String div, String st) {
        Map<String, Person> out = new LinkedHashMap<>();
        if (c.getSubmittedBy() != null) {
            AppUser s = c.getSubmittedBy();
            out.put(s.getFullName().toLowerCase(), new Person(s.getFullName(), s.getDesignation(), div, st));
        }
        JsonNode list = NewsletterDto.read(mapper, c.getContributorsJson(), "[]");
        for (JsonNode p : list) {
            String name = p.path("name").asText("").trim();
            if (name.isEmpty()) continue;
            String des = p.path("designation").asText("").trim();
            out.putIfAbsent(name.toLowerCase(), new Person(name, des.isEmpty() ? null : des, div, st));
        }
        return new ArrayList<>(out.values());
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }

    public String publicFileUrl(Long id) {
        return publicBase + "/api/public/files/" + id;
    }

    public SectionRequest fromContent(ContentItem c) {
        StringBuilder html = new StringBuilder();
        JsonNode sections = NewsletterDto.read(mapper, c.getSectionsJson(), null);
        if (ContentSections.hasAny(sections)) {
            if (c.getSubActivity() != null && !c.getSubActivity().isBlank())
                html.append("<p class=\"lead\">").append(esc(c.getSubActivity())).append("</p>");
            for (ContentSections.Section def : ContentSections.ALL) {
                String t = ContentSections.text(sections, def.key());
                if (t.isEmpty()) continue;
                html.append("<h4>").append(esc(def.label())).append("</h4>");
                para(html, t);
            }
        } else {
            if (c.getSummary() != null) html.append("<p class=\"lead\">").append(esc(c.getSummary())).append("</p>");
            para(html, c.getBody());
            if (c.getAchievements() != null && !c.getAchievements().isBlank()) {
                html.append("<h4>Key achievements</h4>");
                para(html, c.getAchievements());
            }
            if (c.getOutcomes() != null && !c.getOutcomes().isBlank()) {
                html.append("<h4>Outcomes &amp; impact</h4>");
                para(html, c.getOutcomes());
            }
        }
        JsonNode media = NewsletterDto.read(mapper, c.getMediaJson(), "[]");
        JsonNode table = NewsletterDto.read(mapper, c.getDataTableJson(), null);
        String credit = c.getSubmittedBy() == null ? null
                : c.getSubmittedBy().getFullName() + (c.getSubmittedBy().getDesignation() == null ? ""
                        : ", " + c.getSubmittedBy().getDesignation());
        return new SectionRequest(c.getComponent(), c.getTitle(), html.toString(), c.getId(), media, table,
                c.getStateName(), c.getDivisionName(), credit);
    }

    @Transactional
    public Newsletter addFromContent(AppUser u, Long id, Long contentId) {
        requireEditor(u);
        Newsletter n = find(id);
        ContentItem c = content.findById(contentId).orElseThrow(() -> ApiException.notFound("Content"));
        if (c.getStatus() != ContentItem.Status.APPROVED) throw ApiException.badRequest("Only approved items can be used");
        n.getSections().add(toSection(n, fromContent(c), n.getSections().size()));
        n.setUpdatedAt(Instant.now());
        trail(u, "STORY_ADDED", n, "Harit GyaanKosh #" + c.getId() + ": " + c.getTitle());
        log.info("Content item added to newsletter: newsletterId={}, contentId={}", id, contentId);
        return n;
    }

    @Transactional
    public Newsletter submit(AppUser u, Long id) {
        requireEditor(u);
        Newsletter n = find(id);
        if (n.getSections().isEmpty()) throw ApiException.badRequest("Add at least one section");
        if (n.getStatus() != Newsletter.Status.DRAFT && n.getStatus() != Newsletter.Status.RETURNED)
            throw ApiException.badRequest("Issue is already " + n.getStatus());
        n.setStatus(Newsletter.Status.PENDING_APPROVAL);
        n.setSubmittedAt(Instant.now());
        n.setUpdatedAt(Instant.now());
        trail(u, "SUBMITTED", n, "Sent to CEO for approval");
        notifications.notifyUsers(users.findByRoleInAndActiveTrue(List.of(Role.CEO)), "Newsletter awaiting approval",
                n.getTitle(), "/newsletters/" + n.getId());
        log.info("Newsletter submitted for approval: id={}", id);
        return n;
    }

    @Transactional
    public Newsletter returnForChanges(AppUser u, Long id, String comment) {
        if (!isApprover(u)) throw ApiException.forbidden("Only CEO, National CAMPA can return an issue");
        Newsletter n = find(id);
        if (n.getStatus() != Newsletter.Status.PENDING_APPROVAL) throw ApiException.badRequest("Issue is not pending");
        if (comment == null || comment.isBlank()) throw ApiException.badRequest("Comment is required");
        WordLimits.check("Comment", comment, WordLimits.REVIEW_COMMENT);
        n.setStatus(Newsletter.Status.RETURNED);
        n.setReviewComment(comment);
        n.setUpdatedAt(Instant.now());
        trail(u, "RETURNED", n, comment);
        notifications.notifyUsers(users.findByRoleInAndActiveTrue(List.of(Role.EDITORIAL)), "Newsletter returned",
                n.getTitle() + ": " + comment, "/newsletters/" + n.getId());
        log.info("Newsletter returned for changes: id={}", id);
        return n;
    }
    
    @Transactional
    public Newsletter publish(AppUser u, Long id, boolean shareSocial, boolean makeHeadline) {
        if (!isApprover(u)) throw ApiException.forbidden("Only CEO, National CAMPA (or National Admin) can publish");
        Newsletter n = find(id);
        if (n.getStatus() == Newsletter.Status.PUBLISHED) throw ApiException.badRequest("Already published");
        if (n.getSections().isEmpty()) throw ApiException.badRequest("Issue has no sections");
        n.setStatus(Newsletter.Status.PUBLISHED);
        n.setApprovedBy(u);
        n.setPublishedAt(Instant.now());
        n.setUpdatedAt(Instant.now());
        trail(u, "PUBLISHED", n, (makeHeadline ? "Set as headline. " : "") + (shareSocial ? "Shared on social media." : ""));

        Set<Long> fileIds = new HashSet<>();
        if (n.getCoverAttachmentId() != null) fileIds.add(n.getCoverAttachmentId());
        Set<Long> contentIds = new HashSet<>();
        for (NewsletterSection s : n.getSections()) {
            JsonNode media = NewsletterDto.read(mapper, s.getMediaJson(), "[]");
            if (media != null) media.forEach(m -> {
                if (m.path("fileId").canConvertToLong()) fileIds.add(m.path("fileId").asLong());
            });
            if (s.getContentItemId() != null) contentIds.add(s.getContentItemId());
        }
        files.markPublic(fileIds);
        content.findAllById(contentIds).forEach(c -> c.setUsedInNewsletters(c.getUsedInNewsletters() + 1));

        if (makeHeadline) setHeadlineInternal(n, true, null);
        if (n.getSocialText() == null || n.getSocialText().isBlank())
            n.setSocialText(ai.draftSocialPost(n.getTitle(), n.getTheme(),
                    n.getSections().stream().map(NewsletterSection::getTitle).limit(5).toList()));

        String url = publicUrl(n);
        notifications.broadcast("New CAMPA Chronicle published", n.getTitle(), "/news/" + n.getSlug());
        if (shareSocial) {
            String image = n.getCoverAttachmentId() == null ? null
                    : publicBase + "/api/public/files/" + n.getCoverAttachmentId();
            List<Map<String, Object>> res = social.share(n.getSocialText() + " " + url, url, image);
            try {
                n.setSocialStatusJson(mapper.writeValueAsString(res));
            } catch (Exception ignored) {
                // status is informational only
            }
        }
        log.info("Newsletter published: id={}, socialShare={}, headline={}", id, shareSocial, makeHeadline);
        return n;
    }

    @Transactional
    public Newsletter unpublish(AppUser u, Long id) {
        if (!isApprover(u)) throw ApiException.forbidden("Only CEO / National Admin can archive");
        Newsletter n = find(id);
        n.setStatus(Newsletter.Status.ARCHIVED);
        n.setHeadline(false);
        n.setUpdatedAt(Instant.now());
        trail(u, "ARCHIVED", n, null);
        log.info("Newsletter archived: id={}", id);
        return n;
    }

    @Transactional
    public Newsletter setHeadline(AppUser u, Long id, boolean on, String text) {
        requireEditor(u);
        Newsletter n = find(id);
        if (on && n.getStatus() != Newsletter.Status.PUBLISHED)
            throw ApiException.badRequest("Only a published issue can be the headline");
        setHeadlineInternal(n, on, text);
        trail(u, on ? "HEADLINE_ON" : "HEADLINE_OFF", n, null);
        log.info("Newsletter headline updated: id={}, enabled={}", id, on);
        return n;
    }

    private void setHeadlineInternal(Newsletter n, boolean on, String text) {
        if (on) newsletters.findByHeadlineTrue().forEach(o -> {
            if (!o.getId().equals(n.getId())) o.setHeadline(false);
        });
        n.setHeadline(on);
        if (text != null && !text.isBlank()) n.setHeadlineText(text);
        else if (on && (n.getHeadlineText() == null || n.getHeadlineText().isBlank()))
            n.setHeadlineText("Read the latest CAMPA Chronicle: " + n.getTitle());
    }

    @Transactional
    public void delete(AppUser u, Long id) {
        requireEditor(u);
        Newsletter n = find(id);
        if (n.getStatus() == Newsletter.Status.PUBLISHED) throw ApiException.badRequest("Archive a published issue instead");
        trail(u, "DELETED", n, null);
        newsletters.delete(n);
        log.info("Newsletter deleted: id={}", id);
    }

    @Transactional
    public Newsletter viewPublic(String slug) {
        Newsletter n = newsletters.findBySlug(slug).filter(x -> x.getStatus() == Newsletter.Status.PUBLISHED)
                .orElseThrow(() -> ApiException.notFound("Newsletter"));
        n.setViews(n.getViews() + 1);
        n.getSections().size();
        log.debug("Public newsletter viewed: id={}", n.getId());
        return n;
    }

    public String publicUrl(Newsletter n) {
        return publicBase + "/news/" + n.getSlug();
    }

    public Map<String, Object> shareLinks(Newsletter n) {
        String url = java.net.URLEncoder.encode(publicUrl(n), java.nio.charset.StandardCharsets.UTF_8);
        String text = java.net.URLEncoder.encode(n.getSocialText() == null ? n.getTitle() : n.getSocialText(),
                java.nio.charset.StandardCharsets.UTF_8);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("url", publicUrl(n));
        m.put("x", "https://twitter.com/intent/tweet?text=" + text + "&url=" + url);
        m.put("facebook", "https://www.facebook.com/sharer/sharer.php?u=" + url);
        m.put("linkedin", "https://www.linkedin.com/sharing/share-offsite/?url=" + url);
        m.put("whatsapp", "https://wa.me/?text=" + text + "%20" + url);
        m.put("email", "mailto:?subject=" + text + "&body=" + url);
        m.put("autoShareConfigured", social.anyConfigured());
        return m;
    }

    private void apply(Newsletter n, NewsletterRequest r) {
        if (r.title() != null) n.setTitle(r.title().trim());
        if (n.getTitle() == null || n.getTitle().isBlank()) throw ApiException.badRequest("Title is required");
        WordLimits.check("Title", n.getTitle(), WordLimits.TITLE);
        WordLimits.check("Subtitle", n.getSubtitle(), WordLimits.TITLE);
        if (r.subtitle() != null) n.setSubtitle(r.subtitle());
        if (r.issueLabel() != null) n.setIssueLabel(r.issueLabel());
        if (r.quarter() != null) n.setQuarter(r.quarter());
        if (r.finYear() != null) n.setFinYear(r.finYear());
        if (r.theme() != null) n.setTheme(r.theme());
        else if (n.getTheme() == null) n.setTheme(themeFor(n.getQuarter()));
        if (r.templateId() != null) {
            if (r.templateId() < 1 || r.templateId() > NewsletterTemplates.ALL.size())
                throw ApiException.badRequest("Template must be 1-" + NewsletterTemplates.ALL.size());
            n.setTemplateId(r.templateId());
        }
        if (r.coverAttachmentId() != null) n.setCoverAttachmentId(r.coverAttachmentId() <= 0 ? null : r.coverAttachmentId());
        if (r.editorialNote() != null) n.setEditorialNote(r.editorialNote());
        if (r.socialText() != null) n.setSocialText(r.socialText().length() > 1000 ? r.socialText().substring(0, 1000) : r.socialText());
        if (r.headlineText() != null) n.setHeadlineText(r.headlineText());
        if (r.language() != null && TranslationService.LANGUAGES.containsKey(r.language())) n.setLanguage(r.language());
        if (r.sections() != null) {
            n.getSections().clear();
            int i = 0;
            for (SectionRequest s : r.sections()) n.getSections().add(toSection(n, s, i++));
        }
        n.setUpdatedAt(Instant.now());
    }

    private NewsletterSection toSection(Newsletter n, SectionRequest s, int order) {
        NewsletterSection sec = new NewsletterSection();
        sec.setNewsletter(n);
        sec.setComponent(s.component());
        sec.setTitle(s.title());
        sec.setBody(s.body());
        sec.setContentItemId(s.contentItemId());
        sec.setMediaJson(s.media() == null ? "[]" : s.media().toString());
        sec.setDataTableJson(s.dataTable() == null || s.dataTable().isNull() ? null : s.dataTable().toString());
        sec.setStateName(s.stateName());
        sec.setDivisionName(s.divisionName());
        sec.setCredit(s.credit());
        sec.setOrderNo(order);
        sec.setBlockType(pick(s.blockType(), BLOCKS, "STORY"));
        sec.setWidth(pick(s.width(), WIDTHS, "full"));
        sec.setMediaCols(s.mediaCols() == null ? null : Math.max(1, Math.min(4, s.mediaCols())));
        sec.setStyle(pick(s.style(), STYLES, "plain"));
        sec.setBgColor(color(s.bgColor()));
        sec.setTextColor(color(s.textColor()));
        sec.setAlign(pick(s.align(), ALIGNS, "left"));
        sec.setVideoUrl(video(s.videoUrl()));
        return sec;
    }

    private Newsletter find(Long id) {
        return newsletters.findById(id).orElseThrow(() -> ApiException.notFound("Newsletter"));
    }

    public static String themeFor(String quarter) {
        if (quarter == null) return null;
        return switch (quarter) {
            case "Q1" -> "Preparing the Ground for Restoration";
            case "Q2" -> "Season of Restoration";
            case "Q3" -> "Nurturing Forest Recovery";
            case "Q4" -> "Measuring Impact, Inspiring Change";
            default -> null;
        };
    }

    private static void para(StringBuilder html, String text) {
        if (text == null || text.isBlank()) return;
        for (String p : text.split("\\r?\\n\\s*\\r?\\n|\\r?\\n")) {
            if (!p.isBlank()) html.append("<p>").append(esc(p.trim())).append("</p>");
        }
    }

    private static String esc(String s) {
        return HtmlUtils.htmlEscape(s);
    }

    static String slugify(String s) {
        String n = Normalizer.normalize(s == null ? "issue" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (n.isEmpty()) n = "issue";
        return n.length() > 120 ? n.substring(0, 120) : n;
    }
}
