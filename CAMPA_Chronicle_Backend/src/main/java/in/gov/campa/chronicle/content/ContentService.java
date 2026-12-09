package in.gov.campa.chronicle.content;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import in.gov.campa.chronicle.ai.AiService;
import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.catalog.CatalogService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.WordLimits;
import in.gov.campa.chronicle.content.ContentItem.Status;
import in.gov.campa.chronicle.push.NotificationService;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserRepository;
import jakarta.persistence.criteria.Predicate;

@Service
public class ContentService {
    private static final Logger log = LoggerFactory.getLogger(ContentService.class);

    private final ContentItemRepository items;
    private final UserRepository users;
    private final NotificationService notifications;
    private final AiService ai;
    private final CatalogService catalog;
    private final ObjectMapper mapper;
    private final AuditService audit;

    public ContentService(ContentItemRepository items, UserRepository users, NotificationService notifications,
            AiService ai, CatalogService catalog, ObjectMapper mapper, AuditService audit) {
        this.items = items;
        this.users = users;
        this.notifications = notifications;
        this.ai = ai;
        this.catalog = catalog;
        this.mapper = mapper;
        this.audit = audit;
    }

    private void trail(AppUser actor, String action, ContentItem c, String comment) {
        audit.log(actor, action, AuditService.CONTENT, c.getId(), c.getTitle(), c.getStatus().name(), comment,
                c.getStateName());
    }

    public record ContentRequest(String title, String category, String activityName, String schemeName,
            NewsComponent component, String quarter, String finYear, String theme, String stateName,
            String divisionName, String siteName, String summary, String body, String achievements, String outcomes,
            Double latitude, Double longitude, JsonNode media, JsonNode contributors, JsonNode dataTable, String tags,
            Boolean declarationAccepted, Boolean podcastNominated, Long sourceInspectionId, String language,
            String activityArea, String subActivity, JsonNode sections, String circleName) {}

    public record Filter(Status status, NewsComponent component, String quarter, String finYear, String state,
            String category, String q, Boolean mine, String circle, String division) {}

