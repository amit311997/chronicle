package in.gov.campa.chronicle.security;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Font;
import java.awt.GradientPaint;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import javax.imageio.ImageIO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import in.gov.campa.chronicle.common.ApiException;

/** Self-hosted image captcha (no third-party calls). Single use, 5 minute TTL, case-insensitive. */
@Service
public class CaptchaService {
    private static final Logger log = LoggerFactory.getLogger(CaptchaService.class);

    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final long TTL_SECONDS = 300;
    private static final int MAX_ENTRIES = 50_000;

    private final SecureRandom rnd = new SecureRandom();
    private final Map<String, Entry> store = new ConcurrentHashMap<>();

    private record Entry(String answer, Instant expires) {}

    public record Captcha(String id, String image) {}

    public Captcha create() {
        if (store.size() > MAX_ENTRIES) purge();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 5; i++) sb.append(CHARS.charAt(rnd.nextInt(CHARS.length())));
        String id = UUID.randomUUID().toString();
        store.put(id, new Entry(sb.toString(), Instant.now().plusSeconds(TTL_SECONDS)));
        log.debug("CAPTCHA challenge created");
        return new Captcha(id, "data:image/png;base64," + Base64.getEncoder().encodeToString(render(sb.toString())));
    }

    /** Validates and consumes the captcha. Throws 400 if wrong / expired. */
    // public void verify(String id, String answer) {
    //     //if (id == null || answer == null || answer.isBlank())
    // 	if (answer == null || answer.isBlank())
    //         throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter the captcha");
    //     Entry e = store.remove(id);
    //     if (e == null || e.expires().isBefore(Instant.now()))
    //         throw new ApiException(HttpStatus.BAD_REQUEST, "Captcha expired, please try again");
    //     if (!e.answer().equalsIgnoreCase(answer.trim().replace(" ", "").toUpperCase(Locale.ROOT)))
    //         throw new ApiException(HttpStatus.BAD_REQUEST, "Incorrect captcha, please try again");
    //     log.debug("CAPTCHA challenge verified");
    // }

    @Scheduled(fixedDelay = 60_000)
    public void purge() {
        Instant now = Instant.now();
        store.entrySet().removeIf(x -> x.getValue().expires().isBefore(now));
    }

    private byte[] render(String text) {
        int w = 170, h = 54;
        BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        g.setPaint(new GradientPaint(0, 0, new Color(232, 245, 233), w, h, new Color(255, 248, 225)));
        g.fillRect(0, 0, w, h);
        for (int i = 0; i < 120; i++) {
            g.setColor(new Color(120 + rnd.nextInt(100), 140 + rnd.nextInt(100), 120 + rnd.nextInt(100)));
            g.fillOval(rnd.nextInt(w), rnd.nextInt(h), 2, 2);
        }
        for (int i = 0; i < 5; i++) {
            g.setColor(new Color(rnd.nextInt(140), 80 + rnd.nextInt(100), rnd.nextInt(120), 140));
            g.setStroke(new BasicStroke(1 + rnd.nextFloat()));
            g.drawLine(rnd.nextInt(w), rnd.nextInt(h), rnd.nextInt(w), rnd.nextInt(h));
        }
        Font base = new Font(Font.SANS_SERIF, Font.BOLD, 30);
        int x = 14;
        for (char c : text.toCharArray()) {
            AffineTransform at = new AffineTransform();
            at.rotate((rnd.nextDouble() - 0.5) * 0.6);
            at.shear((rnd.nextDouble() - 0.5) * 0.4, 0);
            g.setFont(base.deriveFont(at));
            g.setColor(new Color(10 + rnd.nextInt(60), 60 + rnd.nextInt(70), 20 + rnd.nextInt(50)));
            g.drawString(String.valueOf(c), x, 36 + rnd.nextInt(8) - 4);
            x += 28 + rnd.nextInt(4);
        }
        g.setColor(new Color(27, 94, 32, 160));
        g.setStroke(new BasicStroke(1.6f));
        int y0 = 20 + rnd.nextInt(14);
        for (int i = 0; i < w; i += 4) {
            int y1 = (int) (y0 + Math.sin(i / 14.0) * 6);
            int y2 = (int) (y0 + Math.sin((i + 4) / 14.0) * 6);
            g.drawLine(i, y1, i + 4, y2);
        }
        g.dispose();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            ImageIO.write(img, "png", out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
