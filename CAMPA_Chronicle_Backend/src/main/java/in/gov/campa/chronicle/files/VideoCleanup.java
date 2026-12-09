package in.gov.campa.chronicle.files;

import in.gov.campa.chronicle.common.AppProperties;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * One-off maintenance: when CLEANUP_VIDEO_FILES=true, deletes every video file from the upload
 * directory on startup to free disk space. Images, PDFs and other files are never touched.
 * Database rows are kept; their files simply return 404. Unset the variable after one run.
 */
@Component
public class VideoCleanup {
    private static final Logger log = LoggerFactory.getLogger(VideoCleanup.class);
    private static final Set<String> VIDEO = Set.of("mp4", "mov", "m4v", "webm");

    private final Path root;
    private final boolean enabled;

    public VideoCleanup(AppProperties props, @Value("${CLEANUP_VIDEO_FILES:false}") boolean enabled) {
        this.root = Path.of(props.uploadDir()).toAbsolutePath().normalize();
        this.enabled = enabled;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void run() throws IOException {
        if (!enabled || !Files.isDirectory(root)) return;
        long freed = 0;
        int count = 0;
        try (Stream<Path> s = Files.list(root)) {
            for (Path p : (Iterable<Path>) s::iterator) {
                String name = p.getFileName().toString();
                int dot = name.lastIndexOf('.');
                String ext = dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
                if (!Files.isRegularFile(p) || !VIDEO.contains(ext)) continue;
                long size = Files.size(p);
                Files.delete(p);
                freed += size;
                count++;
                log.info("VideoCleanup deleted {} ({} bytes)", name, size);
            }
        }
        log.info("VideoCleanup done: {} video files deleted, {} bytes freed", count, freed);
    }
}
