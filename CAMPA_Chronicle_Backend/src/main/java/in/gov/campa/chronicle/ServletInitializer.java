package in.gov.campa.chronicle;

import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

/** Entry point when the WAR is deployed on an external servlet container (Tomcat 10.1+). */
public class ServletInitializer extends SpringBootServletInitializer {
    @Override
    protected SpringApplicationBuilder configure(SpringApplicationBuilder app) {
        System.setProperty("java.awt.headless", "true");
        return app.sources(ChronicleApplication.class);
    }
}
