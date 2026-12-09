package in.gov.campa.chronicle.master;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;


public interface MasterStateRepository extends JpaRepository<MasterState, Integer> {
    List<MasterState> findByActiveTrueOrderByNameAsc();
}
