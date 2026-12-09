package in.gov.campa.chronicle.audit;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long>, JpaSpecificationExecutor<AuditLog> {
    List<AuditLog> findByEntityTypeAndEntityIdOrderByAtAsc(String entityType, Long entityId);

    boolean existsByEntityTypeAndEntityId(String entityType, Long entityId);
}
