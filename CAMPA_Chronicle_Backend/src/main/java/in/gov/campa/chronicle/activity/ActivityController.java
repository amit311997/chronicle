package in.gov.campa.chronicle.activity;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.security.CurrentUser;
import in.gov.campa.chronicle.user.Role;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {
    private final ActivityRepository activities;
    private final ActivityService service;
    private final CurrentUser current;

    public ActivityController(ActivityRepository activities, ActivityService service, CurrentUser current) {
        this.activities = activities;
        this.service = service;
        this.current = current;
    }

    @GetMapping
    public List<Activity> list() {
        return activities.findByActiveTrueOrderByCategoryAscGroupNameAscNameAsc();
    }

    @PostMapping("/sync")
    public ActivityService.SyncResult sync(@RequestParam(required = false) String finYear) {
        var me = current.get();
        if (me.getRole() != Role.NATIONAL_ADMIN)
            throw ApiException.forbidden("Only National admin can sync activities");
        return service.syncFromCampa(finYear);
    }

    @GetMapping("/logframes")
    public JsonNode logframes() {
        return service.logframes();
    }
}
