package in.gov.campa.chronicle.user;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsernameIgnoreCase(String username);

    List<AppUser> findByRoleOrderByFullNameAsc(Role role);

    List<AppUser> findByRoleInAndActiveTrue(List<Role> roles);

    List<AppUser> findByRoleAndStateNameIgnoreCaseAndActiveTrue(Role role, String stateName);

    long countByRole(Role role);
}
