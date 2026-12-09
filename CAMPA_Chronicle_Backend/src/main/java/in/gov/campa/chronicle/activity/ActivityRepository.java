package in.gov.campa.chronicle.activity;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    Optional<Activity> findByCode(String code);

    List<Activity> findByActiveTrueOrderByCategoryAscGroupNameAscNameAsc();
}
