package in.gov.campa.chronicle.agency;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NodalOfficerRepository extends JpaRepository<NodalOfficer, Long> {
    List<NodalOfficer> findAllByOrderByNameAsc();

    Optional<NodalOfficer> findByEmailIgnoreCase(String email);

    long countByAgencyId(Long agencyId);
}
