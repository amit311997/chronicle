package in.gov.campa.chronicle.master;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.security.CurrentUser;
import in.gov.campa.chronicle.user.Role;

/** PARIVESH location master: State -> Circle -> Division (same hierarchy as the TPM&E portal). */
@RestController
@RequestMapping("/api/master")
public class MasterController {
    private final LocationService locations;
    private final CurrentUser current;

    public MasterController(LocationService locations, CurrentUser current) {
        this.locations = locations;
        this.current = current;
    }

    @GetMapping("/states")
    public List<StateDto> states() {
        current.get();
        return locations.states();
    }

    @GetMapping("/circles")
    public List<CircleDto> circles(@RequestParam Integer stateId) {
        current.get();
        return locations.circles(stateId);
    }

    @GetMapping("/divisions")
    public List<DivisionDto> divisions(@RequestParam Integer stateId, @RequestParam(required = false) Long circleId) {
        current.get();
        return locations.divisions(stateId, circleId);
    }

    @PostMapping("/sync/hierarchy")
    public SyncResultDto syncHierarchy(@RequestParam(required = false) Integer stateId) {
        if (current.get().getRole() != Role.NATIONAL_ADMIN) throw ApiException.forbidden("Only the National Admin can refresh PARIVESH masters");
        return locations.sync(stateId);
    }
}