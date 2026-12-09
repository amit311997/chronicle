package in.gov.campa.chronicle.export;

import java.awt.Color;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.content.ContentItem;
import in.gov.campa.chronicle.content.ContentService;
import in.gov.campa.chronicle.files.Attachment;
import in.gov.campa.chronicle.files.AttachmentRepository;
import in.gov.campa.chronicle.files.FileController;
import in.gov.campa.chronicle.newsletter.Newsletter;
import in.gov.campa.chronicle.newsletter.NewsletterDto;
import in.gov.campa.chronicle.newsletter.NewsletterRepository;
import in.gov.campa.chronicle.newsletter.NewsletterSection;
import in.gov.campa.chronicle.newsletter.NewsletterService;
import in.gov.campa.chronicle.newsletter.NewsletterTemplates;
import in.gov.campa.chronicle.security.CurrentUser;

@RestController
public class ExportController {
    private static final MediaType XLSX = MediaType
            .parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

    private final ExportService export;
    private final CurrentUser current;
    private final ContentService content;
    private final NewsletterService newsletterService;
    private final NewsletterRepository newsletters;
    private final AttachmentRepository attachments;
    private final FileController files;
    private final ObjectMapper mapper;
    private final NewsletterPdfRenderer pdfRenderer;
    private final PrintTokens printTokens;

    public ExportController(ExportService export, CurrentUser current,
            ContentService content, NewsletterService newsletterService, NewsletterRepository newsletters,
            AttachmentRepository attachments, FileController files, ObjectMapper mapper,
            NewsletterPdfRenderer pdfRenderer, PrintTokens printTokens) {
        this.pdfRenderer = pdfRenderer;
        this.printTokens = printTokens;
        this.export = export;
        this.current = current;
        this.content = content;
        this.newsletterService = newsletterService;
        this.newsletters = newsletters;
        this.attachments = attachments;
        this.files = files;
        this.mapper = mapper;
    }

    /** Generic: the Angular data table posts whatever it shows (columns + rows + optional pivot). */
    @PostMapping("/api/export/xlsx")
    public ResponseEntity<byte[]> xlsx(@RequestBody ExportService.TableExport t) throws IOException {
        current.get();
        return file(export.xlsx(t), name(t.title(), "xlsx"), XLSX);
    }

    @PostMapping("/api/export/pdf")
    public ResponseEntity<byte[]> pdf(@RequestBody ExportService.TableExport t) {
        current.get();
        return file(export.tablePdf(t), name(t.title(), "pdf"), MediaType.APPLICATION_PDF);
    }


    @GetMapping("/api/export/repository.xlsx")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> repositoryXlsx(@RequestParam(required = false) ContentItem.Status status)
            throws IOException {
        var list = content.list(current.get(), new ContentService.Filter(status, null, null, null, null, null, null, null, null, null));
        List<ExportService.Column> cols = List.of(col("id", "ID"), col("title", "Title"), col("component", "Component"),
                col("category", "Category"), col("activity", "Activity / Scheme"), col("area", "Activity area"),
                col("sub", "Sub-activity"), col("quarter", "Quarter"), col("theme", "Quarterly theme"), col("fy", "FY"),
                col("state", "State"), col("division", "Division"), col("status", "Status"),
                col("by", "Submitted by"), col("used", "Used in newsletters"));
        List<Map<String, Object>> rows = new ArrayList<>();
        for (ContentItem c : list) {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("id", c.getId());
            r.put("title", c.getTitle());
            r.put("component", c.getComponent() == null ? null : c.getComponent().getLabel());
            r.put("category", c.getCategory());
            r.put("activity", c.getActivityName() != null ? c.getActivityName() : c.getSchemeName());
            r.put("area", c.getActivityArea());
            r.put("sub", c.getSubActivity());
            r.put("quarter", c.getQuarter());
            r.put("theme", c.getTheme());
            r.put("fy", c.getFinYear());
            r.put("state", c.getStateName());
            r.put("division", c.getDivisionName());
            r.put("status", c.getStatus().name());
            r.put("by", c.getSubmittedBy() == null ? null : c.getSubmittedBy().getFullName());
            r.put("used", c.getUsedInNewsletters());
            rows.add(r);
        }
        var pivot = new ExportService.Pivot(List.of("state"), List.of("status"),
                List.of(new ExportService.ValueField("id", "count")));
        return file(export.xlsx(new ExportService.TableExport("Harit GyaanKosh Repository", cols, rows, pivot, true)),
                "repository.xlsx", XLSX);
    }

