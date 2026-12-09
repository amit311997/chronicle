package in.gov.campa.chronicle.push;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.security.CurrentUser;
import in.gov.campa.chronicle.user.Role;

@RestController
@RequestMapping("/api")
public class PushController {
    private final WebPushSender sender;
    private final PushSubscriptionRepository subscriptions;
    private final NotificationRepository notifications;
    private final NotificationService notificationService;
    private final CurrentUser current;

    public PushController(WebPushSender sender, PushSubscriptionRepository subscriptions,
            NotificationRepository notifications, NotificationService notificationService, CurrentUser current) {
        this.sender = sender;
        this.subscriptions = subscriptions;
        this.notifications = notifications;
        this.notificationService = notificationService;
        this.current = current;
    }

    @GetMapping("/push/public-key")
    public Map<String, String> publicKey() {
        return Map.of("publicKey", sender.publicKey());
    }

    public record Keys(String p256dh, String auth) {}

    public record SubscriptionRequest(String endpoint, Keys keys) {}

    @PostMapping("/push/subscribe")
    @Transactional
    public Map<String, Object> subscribe(@RequestBody SubscriptionRequest req,
            @RequestHeader(value = "User-Agent", required = false) String ua) {
        if (req.endpoint() == null || req.keys() == null) throw ApiException.badRequest("Invalid subscription");
        PushSubscriptionEntity s = subscriptions.findByEndpoint(req.endpoint()).orElseGet(PushSubscriptionEntity::new);
        s.setEndpoint(req.endpoint());
        s.setP256dh(req.keys().p256dh());
        s.setAuth(req.keys().auth());
        s.setUserId(current.idOrNull());
        s.setUserAgent(ua == null ? null : ua.substring(0, Math.min(250, ua.length())));
        subscriptions.save(s);
        return Map.of("subscribed", true);
    }

    @PostMapping("/push/unsubscribe")
    public void unsubscribe(@RequestBody SubscriptionRequest req) {
        if (req.endpoint() != null) subscriptions.deleteByEndpoint(req.endpoint());
    }

    @PostMapping("/push/test")
    public Map<String, Object> test() {
        var me = current.get();
        notificationService.notifyUser(me, "Test notification", "Push notifications are working on this device.",
                "/dashboard");
        return Map.of("sent", true);
    }

    public record BroadcastRequest(String title, String body, String url) {}

    @PostMapping("/push/broadcast")
    public Map<String, Object> broadcast(@RequestBody BroadcastRequest req) {
        var me = current.get();
        if (!me.getRole().isNational()) throw ApiException.forbidden("Only National users can broadcast");
        notificationService.broadcast(req.title(), req.body(), req.url());
        return Map.of("sent", true);
    }

    @GetMapping("/notifications")
    public Map<String, Object> list() {
        Long id = current.get().getId();
        List<Notification> items = notifications.forUser(id, PageRequest.of(0, 50));
        return Map.of("items", items, "unread", notifications.unread(id));
    }

    @PostMapping("/notifications/{id}/read")
    @Transactional
    public void read(@PathVariable Long id) {
        Long me = current.get().getId();
        notifications.findById(id).filter(n -> me.equals(n.getUserId())).ifPresent(n -> n.setRead(true));
    }

    @PostMapping("/notifications/read-all")
    @Transactional
    public void readAll() {
        notifications.markAllRead(current.get().getId());
    }

    @DeleteMapping("/notifications/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        var me = current.get();
        notifications.findById(id)
                .filter(n -> me.getId().equals(n.getUserId()) || me.getRole() == Role.NATIONAL_ADMIN)
                .ifPresent(notifications::delete);
    }
}
