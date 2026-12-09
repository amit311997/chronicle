package in.gov.campa.chronicle.agency;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import in.gov.campa.chronicle.security.CurrentUser;

@RestController
@RequestMapping("/api/agencies")
public class AgencyController {
    private final AgencyService service;
    private final CurrentUser current;

    public AgencyController(AgencyService service, CurrentUser current) {
        this.service = service;
        this.current = current;
    }

    @GetMapping("/options")
    public Map<String, Object> options() {
        current.get();
        return service.options();
    }

    @GetMapping
    public List<AgencyService.AgencyDto> agencies() {
        return service.listAgencies(current.get());
    }

    @PostMapping
    public AgencyService.AgencyDto createAgency(@RequestBody AgencyService.AgencyRequest r) {
        return service.saveAgency(current.get(), null, r);
    }

    @PutMapping("/{id}")
    public AgencyService.AgencyDto updateAgency(@PathVariable Long id, @RequestBody AgencyService.AgencyRequest r) {
        return service.saveAgency(current.get(), id, r);
    }

    @DeleteMapping("/{id}")
    public void deleteAgency(@PathVariable Long id) {
        service.deleteAgency(current.get(), id);
    }

    @GetMapping("/officers")
    public List<AgencyService.OfficerDto> officers(@RequestParam(required = false) Long agencyId) {
        return service.listOfficers(current.get(), agencyId);
    }

    @PostMapping("/officers")
    public AgencyService.OfficerDto createOfficer(@RequestBody AgencyService.OfficerRequest r) {
        return service.saveOfficer(current.get(), null, r);
    }

    @PutMapping("/officers/{id}")
    public AgencyService.OfficerDto updateOfficer(@PathVariable Long id, @RequestBody AgencyService.OfficerRequest r) {
        return service.saveOfficer(current.get(), id, r);
    }

    @DeleteMapping("/officers/{id}")
    public void deleteOfficer(@PathVariable Long id) {
        service.deleteOfficer(current.get(), id);
    }

    @GetMapping("/schemes")
    public List<AgencyService.SchemeDto> schemes() {
        return service.listSchemes(current.get());
    }

    @PostMapping("/schemes")
    public AgencyService.SchemeDto createScheme(@RequestBody AgencyService.SchemeRequest r) {
        return service.saveScheme(current.get(), null, r);
    }

    @PutMapping("/schemes/{id}")
    public AgencyService.SchemeDto updateScheme(@PathVariable Long id, @RequestBody AgencyService.SchemeRequest r) {
        return service.saveScheme(current.get(), id, r);
    }

    @DeleteMapping("/schemes/{id}")
    public void deleteScheme(@PathVariable Long id) {
        service.deleteScheme(current.get(), id);
    }
}