    @GetMapping("/api/export/newsletters/{id}.pdf")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> newsletterPdf(@PathVariable Long id) {
        Newsletter n = newsletterService.get(current.get(), id);
        return file(newsletterPdfBytes(n), n.getSlug() + ".pdf", MediaType.APPLICATION_PDF);
    }

    @GetMapping("/api/public/newsletters/{slug}/pdf")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> publicNewsletterPdf(@PathVariable String slug) {
        Newsletter n = newsletters.findBySlug(slug).filter(x -> x.getStatus() == Newsletter.Status.PUBLISHED)
                .orElseThrow(() -> ApiException.notFound("Newsletter"));
        return file(newsletterPdfBytes(n), n.getSlug() + ".pdf", MediaType.APPLICATION_PDF);
    }

    private byte[] newsletterPdfBytes(Newsletter n) {
        java.util.Set<Long> fileIds = new java.util.HashSet<>();
        if (n.getCoverAttachmentId() != null) fileIds.add(n.getCoverAttachmentId());
        for (NewsletterSection s : n.getSections()) {
            JsonNode media = read(s.getMediaJson());
            if (media != null) media.forEach(m -> { if (m.path("fileId").canConvertToLong()) fileIds.add(m.path("fileId").asLong()); });
        }
        String token = printTokens.issue(n.getId(), fileIds);
        try {
            byte[] designed = pdfRenderer.render(n.getId(), token);
            if (designed != null) return designed;
        } finally {
            printTokens.revoke(token);
        }
        return basicNewsletterPdf(n);
    }

    /** Anonymous, token-gated issue data for the headless print view (works for drafts too). */
    @GetMapping("/api/public/print/newsletters/{id}")
    @Transactional(readOnly = true)
    public NewsletterDto printData(@PathVariable Long id, @RequestParam("t") String token) {
        if (!printTokens.allowsIssue(token, id)) throw ApiException.notFound("Newsletter");
        Newsletter n = newsletters.findById(id).orElseThrow(() -> ApiException.notFound("Newsletter"));
        return NewsletterDto.of(n, mapper, true, false, List.of());
    }

    @GetMapping("/api/public/print/files/{fileId}")
    public ResponseEntity<org.springframework.core.io.Resource> printFile(@PathVariable Long fileId, @RequestParam("t") String token) {
        if (!printTokens.allowsFile(token, fileId)) throw ApiException.notFound("File");
        return files.serveAuthorised(fileId);
    }

