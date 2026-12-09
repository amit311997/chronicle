package in.gov.campa.chronicle.common;

import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class ApiRequestLoggingConfiguration implements WebMvcConfigurer {
    private static final Logger log = LoggerFactory.getLogger(ApiRequestLoggingConfiguration.class);
    private static final String START_TIME = ApiRequestLoggingConfiguration.class.getName() + ".startTime";
    private static final String OPERATION = ApiRequestLoggingConfiguration.class.getName() + ".operation";

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
                if (!request.getRequestURI().startsWith("/api/") || !(handler instanceof HandlerMethod method)) {
                    return true;
                }
                request.setAttribute(START_TIME, System.nanoTime());
                String operation = method.getBeanType().getSimpleName() + "." + method.getMethod().getName();
                request.setAttribute(OPERATION, operation);
                log.debug("Controller operation started: {} {} ({})", request.getMethod(), request.getRequestURI(),
                        operation);
                return true;
            }

            @Override
            public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler,
                    Exception ex) {
                Object started = request.getAttribute(START_TIME);
                Object operation = request.getAttribute(OPERATION);
                if (!(started instanceof Long start) || operation == null) {
                    return;
                }
                long durationMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
                int status = response.getStatus();
                if (ex != null || status >= HttpServletResponse.SC_INTERNAL_SERVER_ERROR) {
                    log.warn("Controller operation failed: {} {} ({}) status={} durationMs={}",
                            request.getMethod(), request.getRequestURI(), operation, status, durationMs);
                } else if (status >= HttpServletResponse.SC_BAD_REQUEST) {
                    log.debug("Controller operation rejected: {} {} ({}) status={} durationMs={}",
                            request.getMethod(), request.getRequestURI(), operation, status, durationMs);
                } else if (isWrite(request.getMethod())) {
                    log.info("Controller operation completed: {} {} ({}) status={} durationMs={}",
                            request.getMethod(), request.getRequestURI(), operation, status, durationMs);
                } else {
                    log.debug("Controller operation completed: {} {} ({}) status={} durationMs={}",
                            request.getMethod(), request.getRequestURI(), operation, status, durationMs);
                }
            }
        });
    }

    private static boolean isWrite(String method) {
        return "POST".equals(method) || "PUT".equals(method) || "PATCH".equals(method) || "DELETE".equals(method);
    }
}
