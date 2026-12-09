package in.gov.campa.chronicle.master;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;


public interface MasterCircleRepository extends JpaRepository<MasterCircle, Long> {
    List<MasterCircle> findByStateIdOrderByNameAsc(Integer stateId);

    Optional<MasterCircle> findByStateIdAndCircleId(Integer stateId, Long circleId);

    long countByStateId(Integer stateId);
}
