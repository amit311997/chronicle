package in.gov.campa.chronicle.user;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.security.CurrentUser;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService service;
    private final CurrentUser current;

    public UserController(UserService service, CurrentUser current) {
        this.service = service;
        this.current = current;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return service.visibleUsers(current.get()).stream().map(UserDto::of).toList();
    }

    @GetMapping("/roles")
    public Map<String, Object> roles() {
        var me = current.get();
        return Map.of(
                "all", Arrays.stream(Role.values()).map(r -> Map.of("value", r.name(), "label", r.getLabel())).toList(),
                "creatable", service.creatableRoles(me).stream()
                        .map(r -> Map.of("value", r.name(), "label", r.getLabel())).toList());
    }

    @PostMapping
    @Transactional
    public UserDto create(@RequestBody UserService.CreateUserRequest req) {
        return UserDto.of(service.create(current.get(), req));
    }

    @PutMapping("/{id}")
    @Transactional
    public UserDto update(@PathVariable Long id, @RequestBody UserService.UpdateUserRequest req) {
        return UserDto.of(service.update(current.get(), id, req));
    }

    public record RoleChange(Role role) {}

    @PutMapping("/{id}/role")
    @Transactional
    public UserDto changeRole(@PathVariable Long id, @RequestBody RoleChange req) {
        return UserDto.of(service.changeRole(current.get(), id, req.role()));
    }
}