    public Specification<ContentItem> scope(AppUser u, Filter f) {
        return (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            Predicate own = cb.equal(root.get("submittedBy").get("id"), u.getId());
            Predicate notDraft = cb.notEqual(root.get("status"), Status.DRAFT);
            switch (u.getRole()) {
                case NATIONAL_ADMIN, EDITORIAL, CEO -> p.add(cb.or(own, notDraft));
                case IT_MEDIA_CELL -> p.add(cb.or(own, cb.and(notDraft, cb.or(
                        cb.equal(root.get("reviewChannel"), "NATIONAL_IT"), cb.equal(root.get("status"), Status.APPROVED)))));
                case STATE_REVIEWER -> p.add(cb.or(own, cb.and(notDraft,
                        cb.equal(cb.lower(root.get("stateName")), lower(u.getStateName())))));
                case DFO -> p.add(notBlank(u.getDivisionName()) && notBlank(u.getStateName())
                        ? cb.or(own, cb.and(notDraft,
                                cb.equal(cb.lower(root.get("stateName")), lower(u.getStateName())),
                                cb.equal(cb.lower(root.get("divisionName")), lower(u.getDivisionName()))))
                        : own);
                default -> p.add(own);
            }
            if (f != null) {
                if (Boolean.TRUE.equals(f.mine())) p.add(own);
                if (f.status() != null) p.add(cb.equal(root.get("status"), f.status()));
                if (f.component() != null) p.add(cb.equal(root.get("component"), f.component()));
                if (notBlank(f.quarter())) p.add(cb.equal(root.get("quarter"), f.quarter()));
                if (notBlank(f.finYear())) p.add(cb.equal(root.get("finYear"), f.finYear()));
                if (notBlank(f.category())) p.add(cb.equal(root.get("category"), f.category()));
                if (notBlank(f.state())) p.add(cb.equal(cb.lower(root.get("stateName")), lower(f.state())));
                if (notBlank(f.circle())) p.add(cb.equal(cb.lower(root.get("circleName")), lower(f.circle())));
                if (notBlank(f.division())) p.add(cb.equal(cb.lower(root.get("divisionName")), lower(f.division())));
                if (notBlank(f.q())) {
                    String like = "%" + f.q().toLowerCase() + "%";
                    p.add(cb.or(cb.like(cb.lower(root.get("title")), like), cb.like(cb.lower(root.get("summary")), like),
                            cb.like(cb.lower(root.get("activityName")), like), cb.like(cb.lower(root.get("divisionName")), like)));
                }
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
    }

    @Transactional(readOnly = true)
    public List<ContentItem> list(AppUser u, Filter f) {
        List<ContentItem> results = items.findAll(scope(u, f), Sort.by(Sort.Direction.DESC, "updatedAt"));
        log.debug("Listed {} content items for role {}", results.size(), u.getRole());
        return results;
    }

    @Transactional(readOnly = true)
    public ContentItem getVisible(AppUser u, Long id) {
        ContentItem c = items.findById(id).orElseThrow(() -> ApiException.notFound("Content"));
        if (items.count(scope(u, null).and((r, q, cb) -> cb.equal(r.get("id"), id))) == 0)
            throw ApiException.forbidden("You cannot view this item");
        return c;
    }

    @Transactional
    public ContentItem create(AppUser actor, ContentRequest r) {
        ContentItem c = new ContentItem();
        c.setSubmittedBy(actor);
        c.setStateName(actor.getStateName());
        c.setCircleName(actor.getCircleName());
        c.setDivisionName(actor.getDivisionName());
        c.setReviewChannel(channelFor(actor));
        apply(c, r, actor);
        ContentItem saved = items.save(c);
        trail(actor, "CREATED", saved, null);
        log.info("Content item created: id={}, role={}", saved.getId(), actor.getRole());
        return saved;
    }

    @Transactional
    public ContentItem update(AppUser actor, Long id, ContentRequest r) {
        ContentItem c = items.findById(id).orElseThrow(() -> ApiException.notFound("Content"));
        boolean owner = c.getSubmittedBy() != null && c.getSubmittedBy().getId().equals(actor.getId());
        boolean editor = actor.getRole() == Role.NATIONAL_ADMIN || actor.getRole() == Role.EDITORIAL;
        if (!owner && !editor) throw ApiException.forbidden("Only the contributor can edit this item");
        if (owner && !editor && !List.of(Status.DRAFT, Status.RETURNED).contains(c.getStatus()))
            throw ApiException.badRequest("Item is already " + c.getStatus() + " and cannot be edited");
        apply(c, r, actor);
        trail(actor, "UPDATED", c, null);
        log.info("Content item updated: id={}, role={}", id, actor.getRole());
        return c;
    }

    @Transactional
    public ContentItem submit(AppUser actor, Long id) {
        ContentItem c = items.findById(id).orElseThrow(() -> ApiException.notFound("Content"));
        if (c.getSubmittedBy() == null || !c.getSubmittedBy().getId().equals(actor.getId()))
            throw ApiException.forbidden("Only the contributor can submit");
        if (!List.of(Status.DRAFT, Status.RETURNED).contains(c.getStatus()))
            throw ApiException.badRequest("Item is already " + c.getStatus());
        if (!c.isDeclarationAccepted()) throw ApiException.badRequest("Please accept the undertaking / declaration");
        if (isBlank(c.getActivityName()) && isBlank(c.getSchemeName()))
            throw ApiException.badRequest("Please select the activity or the National scheme");
        if (c.getSectionsJson() != null) {
            if (ContentSections.text(ContentDto.read(mapper, c.getSectionsJson(), null), "background").isEmpty())
                throw ApiException.badRequest("Background and Context is required");
        } else if (isBlank(c.getSummary())) throw ApiException.badRequest("Summary is required");
        c.setSubmittedAt(Instant.now());
        c.setUpdatedAt(Instant.now());
        if ("AUTO".equals(c.getReviewChannel())) {
            c.setStatus(Status.APPROVED);
            c.setReviewedBy(actor);
            c.setReviewedAt(Instant.now());
            trail(actor, "SUBMITTED", c, "Auto-approved (national contributor)");
            notifyEditorial(c);
            log.info("Content item submitted and auto-approved: id={}", id);
            return c;
        }
        c.setStatus(Status.SUBMITTED);
        trail(actor, "SUBMITTED", c, switch (nz(c.getReviewChannel())) {
            case "STATE" -> "Sent to State CAMPA";
            case "EDITORIAL" -> "Sent to the National Editorial Team";
            default -> "Sent to NCAMPA IT & Social Media Cell";
        });
        List<AppUser> reviewers = switch (nz(c.getReviewChannel())) {
            case "STATE" -> users.findByRoleAndStateNameIgnoreCaseAndActiveTrue(Role.STATE_REVIEWER, nz(c.getStateName()));
            case "EDITORIAL" -> users.findByRoleInAndActiveTrue(List.of(Role.EDITORIAL));
            default -> users.findByRoleInAndActiveTrue(List.of(Role.IT_MEDIA_CELL));
        };
        notifications.notifyUsers(reviewers, "New Harit GyaanKosh submission",
                c.getTitle() + " from " + actor.getFullName(), "/repository/" + c.getId());
        log.info("Content item submitted for review: id={}, channel={}", id, c.getReviewChannel());
        return c;
    }

    @Transactional
    public ContentItem review(AppUser actor, Long id, String action, String comment) {
        ContentItem c = items.findById(id).orElseThrow(() -> ApiException.notFound("Content"));
        boolean allowed = actor.getRole() == Role.NATIONAL_ADMIN
                || ("STATE".equals(c.getReviewChannel()) && actor.getRole() == Role.STATE_REVIEWER
                        && nz(actor.getStateName()).equalsIgnoreCase(nz(c.getStateName())))
                || ("NATIONAL_IT".equals(c.getReviewChannel()) && actor.getRole() == Role.IT_MEDIA_CELL)
                || ("EDITORIAL".equals(c.getReviewChannel()) && actor.getRole() == Role.EDITORIAL);
        if (!allowed) throw ApiException.forbidden("You are not the reviewer for this submission");
        if (c.getStatus() != Status.SUBMITTED) throw ApiException.badRequest("Only submitted items can be reviewed");
        String a = action == null ? "" : action.toUpperCase();
        if (!a.equals("APPROVE") && (comment == null || comment.isBlank()))
            throw ApiException.badRequest("Please record comments / reasons");
        WordLimits.check("Review comment", comment, WordLimits.REVIEW_COMMENT);
        switch (a) {
            case "APPROVE" -> c.setStatus(Status.APPROVED);
            case "RETURN" -> c.setStatus(Status.RETURNED);
            case "REJECT" -> c.setStatus(Status.REJECTED);
            default -> throw ApiException.badRequest("Unknown action");
        }
        c.setReviewComment(comment);
        c.setReviewedBy(actor);
        c.setReviewedAt(Instant.now());
        c.setUpdatedAt(Instant.now());
        trail(actor, c.getStatus().name(), c, comment);
        notifications.notifyUser(c.getSubmittedBy(), "Submission " + c.getStatus().name().toLowerCase(),
                c.getTitle() + (comment == null || comment.isBlank() ? "" : ": " + comment), "/repository/" + c.getId());
        if (c.getStatus() == Status.APPROVED && !"EDITORIAL".equals(c.getReviewChannel())) notifyEditorial(c);
        log.info("Content item reviewed: id={}, action={}, role={}", id, c.getStatus(), actor.getRole());
        return c;
    }

    @Transactional
    public void delete(AppUser actor, Long id) {
        ContentItem c = items.findById(id).orElseThrow(() -> ApiException.notFound("Content"));
        boolean owner = c.getSubmittedBy() != null && c.getSubmittedBy().getId().equals(actor.getId());
        if (!(owner && c.getStatus() == Status.DRAFT) && actor.getRole() != Role.NATIONAL_ADMIN)
            throw ApiException.forbidden("Only drafts can be deleted by the contributor");
        if (c.getUsedInNewsletters() > 0) throw ApiException.badRequest("Item is used in a newsletter");
        trail(actor, "DELETED", c, null);
        items.delete(c);
        log.info("Content item deleted: id={}, role={}", id, actor.getRole());
    }

    private void notifyEditorial(ContentItem c) {
        notifications.notifyUsers(users.findByRoleInAndActiveTrue(List.of(Role.EDITORIAL)),
                "New approved content in repository", c.getTitle() + " (" + nz(c.getStateName()) + ")",
                "/repository/" + c.getId());
    }

    private void apply(ContentItem c, ContentRequest r, AppUser actor) {
        if (r.title() != null) c.setTitle(r.title().trim());
        if (c.getTitle() == null || c.getTitle().isBlank()) throw ApiException.badRequest("Title is required");
        if (r.category() != null) c.setCategory(r.category());
        if (r.activityName() != null) c.setActivityName(r.activityName());
        if (r.schemeName() != null) c.setSchemeName(r.schemeName());
        if ("SCHEME".equals(c.getCategory())) c.setActivityName(null);
        else if (c.getCategory() != null) c.setSchemeName(null);
        if (r.activityArea() != null) c.setActivityArea(r.activityArea());
        if (r.subActivity() != null) c.setSubActivity(r.subActivity());
        if (r.quarter() != null) c.setQuarter(r.quarter());
        if (c.getQuarter() == null) c.setQuarter(CatalogService.currentQuarter(LocalDate.now()));
        if (r.finYear() != null) c.setFinYear(r.finYear());
        if (c.getFinYear() == null) c.setFinYear(CatalogService.currentFinYear(LocalDate.now()));
        String theme = catalog.theme(c.getQuarter());
        if (theme != null) c.setTheme(theme);
        else if (r.theme() != null) c.setTheme(r.theme());
        if (r.stateName() != null && (actor.getRole().isNational() || c.getStateName() == null))
            c.setStateName(r.stateName());
        if (r.circleName() != null) c.setCircleName(r.circleName());
        if (r.divisionName() != null) c.setDivisionName(r.divisionName());
        if (r.siteName() != null) c.setSiteName(r.siteName());
        if (r.summary() != null) c.setSummary(r.summary().length() > 1500 ? r.summary().substring(0, 1500) : r.summary());
        if (r.body() != null) c.setBody(r.body());
        if (r.achievements() != null) c.setAchievements(r.achievements());
        if (r.outcomes() != null) c.setOutcomes(r.outcomes());
        if (r.latitude() != null) c.setLatitude(r.latitude());
        if (r.longitude() != null) c.setLongitude(r.longitude());
        if (r.media() != null) c.setMediaJson(r.media().toString());
        if (r.contributors() != null) c.setContributorsJson(r.contributors().toString());
        if (r.dataTable() != null) c.setDataTableJson(r.dataTable().isNull() ? null : r.dataTable().toString());
        if (r.tags() != null) c.setTags(r.tags());
        if ("en".equals(r.language()) || "hi".equals(r.language())) c.setLanguage(r.language());
        if (r.declarationAccepted() != null) c.setDeclarationAccepted(r.declarationAccepted());
        if (r.podcastNominated() != null) c.setPodcastNominated(r.podcastNominated());
        if (r.sourceInspectionId() != null) c.setSourceInspectionId(r.sourceInspectionId());
        if (r.sections() != null && r.sections().isObject()) applySections(c, r.sections());
        checkWordLimits(c);
        if (c.getCategory() != null && CatalogService.NATIONAL_CATEGORIES.contains(c.getCategory())
                && !actor.getRole().isNational() && actor.getRole() != Role.INSTITUTION)
            throw ApiException.badRequest("National CAMPA Activities and National Institutions are updated by the NCAMPA IT & Social Media Cell");
        // The newsletter component is an editorial decision (Newsletter Studio); contributors' items are AI-classified.
        boolean editor = actor.getRole() == Role.NATIONAL_ADMIN || actor.getRole() == Role.EDITORIAL
                || actor.getRole() == Role.CEO;
        if (r.component() != null && editor) c.setComponent(r.component());
        else if (c.getComponent() == null) c.setComponent(ai.classifyComponent(c.getTitle() + " " + nz(c.getSummary())
                + " " + nz(c.getActivityName()) + " " + nz(c.getSchemeName()) + " " + nz(c.getSubActivity())));
        c.setUpdatedAt(Instant.now());
    }

    /**
     * Stores the guideline sections and keeps the legacy summary / body / achievements / outcomes in sync, so search,
     * AI story writing, exports and the newsletter builder keep working.
     */
    private void applySections(ContentItem c, JsonNode in) {
        ObjectNode s = mapper.createObjectNode();
        for (ContentSections.Section def : ContentSections.ALL) s.put(def.key(), ContentSections.text(in, def.key()));
        c.setSectionsJson(s.toString());
        String lead = ContentSections.lead(s.get("background").asText());
        c.setSummary(lead == null ? null : lead.length() > 1500 ? lead.substring(0, 1500) : lead);
        StringBuilder body = new StringBuilder();
        for (ContentSections.Section def : ContentSections.ALL) {
            if (def.key().equals("achievements") || def.key().equals("impact")) continue;
            String t = s.get(def.key()).asText();
            if (t.isEmpty()) continue;
            if (!body.isEmpty()) body.append("\n\n");
            body.append(def.label()).append("\n").append(t);
        }
        c.setBody(body.toString());
        c.setAchievements(s.get("achievements").asText());
        c.setOutcomes(s.get("impact").asText());
    }

    private void checkWordLimits(ContentItem c) {
        WordLimits.check("Title", c.getTitle(), WordLimits.TITLE);
        WordLimits.check("Site / location", c.getSiteName(), WordLimits.SITE);
        WordLimits.check("Tags", c.getTags(), WordLimits.TAGS);
        if (c.getSectionsJson() != null) {
            JsonNode s = ContentDto.read(mapper, c.getSectionsJson(), null);
            for (ContentSections.Section def : ContentSections.ALL)
                WordLimits.check(def.label(), ContentSections.text(s, def.key()), def.maxWords());
        }
        JsonNode people = ContentDto.read(mapper, c.getContributorsJson(), "[]");
        if (people != null) for (JsonNode p : people)
            WordLimits.check("Contribution of " + p.path("name").asText("contributor"), p.path("contribution").asText(""),
                    WordLimits.CONTRIBUTION);
    }

    private String channelFor(AppUser u) {
        return switch (u.getRole()) {
            case DFO -> "STATE";
            case INSTITUTION -> "NATIONAL_IT";
            // National CAMPA activities / National Institutions updates from the IT & Social Media Cell go to the Editorial Team.
            case IT_MEDIA_CELL -> "EDITORIAL";
            default -> "AUTO";
        };
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }

    private static String lower(String s) {
        return s == null ? "" : s.toLowerCase();
    }
}
