package in.gov.campa.chronicle.catalog;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public CatalogService.Catalog get() {
        return catalog.catalog();
    }

    @GetMapping("/schemes")
    public List<String> schemes() {
        return catalog.schemes();
    }
}
