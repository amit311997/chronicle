package in.gov.campa.chronicle.user;

import java.time.Instant;

public record UserDto(
        Long id,
        String username,
        String fullName,
        String email,
        String mobile,
        String designation,
        String organisation,
        Role role,
        String roleLabel,
        String source,
        String stateName,
        String circleName,
        String divisionName,
        boolean active,
        Instant createdAt,
        Instant lastLoginAt) {

    public static UserDto of(AppUser u) {
        return new UserDto(u.getId(), u.getUsername(), u.getFullName(), u.getEmail(), u.getMobile(),
                u.getDesignation(), u.getOrganisation(), u.getRole(), u.getRole().getLabel(),
                u.getSource() == null ? "LOCAL" : u.getSource().name(), u.getStateName(), u.getCircleName(), u.getDivisionName(),
                u.isActive(), u.getCreatedAt(), u.getLastLoginAt());
    }
}