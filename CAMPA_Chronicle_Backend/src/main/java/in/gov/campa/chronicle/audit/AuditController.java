package in.gov.campa.chronicle.audit;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.content.ContentService;
import in.gov.campa.chronicle.security.CurrentUser;
import in.gov.campa.chronicle.user.AppUser;

@RestController
@RequestMapping("/api/audit")
public class AuditController {
    private final AuditService service;
    private final ContentService content;
    private final CurrentUser current;

    public AuditController(AuditService service, ContentService content, CurrentUser current) {
        this.service = service;
        this.content = content;
        this.current = current;
    }

    @GetMapping
    public List<AuditLog> search(@RequestParam(required = false) String type,
            @RequestParam(required = false) String action, @RequestParam(required = false) String q,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long actorId) {
        AppUser u = current.get();
        return service.search(u, new AuditService.Filter(type, action, q, from, to, actorId), content.scope(u, null));
    }

    @GetMapping("/{type}/{id}")
    public List<AuditLog> trail(@PathVariable String type, @PathVariable Long id) {
        AppUser u = current.get();
        String t = type.toUpperCase();
        if (!u.getRole().isNational() && AuditService.CONTENT.equals(t)) content.getVisible(u, id);
        return service.trail(u, t, id);
    }
}
