package in.gov.campa.chronicle.push;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @Query("select n from Notification n where n.userId = :userId or n.userId is null order by n.createdAt desc")
    List<Notification> forUser(Long userId, Pageable page);

    @Query("select count(n) from Notification n where n.userId = :userId and n.read = false")
    long unread(Long userId);

    @Modifying
    @Query("update Notification n set n.read = true where n.userId = :userId")
    void markAllRead(Long userId);
}