    /** Fallback (no headless browser available): simple OpenPDF layout in the template colour. */
    private byte[] basicNewsletterPdf(Newsletter n) {
        var tpl = NewsletterTemplates.ALL.get(Math.max(0, Math.min(NewsletterTemplates.ALL.size() - 1, n.getTemplateId() - 1)));
        List<ExportService.PdfBlock> blocks = new ArrayList<>();
        if (n.getEditorialNote() != null && !n.getEditorialNote().isBlank())
            blocks.add(new ExportService.PdfBlock("Editorial", "<p>" + esc(n.getEditorialNote()).replace("\n", "<br/>") + "</p>",
                    null, null, null));
        for (NewsletterSection s : n.getSections()) {
            List<Path> imgs = new ArrayList<>();
            StringBuilder extra = new StringBuilder();
            JsonNode media = read(s.getMediaJson());
            if (media != null) {
                List<Long> ids = new ArrayList<>();
                media.forEach(m -> { if (m.path("fileId").canConvertToLong()) ids.add(m.path("fileId").asLong()); });
                var atts = attachments.findByIdIn(ids);
                atts.stream().filter(a -> isImage(a.getFileName())).limit(4).forEach(att -> imgs.add(files.pathOf(att)));
                var docs = atts.stream().filter(a -> !isImage(a.getFileName())).toList();
                if (!docs.isEmpty()) {
                    extra.append("<p><b>Attachments:</b></p><ul>");
                    docs.forEach(a -> extra.append("<li>").append(esc(a.getFileName())).append(" - ")
                            .append(esc(newsletterService.publicFileUrl(a.getId()))).append("</li>"));
                    extra.append("</ul>");
                }
            }
            if (s.getVideoUrl() != null) extra.append("<p><b>Watch video:</b> ").append(esc(s.getVideoUrl())).append("</p>");
            String heading = (s.getComponent() == null ? "" : s.getComponent().getLabel().toUpperCase() + "  |  ")
                    + Objects.toString(s.getTitle(), "");
            String credit = s.getCredit() == null ? "" : "<p><i>Contributed by " + esc(s.getCredit())
                    + (s.getDivisionName() == null ? "" : ", " + esc(s.getDivisionName()))
                    + (s.getStateName() == null ? "" : ", " + esc(s.getStateName())) + "</i></p>";
            blocks.add(new ExportService.PdfBlock(heading.isBlank() ? null : heading, Objects.toString(s.getBody(), "") + extra + credit, null,
                    read(s.getDataTableJson()), imgs));
        }
        Path cover = null;
        if (n.getCoverAttachmentId() != null)
            cover = attachments.findById(n.getCoverAttachmentId()).map(files::pathOf).orElse(null);
        String sub = String.join("  |  ", java.util.stream.Stream.of(n.getIssueLabel(), n.getFinYear(), n.getTheme())
                .filter(x -> x != null && !x.isBlank()).toList());
        return export.documentPdf(n.getTitle(), sub, Color.decode(tpl.primary()), blocks, cover);
    }

    // ---------------------------------------------------------------- helpers

    private static boolean isImage(String name) {
        String n = name == null ? "" : name.toLowerCase(java.util.Locale.ROOT);
        return n.endsWith(".jpg") || n.endsWith(".jpeg") || n.endsWith(".png") || n.endsWith(".gif") || n.endsWith(".webp");
    }

    private JsonNode read(String s) {
        try {
            return s == null || s.isBlank() ? null : mapper.readTree(s);
        } catch (Exception e) {
            return null;
        }
    }

    private static String display(JsonNode v) {
        if (v == null || v.isMissingNode() || v.isNull()) return "-";
        if (v.isBoolean()) return v.asBoolean() ? "Yes" : "No";
        if (v.isArray()) {
            List<String> parts = new ArrayList<>();
            v.forEach(x -> parts.add(x.isValueNode() ? x.asText() : x.toString()));
            return String.join(", ", parts);
        }
        if (v.isObject() && v.has("lat")) return v.path("lat").asText() + ", " + v.path("lng").asText();
        return v.isValueNode() ? v.asText() : v.toString();
    }

    private static String[] kv(String k, String v) {
        return new String[] { k, v == null || v.isBlank() ? "-" : v };
    }

    private static ExportService.Column col(String k, String l) {
        return new ExportService.Column(k, l);
    }

    private static String esc(String s) {
        return org.springframework.web.util.HtmlUtils.htmlEscape(s == null ? "" : s);
    }

    private static String name(String title, String ext) {
        String base = (title == null || title.isBlank() ? "export" : title).replaceAll("[^A-Za-z0-9-_]+", "_");
        return base + "." + ext;
    }

    private static ResponseEntity<byte[]> file(byte[] data, String filename, MediaType type) {
        return ResponseEntity.ok().contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(filename).build().toString())
                .body(data);
    }
}
