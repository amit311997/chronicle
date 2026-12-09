package in.gov.campa.chronicle.dashboard;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.content.ContentService;
import in.gov.campa.chronicle.newsletter.Newsletter;
import in.gov.campa.chronicle.newsletter.NewsletterRepository;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserRepository;

@Service
public class DashboardService {
    private static final Logger log = LoggerFactory.getLogger(DashboardService.class);

    private final ContentService contentService;
    private final NewsletterRepository newsletters;
    private final UserRepository users;

    public DashboardService(ContentService contentService, NewsletterRepository newsletters, UserRepository users) {
        this.contentService = contentService;
        this.newsletters = newsletters;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(AppUser u, ContentService.Filter filter) {
        Map<String, Object> out = new LinkedHashMap<>();
        List<ContentItem> content = contentService.list(u, filter);
        Map<String, Long> cs = new LinkedHashMap<>();
        for (ContentItem.Status s : ContentItem.Status.values()) cs.put(s.name(), 0L);
        content.forEach(c -> cs.merge(c.getStatus().name(), 1L, Long::sum));
        out.put("repository", cs);
        out.put("repositoryTotal", content.size());
        out.put("repositoryByComponent", content.stream().filter(c -> c.getComponent() != null)
                .collect(Collectors.groupingBy(c -> c.getComponent().getLabel(), TreeMap::new, Collectors.counting())));
        out.put("byState", group(content, c -> blank(c.getStateName()) ? "Unspecified" : c.getStateName()));
        out.put("byCircle", group(content, c -> blank(c.getCircleName()) ? "Unspecified" : c.getCircleName()));
        out.put("byDivision", group(content, c -> blank(c.getDivisionName()) ? "Unspecified" : c.getDivisionName()));
        out.put("byQuarter", content.stream().filter(c -> !blank(c.getQuarter()))
                .collect(Collectors.groupingBy(ContentItem::getQuarter, TreeMap::new, Collectors.counting())));

        Map<String, Long> ns = new LinkedHashMap<>();
        for (Newsletter.Status s : Newsletter.Status.values())
            ns.put(s.name(), u.getRole().isNational() || s == Newsletter.Status.PUBLISHED ? newsletters.countByStatus(s) : 0L);
        out.put("newsletters", ns);

        if (u.getRole() == Role.NATIONAL_ADMIN) {
            Map<String, Long> roles = new LinkedHashMap<>();
            for (Role r : Role.values()) roles.put(r.name(), users.countByRole(r));
            out.put("users", roles);
        }
        log.debug("Dashboard statistics generated for role {}: repositoryItems={}", u.getRole(), content.size());
        return out;
    }

    private static List<Map<String, Object>> group(List<ContentItem> items, Function<ContentItem, String> key) {
        return items.stream().collect(Collectors.groupingBy(key)).entrySet().stream().map(e -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", e.getKey());
            m.put("count", e.getValue().size());
            m.put("approved", e.getValue().stream().filter(c -> c.getStatus() == ContentItem.Status.APPROVED).count());
            return m;
        }).sorted(Comparator.comparing((Map<String, Object> m) -> (Integer) m.get("count")).reversed()).toList();
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }
}