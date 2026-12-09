package in.gov.campa.chronicle.portal;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PortalItemRepository extends JpaRepository<PortalItem, Long> {
    List<PortalItem> findByActiveTrueOrderByTypeAscSortOrderAscItemDateDescIdDesc();

    List<PortalItem> findAllByOrderByTypeAscSortOrderAscIdDesc();

    List<PortalItem> findByTypeAndActiveTrueOrderBySortOrderAscItemDateDescIdDesc(PortalItem.Type type);
}
