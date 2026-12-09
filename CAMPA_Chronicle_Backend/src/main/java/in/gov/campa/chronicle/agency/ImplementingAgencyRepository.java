package in.gov.campa.chronicle.agency;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ImplementingAgencyRepository extends JpaRepository<ImplementingAgency, Long> {
    List<ImplementingAgency> findAllByOrderByNameAscInstituteAsc();
}
