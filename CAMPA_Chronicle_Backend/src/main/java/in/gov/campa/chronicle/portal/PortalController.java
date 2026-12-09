package in.gov.campa.chronicle.portal;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.activity.ActivityRepository;
import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.WordLimits;
import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.content.ContentItemRepository;
import in.gov.campa.chronicle.files.Attachment;
import in.gov.campa.chronicle.files.AttachmentRepository;
import in.gov.campa.chronicle.files.FileController;
import in.gov.campa.chronicle.newsletter.Newsletter;
import in.gov.campa.chronicle.newsletter.NewsletterRepository;
import in.gov.campa.chronicle.security.CurrentUser;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;

@RestController
public class PortalController {
    private static final Set<Role> EDITORS = Set.of(Role.NATIONAL_ADMIN, Role.IT_MEDIA_CELL, Role.CEO, Role.EDITORIAL);

    private final PortalItemRepository items;
    private final AttachmentRepository attachments;
    private final FileController files;
    private final ActivityRepository activities;
    private final ContentItemRepository content;
    private final NewsletterRepository newsletters;
    private final CurrentUser current;
    private final AuditService audit;

    public PortalController(PortalItemRepository items, AttachmentRepository attachments, FileController files,
            ActivityRepository activities, ContentItemRepository content,
            NewsletterRepository newsletters, CurrentUser current, AuditService audit) {
        this.items = items;
        this.attachments = attachments;
        this.files = files;
        this.activities = activities;
        this.content = content;
        this.newsletters = newsletters;
        this.current = current;
        this.audit = audit;
    }

    public record MediaDto(Long id, String fileName, String contentType, Long size, String caption) {}

    public record PortalItemDto(Long id, PortalItem.Type type, String title, String subtitle, String description,
            LocalDate itemDate, String url, Long attachmentId, String attachmentName, String attachmentType,
            Long attachmentSize, Long imageId, boolean highlight, int sortOrder, boolean active,
            List<MediaDto> media, Instant updatedAt) {}

    public record PortalItemRequest(PortalItem.Type type, String title, String subtitle, String description,
            LocalDate itemDate, String url, Long attachmentId, Long imageId, Boolean highlight, Integer sortOrder,
            Boolean active, List<Long> mediaIds) {}

