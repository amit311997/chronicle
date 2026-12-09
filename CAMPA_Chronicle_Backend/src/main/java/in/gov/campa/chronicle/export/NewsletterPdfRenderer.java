package in.gov.campa.chronicle.export;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import in.gov.campa.chronicle.common.AppProperties;

/**
 * Prints the Angular newsletter print view (/print/newsletter/{id}) with headless Chrome / Edge, so the PDF looks
 * exactly like the chosen template on screen - colours, columns, banners, images and correctly shaped Hindi
 * (Devanagari) text. Returns null when no browser is available so callers can fall back to the basic PDF.
 */
@Component
public class NewsletterPdfRenderer {
    private static final Logger log = LoggerFactory.getLogger(NewsletterPdfRenderer.class);
    private static final List<String> CANDIDATES = List.of(
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
            "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
            "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
            "/usr/bin/microsoft-edge", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");

    private final String browser;
    private final String baseUrl;
    private final int timeout;

    public NewsletterPdfRenderer(AppProperties props) {
        AppProperties.Pdf p = props.pdf();
        String configured = p == null ? null : p.browserPath();
        String found = null;
        if (configured != null && !configured.isBlank() && Files.isExecutable(Path.of(configured))) found = configured;
        if (found == null) for (String c : CANDIDATES) if (Files.isExecutable(Path.of(c))) { found = c; break; }
        this.browser = found;
        String base = p == null || p.renderBaseUrl() == null || p.renderBaseUrl().isBlank()
                ? props.publicBaseUrl() : p.renderBaseUrl();
        this.baseUrl = base == null || base.isBlank() ? "http://localhost:4200" : base.replaceAll("/+$", "");
        this.timeout = p == null || p.timeoutSeconds() <= 0 ? 60 : p.timeoutSeconds();
        log.info("Newsletter PDF renderer: {}", browser == null ? "no headless browser found - basic PDF fallback" : browser);
    }

    public boolean available() {
        return browser != null;
    }

    /** @return PDF bytes, or null if rendering failed. */
    public byte[] render(Long newsletterId, String token) {
        if (browser == null) return null;
        Path dir = null;
        try {
            dir = Files.createTempDirectory("nlpdf");
            Path out = dir.resolve("out.pdf");
            String url = baseUrl + "/print/newsletter/" + newsletterId + "?t=" + token;
            List<String> cmd = new ArrayList<>(List.of(browser, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars",
                    "--user-data-dir=" + dir.resolve("profile"), "--no-pdf-header-footer", "--print-to-pdf-no-header",
                    "--run-all-compositor-stages-before-draw", "--virtual-time-budget=20000",
                    "--print-to-pdf=" + out, url));
            Process proc = new ProcessBuilder(cmd).redirectErrorStream(true)
                    .redirectOutput(dir.resolve("browser.log").toFile()).start();
            if (!proc.waitFor(timeout, TimeUnit.SECONDS)) {
                proc.destroyForcibly();
                log.warn("Headless PDF timed out for newsletter {}", newsletterId);
                return null;
            }
            if (!Files.exists(out) || Files.size(out) < 1000) {
                log.warn("Headless PDF produced no output for newsletter {}", newsletterId);
                return null;
            }
            return Files.readAllBytes(out);
        } catch (IOException e) {
            log.warn("Headless PDF failed: {}", e.getMessage());
            return null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        } finally {
            if (dir != null) deleteQuietly(dir);
        }
    }

    private static void deleteQuietly(Path dir) {
        try (var s = Files.walk(dir)) {
            s.sorted(java.util.Comparator.reverseOrder()).forEach(f -> { try { Files.deleteIfExists(f); } catch (IOException ignored) { } });
        } catch (IOException ignored) {
        }
    }
}
