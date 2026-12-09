package in.gov.campa.chronicle.master;

import java.io.InputStream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;

/** Loads the bundled PARIVESH State -> Circle -> Division snapshot on first start. */
@Component
@Order(25)
public class MasterSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(MasterSeeder.class);

    private final LocationService locations;
    private final ObjectMapper mapper;
    private final org.springframework.jdbc.core.JdbcTemplate jdbc;

    public MasterSeeder(LocationService locations, ObjectMapper mapper, org.springframework.jdbc.core.JdbcTemplate jdbc) {
        this.locations = locations;
        this.mapper = mapper;
        this.jdbc = jdbc;
    }

    /** Bump when display-name rules change so existing master rows are re-labelled from the bundled snapshot. */
    private static final String SEED_VERSION = "3";

    @Override
    public void run(ApplicationArguments args) {
        String applied = jdbc.query("SELECT setting_value FROM app_setting WHERE setting_key = 'master.seed.version'",
                rs -> rs.next() ? rs.getString(1) : null);
        if (locations.stateCount() == 0 || !SEED_VERSION.equals(applied)) {
            try (InputStream in = new ClassPathResource("seed/campa-hierarchy.json").getInputStream()) {
                log.info("Seeded {} states with circles and divisions", locations.seed(mapper.readTree(in)));
            } catch (Exception e) {
                throw new IllegalStateException("Cannot read seed/campa-hierarchy.json", e);
            }
            if (applied == null) jdbc.update("INSERT INTO app_setting (setting_key, setting_value) VALUES ('master.seed.version', ?)", SEED_VERSION);
            else jdbc.update("UPDATE app_setting SET setting_value = ? WHERE setting_key = 'master.seed.version'", SEED_VERSION);
            // Circle names derived from a division are re-derived below with the new spelling.
            for (String table : new String[] { "app_user", "content_item" })
                jdbc.update("UPDATE " + table + " SET circle_name = NULL WHERE division_name IS NOT NULL");
        }
        normaliseStateNames();
        backfillCircles();
    }

    /** Users and repository items saved before circles existed get the circle of their division (when it is in the master). */
    private void backfillCircles() {
        int n = 0;
        for (String table : new String[] { "app_user", "content_item" })
            try {
                for (var row : jdbc.queryForList("SELECT DISTINCT state_name, division_name FROM " + table
                        + " WHERE circle_name IS NULL AND division_name IS NOT NULL AND state_name IS NOT NULL")) {
                    String st = (String) row.get("state_name"), div = (String) row.get("division_name");
                    var circle = locations.circleNameOf(st, div);
                    if (circle.isPresent())
                        n += jdbc.update("UPDATE " + table + " SET circle_name = ? WHERE circle_name IS NULL AND state_name = ? AND division_name = ?",
                                circle.get(), st, div);
                }
            } catch (Exception e) {
                log.debug("Circle backfill skipped for {}: {}", table, e.getMessage());
            }
        if (n > 0) log.info("Filled the circle for {} existing users / repository items", n);
    }

    /** Stored state names in CAPITALS (older PARIVESH logins) are rewritten to the master spelling, e.g. "DELHI" -> "Delhi". */
    private void normaliseStateNames() {
        int n = 0;
        for (StateDto st : locations.states())
            for (String table : new String[] { "app_user", "content_item", "audit_log", "implementing_agency", "newsletter_section" })
                try {
                    n += jdbc.update("UPDATE " + table + " SET state_name = ? WHERE LOWER(state_name) = LOWER(?) AND state_name <> ?",
                            st.name(), st.name(), st.name());
                } catch (Exception e) {
                    log.debug("State name normalisation skipped for {}: {}", table, e.getMessage());
                }
        if (n > 0) log.info("Normalised {} state names to the master spelling", n);
    }
}