    /** Everything the public homepage needs in one call. */
    @GetMapping("/api/public/home")
    @Transactional(readOnly = true)
    public Map<String, Object> home() {
        Map<String, Object> out = new LinkedHashMap<>();
        Map<String, List<PortalItemDto>> grouped = new LinkedHashMap<>();
        for (PortalItem.Type t : PortalItem.Type.values()) if (t.isPublic()) grouped.put(t.name(), new ArrayList<>());
        items.findByActiveTrueOrderByTypeAscSortOrderAscItemDateDescIdDesc().stream()
                .filter(i -> i.getType().isPublic())
                .forEach(i -> grouped.get(i.getType().name()).add(dto(i)));
        out.put("items", grouped);

        List<ContentItem> all = content.findAll();
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ContentItem.Status s : ContentItem.Status.values()) byStatus.put(s.name(), 0L);
        all.forEach(c -> byStatus.merge(c.getStatus().name(), 1L, Long::sum));
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("stories", all.size());
        stats.put("storiesByStatus", byStatus);
        stats.put("states", all.stream().map(ContentItem::getStateName).filter(s -> s != null && !s.isBlank()).distinct().count());
        stats.put("divisions", all.stream().map(ContentItem::getDivisionName).filter(s -> s != null && !s.isBlank()).distinct().count());
        stats.put("activities", activities.count());
        stats.put("repositoryApproved", content.countByStatus(ContentItem.Status.APPROVED));
        stats.put("newslettersPublished", newsletters.countByStatus(Newsletter.Status.PUBLISHED));
        stats.put("byComponent", all.stream().filter(c -> c.getComponent() != null)
                .collect(Collectors.groupingBy(c -> c.getComponent().getLabel(), Collectors.counting()))
                .entrySet().stream().sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> Map.of("name", (Object) e.getKey(), "count", e.getValue())).toList());
        stats.put("byState", all.stream()
                .collect(Collectors.groupingBy(c -> c.getStateName() == null || c.getStateName().isBlank() ? "Unspecified" : c.getStateName(), Collectors.counting()))
                .entrySet().stream().sorted(Map.Entry.<String, Long>comparingByValue().reversed()).limit(8)
                .map(e -> Map.of("name", (Object) e.getKey(), "count", e.getValue())).toList());
        out.put("stats", stats);

        out.put("latestIssues", newsletters.findByStatusOrderByPublishedAtDesc(Newsletter.Status.PUBLISHED).stream()
                .limit(4).map(n -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("title", n.getTitle());
                    m.put("slug", n.getSlug());
                    m.put("subtitle", n.getSubtitle());
                    m.put("issueLabel", n.getIssueLabel());
                    m.put("theme", n.getTheme());
                    m.put("coverAttachmentId", n.getCoverAttachmentId());
                    m.put("publishedAt", n.getPublishedAt());
                    return m;
                }).toList());
        return out;
    }

    /** Dashboard Bulletin Book: visible to every logged-in role (DFO, State, Institution, National, Editorial, IT cell). */
    @GetMapping("/api/bulletin")
    @Transactional(readOnly = true)
    public List<PortalItemDto> bulletin() {
        current.get();
        return items.findByTypeAndActiveTrueOrderBySortOrderAscItemDateDescIdDesc(PortalItem.Type.BULLETIN).stream()
                .map(this::dto).toList();
    }

    @GetMapping("/api/portal-items")
    @Transactional(readOnly = true)
    public List<PortalItemDto> list() {
        requireEditor();
        return items.findAllByOrderByTypeAscSortOrderAscIdDesc().stream().map(this::dto).toList();
    }

    @PostMapping("/api/portal-items")
    @Transactional
    public PortalItemDto create(@RequestBody PortalItemRequest req) {
        AppUser u = requireEditor();
        PortalItem saved = items.save(apply(new PortalItem(), req));
        trail(u, "CREATED", saved);
        return dto(saved);
    }

    @PutMapping("/api/portal-items/{id}")
    @Transactional
    public PortalItemDto update(@PathVariable Long id, @RequestBody PortalItemRequest req) {
        AppUser u = requireEditor();
        PortalItem p = items.findById(id).orElseThrow(() -> ApiException.notFound("Portal item"));
        PortalItem saved = items.save(apply(p, req));
        trail(u, "UPDATED", saved);
        return dto(saved);
    }

    @DeleteMapping("/api/portal-items/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        AppUser u = requireEditor();
        items.findById(id).ifPresent(p -> {
            trail(u, "DELETED", p);
            items.delete(p);
        });
    }

    private void trail(AppUser u, String action, PortalItem p) {
        if (p.getType() == PortalItem.Type.BULLETIN)
            audit.log(u, action, AuditService.BULLETIN, p.getId(), p.getTitle(), p.isActive() ? "ACTIVE" : "HIDDEN");
    }

    private PortalItem apply(PortalItem p, PortalItemRequest r) {
        if (r.type() == null) throw ApiException.badRequest("Type is required");
        if (r.title() == null || r.title().isBlank()) throw ApiException.badRequest("Title is required");
        WordLimits.check("Title", r.title(), WordLimits.TITLE);
        WordLimits.check("Subtitle", r.subtitle(), WordLimits.TITLE);
        if (r.type() != PortalItem.Type.BULLETIN) WordLimits.check("Description", r.description(), WordLimits.DESCRIPTION);
        if (r.url() != null && !r.url().isBlank() && !r.url().matches("(?i)^(https?://|/).*"))
            throw ApiException.badRequest("Link must start with http(s):// or /");
        if (r.description() != null && r.description().length() > 4000)
            throw ApiException.badRequest("Text is too long (max 4000 characters)");
        p.setType(r.type());
        p.setTitle(r.title().trim());
        p.setSubtitle(r.subtitle());
        p.setDescription(r.description());
        p.setItemDate(r.itemDate());
        p.setUrl(r.url() == null || r.url().isBlank() ? null : r.url().trim());
        p.setAttachmentId(r.attachmentId());
        p.setImageId(r.imageId());
        List<Long> media = r.mediaIds() == null ? List.of()
                : r.mediaIds().stream().filter(Objects::nonNull).distinct().limit(40).toList();
        p.setMediaIds(media.isEmpty() ? null : media.stream().map(String::valueOf).collect(Collectors.joining(",")));
        p.setHighlight(Boolean.TRUE.equals(r.highlight()));
        p.setSortOrder(r.sortOrder() == null ? 0 : r.sortOrder());
        p.setActive(r.active() == null || r.active());
        p.setUpdatedAt(Instant.now());
        // Bulletin media stays private (served only to logged-in users); homepage media is made public.
        if (r.type().isPublic()) {
            List<Long> pub = new ArrayList<>(media);
            if (r.attachmentId() != null) pub.add(r.attachmentId());
            if (r.imageId() != null) pub.add(r.imageId());
            files.markPublic(pub);
        }
        return p;
    }

    private PortalItemDto dto(PortalItem i) {
        Attachment a = i.getAttachmentId() == null ? null : attachments.findById(i.getAttachmentId()).orElse(null);
        List<MediaDto> media = List.of();
        List<Long> ids = parseIds(i.getMediaIds());
        if (!ids.isEmpty()) {
            Map<Long, Attachment> byId = attachments.findByIdIn(ids).stream()
                    .collect(Collectors.toMap(Attachment::getId, x -> x, (x, y) -> x));
            media = ids.stream().map(byId::get).filter(Objects::nonNull)
                    .map(m -> new MediaDto(m.getId(), m.getFileName(), m.getContentType(), m.getSizeBytes(), m.getCaption()))
                    .toList();
        }
        return new PortalItemDto(i.getId(), i.getType(), i.getTitle(), i.getSubtitle(), i.getDescription(),
                i.getItemDate(), i.getUrl(), i.getAttachmentId(), a == null ? null : a.getFileName(),
                a == null ? null : a.getContentType(), a == null ? null : a.getSizeBytes(), i.getImageId(),
                i.isHighlight(), i.getSortOrder(), i.isActive(), media, i.getUpdatedAt());
    }

    private static List<Long> parseIds(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        List<Long> out = new ArrayList<>();
        for (String s : csv.split(",")) {
            try {
                out.add(Long.valueOf(s.trim()));
            } catch (NumberFormatException ignored) {
                // skip malformed id
            }
        }
        return out;
    }

    private AppUser requireEditor() {
        AppUser u = current.get();
        if (!EDITORS.contains(u.getRole())) throw ApiException.forbidden("Only National Admin / IT & Media Cell can manage portal content");
        return u;
    }
}
