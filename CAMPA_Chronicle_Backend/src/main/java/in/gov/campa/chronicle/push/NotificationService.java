package in.gov.campa.chronicle.push;

import java.util.Collection;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.gov.campa.chronicle.user.AppUser;

@Service
public class NotificationService {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notifications;
    private final WebPushSender sender;

    public NotificationService(NotificationRepository notifications, WebPushSender sender) {
        this.notifications = notifications;
        this.sender = sender;
    }

    @Transactional
    public void notifyUser(AppUser user, String title, String body, String url) {
        if (user == null) return;
        notifyUsers(List.of(user), title, body, url);
    }

    @Transactional
    public void notifyUsers(Collection<AppUser> users, String title, String body, String url) {
        List<Long> ids = users.stream().filter(u -> u != null && u.getId() != null).map(AppUser::getId).distinct()
                .toList();
        for (Long id : ids) {
            Notification n = new Notification();
            n.setUserId(id);
            n.setTitle(title);
            n.setBody(trim(body));
            n.setUrl(url);
            notifications.save(n);
        }
        if (!ids.isEmpty()) sender.sendToUsers(ids, title, body, url);
        log.debug("Notification processed for {} recipient(s)", ids.size());
    }

    @Transactional
    public void broadcast(String title, String body, String url) {
        Notification n = new Notification();
        n.setTitle(title);
        n.setBody(trim(body));
        n.setUrl(url);
        notifications.save(n);
        sender.sendToUsers(null, title, body, url);
        log.info("Notification broadcast processed");
    }

    private static String trim(String s) {
        return s == null ? null : s.length() > 990 ? s.substring(0, 990) + "…" : s;
    }
}
