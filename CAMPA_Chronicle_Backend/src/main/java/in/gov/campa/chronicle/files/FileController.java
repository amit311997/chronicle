package in.gov.campa.chronicle.files;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.Collection;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.AppProperties;
import in.gov.campa.chronicle.security.CurrentUser;

@RestController
public class FileController {
    private static final Set<String> ALLOWED = Set.of("jpg", "jpeg", "png", "webp", "gif", "heic", "pdf", "kml",
            "kmz", "geojson", "doc", "docx", "xls", "xlsx", "csv", "mp4", "mov", "m4v", "webm", "mp3", "m4a", "wav",
            "ogg", "zip", "ppt", "pptx", "txt", "odt", "ods", "odp", "rtf");

    private final AttachmentRepository attachments;
    private final CurrentUser current;
    private final Path root;

    public FileController(AttachmentRepository attachments, CurrentUser current, AppProperties props) throws IOException {
        this.attachments = attachments;
        this.current = current;
        this.root = Path.of(props.uploadDir()).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    @PostMapping("/api/files")
    @Transactional
    public Attachment upload(@RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude,
            @RequestParam(required = false) String capturedAt,
            @RequestParam(required = false) String caption,
            @RequestParam(required = false) String credit,
            @RequestParam(required = false, defaultValue = "false") boolean publicFile) throws IOException {
        var me = current.get();
        if (file.isEmpty()) throw ApiException.badRequest("Empty file");
        String original = StringUtils.cleanPath(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename());
        String ext = StringUtils.getFilenameExtension(original);
        ext = ext == null ? "" : ext.toLowerCase(Locale.ROOT);
        if (!ALLOWED.contains(ext)) throw ApiException.badRequest("File type ." + ext + " is not allowed");
        String stored = UUID.randomUUID() + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, root.resolve(stored), StandardCopyOption.REPLACE_EXISTING);
        }
        Attachment a = new Attachment();
        a.setFileName(original.length() > 200 ? original.substring(original.length() - 200) : original);
        a.setContentType(file.getContentType());
        a.setSizeBytes(file.getSize());
        a.setStoredName(stored);
        a.setLatitude(latitude);
        a.setLongitude(longitude);
        a.setCaption(caption);
        a.setCredit(credit);
        a.setPublicFile(publicFile);
        a.setUploadedById(me.getId());
        if (capturedAt != null && !capturedAt.isBlank()) {
            try {
                a.setCapturedAt(Instant.parse(capturedAt));
            } catch (Exception ignored) {
                a.setCapturedAt(Instant.now());
            }
        }
        return attachments.save(a);
    }

    @GetMapping("/api/files/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id) {
        current.get();
        return serve(find(id));
    }

    @GetMapping("/api/public/files/{id}")
    public ResponseEntity<Resource> publicDownload(@PathVariable Long id) {
        Attachment a = find(id);
        if (!a.isPublicFile()) throw ApiException.notFound("File");
        return serve(a);
    }

    @GetMapping("/api/files/{id}/meta")
    public Attachment meta(@PathVariable Long id) {
        current.get();
        return find(id);
    }

    @Transactional
    public void markPublic(Collection<Long> ids) {
        if (ids == null || ids.isEmpty()) return;
        attachments.findByIdIn(ids).forEach(a -> a.setPublicFile(true));
    }

    public Path pathOf(Attachment a) {
        return root.resolve(a.getStoredName());
    }

    /** Streams a file after the caller has done its own authorisation (e.g. a print token). */
    public ResponseEntity<Resource> serveAuthorised(Long id) {
        return serve(find(id));
    }

    private Attachment find(Long id) {
        return attachments.findById(id).orElseThrow(() -> ApiException.notFound("File"));
    }

    private ResponseEntity<Resource> serve(Attachment a) {
        Path p = pathOf(a);
        if (!Files.exists(p)) throw ApiException.notFound("File");
        MediaType type;
        try {
            type = a.getContentType() == null ? MediaType.APPLICATION_OCTET_STREAM : MediaType.parseMediaType(a.getContentType());
        } catch (Exception e) {
            type = MediaType.APPLICATION_OCTET_STREAM;
        }
        boolean inline = type.getType().equals("image") || type.equals(MediaType.APPLICATION_PDF)
                || type.getType().equals("video");
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=86400")
                .header(HttpHeaders.CONTENT_DISPOSITION, (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                        .filename(a.getFileName()).build().toString())
                .body(new FileSystemResource(p));
    }
}
