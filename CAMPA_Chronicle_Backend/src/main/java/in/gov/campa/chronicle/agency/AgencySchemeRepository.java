package in.gov.campa.chronicle.agency;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AgencySchemeRepository extends JpaRepository<AgencyScheme, Long> {
    List<AgencyScheme> findAllByOrderByNameAsc();

    List<AgencyScheme> findByActiveTrueOrderByNameAsc();

    long countByAgencyId(Long agencyId);

    long countByOfficerId(Long officerId);
}
