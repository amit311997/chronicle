package in.gov.campa.chronicle.master;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;


public interface MasterDivisionRepository extends JpaRepository<MasterDivision, Long> {
    List<MasterDivision> findByStateIdAndCircleIdOrderByNameAsc(Integer stateId, Long circleId);

    List<MasterDivision> findByStateIdOrderByNameAsc(Integer stateId);

    Optional<MasterDivision> findByCircleIdAndDivId(Long circleId, Long divId);

    List<MasterDivision> findByDivIdIn(Collection<Long> divIds);

    long countByStateIdAndCircleId(Integer stateId, Long circleId);
}
