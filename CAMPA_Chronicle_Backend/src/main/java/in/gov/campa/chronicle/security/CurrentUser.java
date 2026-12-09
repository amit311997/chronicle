package in.gov.campa.chronicle.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.UserRepository;
import org.springframework.http.HttpStatus;

@Component
public class CurrentUser {
    private final UserRepository users;

    public CurrentUser(UserRepository users) {
        this.users = users;
    }

    public Long idOrNull() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        return a != null && a.getPrincipal() instanceof Long id ? id : null;
    }

    public AppUser get() {
        Long id = idOrNull();
        if (id == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Login required");
        AppUser u = users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Login required"));
        if (!u.isActive()) throw new ApiException(HttpStatus.UNAUTHORIZED, "Account is disabled");
        return u;
    }

    public AppUser getOrNull() {
        Long id = idOrNull();
        return id == null ? null : users.findById(id).orElse(null);
    }
}
