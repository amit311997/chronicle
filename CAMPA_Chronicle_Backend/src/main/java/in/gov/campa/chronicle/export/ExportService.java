package in.gov.campa.chronicle.export;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.StringReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.apache.poi.ss.SpreadsheetVersion;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.DataConsolidateFunction;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.util.AreaReference;
import org.apache.poi.ss.util.CellReference;
import org.apache.poi.xssf.usermodel.XSSFCell;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFPivotTable;
import org.apache.poi.xssf.usermodel.XSSFRow;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFTable;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.html.simpleparser.HTMLWorker;
import com.lowagie.text.html.simpleparser.StyleSheet;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;

/** Excel (with native pivot table) and PDF generation shared by every module. */
@Service
public class ExportService {
    private static final Logger log = LoggerFactory.getLogger(ExportService.class);

    public record Column(String key, String label) {}

    public record ValueField(String key, String fn) {}

    public record Pivot(List<String> rows, List<String> cols, List<ValueField> values) {}

    public record TableExport(String title, List<Column> columns, List<Map<String, Object>> rows, Pivot pivot,
            Boolean landscape) {}

    // ------------------------------------------------------------------ Excel

    public byte[] xlsx(TableExport t) throws IOException {
        List<Column> cols = t.columns() == null || t.columns().isEmpty() ? inferColumns(t.rows()) : t.columns();
        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XSSFSheet data = wb.createSheet("Data");
            CellStyle head = wb.createCellStyle();
            XSSFFont bold = wb.createFont();
            bold.setBold(true);
            bold.setColor(IndexedColors.WHITE.getIndex());
            head.setFont(bold);
            head.setFillForegroundColor(IndexedColors.GREEN.getIndex());
            head.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            head.setBorderBottom(BorderStyle.THIN);

            XSSFRow hr = data.createRow(0);
            for (int c = 0; c < cols.size(); c++) {
                XSSFCell cell = hr.createCell(c);
                cell.setCellValue(uniqueHeader(cols, c));
                cell.setCellStyle(head);
            }
            List<Map<String, Object>> rows = t.rows() == null ? List.of() : t.rows();
            for (int r = 0; r < rows.size(); r++) {
                XSSFRow row = data.createRow(r + 1);
                for (int c = 0; c < cols.size(); c++) setCell(row.createCell(c), rows.get(r).get(cols.get(c).key()));
            }
            for (int c = 0; c < cols.size(); c++) {
                data.autoSizeColumn(c);
                if (data.getColumnWidth(c) > 60 * 256) data.setColumnWidth(c, 60 * 256);
            }
            data.createFreezePane(0, 1);
            int lastRow = Math.max(1, rows.size());
            if (!cols.isEmpty() && !rows.isEmpty()) {
                AreaReference area = new AreaReference(new CellReference(0, 0),
                        new CellReference(lastRow, cols.size() - 1), SpreadsheetVersion.EXCEL2007);
                XSSFTable table = data.createTable(area);
                table.setName("DataTable");
                table.setDisplayName("DataTable");
                table.getCTTable().addNewTableStyleInfo().setName("TableStyleMedium7");
                table.getCTTable().getTableStyleInfo().setShowRowStripes(true);
                table.getCTTable().addNewAutoFilter().setRef(area.formatAsString());
            }

            Pivot p = t.pivot() == null ? defaultPivot(cols, rows) : t.pivot();
            if (p != null && !rows.isEmpty() && p.rows() != null && !p.rows().isEmpty()) {
                XSSFSheet ps = wb.createSheet("Pivot");
                ps.createRow(0).createCell(0).setCellValue((t.title() == null ? "" : t.title() + " - ") + "Pivot (refresh if empty)");
                AreaReference src = new AreaReference(new CellReference("Data", 0, 0, true, true),
                        new CellReference("Data", lastRow, cols.size() - 1, true, true), SpreadsheetVersion.EXCEL2007);
                XSSFPivotTable pt = ps.createPivotTable(src, new CellReference(2, 0), data);
                for (String r : p.rows()) {
                    int i = indexOf(cols, r);
                    if (i >= 0) pt.addRowLabel(i);
                }
                if (p.cols() != null) for (String cl : p.cols()) {
                    int i = indexOf(cols, cl);
                    if (i >= 0) pt.addColLabel(i);
                }
                boolean anyValue = false;
                if (p.values() != null) for (ValueField v : p.values()) {
                    int i = indexOf(cols, v.key());
                    if (i < 0) continue;
                    DataConsolidateFunction fn = switch (v.fn() == null ? "count" : v.fn().toLowerCase()) {
                        case "sum" -> DataConsolidateFunction.SUM;
                        case "average", "avg" -> DataConsolidateFunction.AVERAGE;
                        case "max" -> DataConsolidateFunction.MAX;
                        case "min" -> DataConsolidateFunction.MIN;
                        default -> DataConsolidateFunction.COUNT;
                    };
                    pt.addColumnLabel(fn, i, fn.getName() + " of " + cols.get(i).label());
                    anyValue = true;
                }
                if (!anyValue) pt.addColumnLabel(DataConsolidateFunction.COUNT, indexOf(cols, p.rows().get(0)), "Count");
                pt.getPivotCacheDefinition().getCTPivotCacheDefinition().setRefreshOnLoad(true);

                XSSFSheet sum = wb.createSheet("Summary");
                writeSummary(sum, head, cols, rows, p);
            }
            XSSFSheet info = wb.createSheet("About");
            info.createRow(0).createCell(0).setCellValue(t.title() == null ? "Export" : t.title());
            info.createRow(1).createCell(0).setCellValue("Generated: " + now() + " | CAMPA Chronicle Portal");
            info.createRow(2).createCell(0).setCellValue("Rows: " + rows.size());
            wb.write(out);
            log.info("Excel export generated: rows={}, columns={}", rows.size(), cols.size());
            return out.toByteArray();
        }
    }

    /** Pre-computed group-by (works even where pivot tables are not supported, e.g. mobile viewers). */
    private void writeSummary(XSSFSheet s, CellStyle head, List<Column> cols, List<Map<String, Object>> rows, Pivot p) {
        String rk = p.rows().get(0);
        Function<Map<String, Object>, String> key = r -> String.valueOf(r.getOrDefault(rk, ""));
        Map<String, List<Map<String, Object>>> groups = new TreeMap<>();
        rows.forEach(r -> groups.computeIfAbsent(key.apply(r), k -> new ArrayList<>()).add(r));
        List<ValueField> vals = p.values() == null ? List.of() : p.values();
        XSSFRow h = s.createRow(0);
        int ci = 0;
        h.createCell(ci++).setCellValue(labelOf(cols, rk));
        h.createCell(ci++).setCellValue("Count");
        for (ValueField v : vals) if (!"count".equalsIgnoreCase(v.fn())) h.createCell(ci++).setCellValue(v.fn() + " of " + labelOf(cols, v.key()));
        for (int i = 0; i < ci; i++) h.getCell(i).setCellStyle(head);
        int r = 1;
        for (var e : groups.entrySet()) {
            XSSFRow row = s.createRow(r++);
            int c = 0;
            row.createCell(c++).setCellValue(e.getKey());
            row.createCell(c++).setCellValue(e.getValue().size());
            for (ValueField v : vals) {
                if ("count".equalsIgnoreCase(v.fn())) continue;
                var nums = e.getValue().stream().map(x -> toDouble(x.get(v.key()))).filter(d -> d != null).mapToDouble(Double::doubleValue);
                double val = switch (v.fn().toLowerCase()) {
                    case "sum" -> nums.sum();
                    case "max" -> nums.max().orElse(0);
                    case "min" -> nums.min().orElse(0);
                    default -> Math.round(nums.average().orElse(0) * 100) / 100.0;
                };
                row.createCell(c++).setCellValue(val);
            }
        }
        for (int i = 0; i < ci; i++) s.autoSizeColumn(i);
    }

    private static Pivot defaultPivot(List<Column> cols, List<Map<String, Object>> rows) {
        if (cols.isEmpty() || rows.isEmpty()) return null;
        String label = null;
        String numeric = null;
        for (Column c : cols) {
            Object v = rows.get(0).get(c.key());
            if (label == null && v instanceof String && !c.key().equalsIgnoreCase("id")) label = c.key();
            if (numeric == null && v instanceof Number && !c.key().equalsIgnoreCase("id")) numeric = c.key();
        }
        if (label == null) label = cols.get(0).key();
        List<ValueField> vals = new ArrayList<>();
        vals.add(new ValueField(label, "count"));
        if (numeric != null) vals.add(new ValueField(numeric, "average"));
        return new Pivot(List.of(label), List.of(), vals);
    }

    // -------------------------------------------------------------------- PDF

    public byte[] tablePdf(TableExport t) {
        List<Column> cols = t.columns() == null || t.columns().isEmpty() ? inferColumns(t.rows()) : t.columns();
        boolean land = t.landscape() == null ? cols.size() > 5 : t.landscape();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(land ? PageSize.A4.rotate() : PageSize.A4, 28, 28, 40, 36);
        PdfWriter w = PdfWriter.getInstance(doc, out);
        w.setPageEvent(new Footer(t.title()));
        doc.open();
        header(doc, t.title());
        if (!cols.isEmpty()) {
            PdfPTable table = new PdfPTable(cols.size());
            table.setWidthPercentage(100);
            table.setHeaderRows(1);
            Font hf = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE);
            Font bf = FontFactory.getFont(FontFactory.HELVETICA, 7.5f);
            for (Column c : cols) {
                PdfPCell cell = new PdfPCell(new Phrase(c.label(), hf));
                cell.setBackgroundColor(new Color(27, 94, 32));
                cell.setPadding(4);
                table.addCell(cell);
            }
            int i = 0;
            for (Map<String, Object> r : t.rows() == null ? List.<Map<String, Object>>of() : t.rows()) {
                Color bg = i++ % 2 == 0 ? Color.WHITE : new Color(241, 248, 233);
                for (Column c : cols) {
                    PdfPCell cell = new PdfPCell(new Phrase(str(r.get(c.key())), bf));
                    cell.setBackgroundColor(bg);
                    cell.setPadding(3);
                    table.addCell(cell);
                }
            }
            doc.add(table);
        }
        doc.close();
        log.info("PDF table export generated: rows={}, columns={}",
                t.rows() == null ? 0 : t.rows().size(), cols.size());
        return out.toByteArray();
    }

    public record PdfBlock(String heading, String html, List<String[]> keyValues, JsonNode table, List<Path> images) {}

    /** Rich document PDF (newsletter issues, reports). */
    public byte[] documentPdf(String title, String subtitle, Color accent, List<PdfBlock> blocks, Path cover) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 36, 36, 44, 40);
        PdfWriter w = PdfWriter.getInstance(doc, out);
        w.setPageEvent(new Footer(title));
        doc.open();
        Color ac = accent == null ? new Color(27, 94, 32) : accent;
        PdfPTable band = new PdfPTable(1);
        band.setWidthPercentage(100);
        PdfPCell bc = new PdfPCell();
        bc.setBackgroundColor(ac);
        bc.setBorder(Rectangle.NO_BORDER);
        bc.setPadding(14);
        Paragraph tp = new Paragraph(title, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, Color.WHITE));
        bc.addElement(tp);
        if (subtitle != null && !subtitle.isBlank())
            bc.addElement(new Paragraph(subtitle, FontFactory.getFont(FontFactory.HELVETICA, 11, Color.WHITE)));
        band.addCell(bc);
        doc.add(band);
        addImage(doc, cover, 520, 260);
        Font h2 = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, ac);
        Font kf = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f);
        Font vf = FontFactory.getFont(FontFactory.HELVETICA, 8.5f);
        for (PdfBlock b : blocks) {
            if (b.heading() != null) {
                Paragraph p = new Paragraph(b.heading(), h2);
                p.setSpacingBefore(12);
                p.setSpacingAfter(4);
                doc.add(p);
            }
            if (b.keyValues() != null && !b.keyValues().isEmpty()) {
                PdfPTable kv = new PdfPTable(new float[] { 2.2f, 5f });
                kv.setWidthPercentage(100);
                for (String[] pair : b.keyValues()) {
                    PdfPCell k = new PdfPCell(new Phrase(pair[0], kf));
                    k.setBackgroundColor(new Color(241, 248, 233));
                    k.setPadding(3);
                    kv.addCell(k);
                    PdfPCell v = new PdfPCell(new Phrase(pair.length > 1 && pair[1] != null ? pair[1] : "-", vf));
                    v.setPadding(3);
                    kv.addCell(v);
                }
                doc.add(kv);
            }
            if (b.html() != null && !b.html().isBlank()) {
                try {
                    StyleSheet ss = new StyleSheet();
                    ss.loadTagStyle("body", "size", "10px");
                    for (Element e : HTMLWorker.parseToList(new StringReader(b.html()), ss)) doc.add(e);
                } catch (Exception ex) {
                    log.debug("PDF HTML block rendering failed; using plain text fallback");
                    doc.add(new Paragraph(b.html().replaceAll("<[^>]+>", " "), vf));
                }
            }
            if (b.table() != null && b.table().path("columns").isArray() && b.table().path("columns").size() > 0) {
                JsonNode tc = b.table().path("columns");
                PdfPTable tbl = new PdfPTable(tc.size());
                tbl.setWidthPercentage(100);
                tbl.setSpacingBefore(6);
                for (JsonNode c : tc) {
                    PdfPCell cell = new PdfPCell(new Phrase(c.isObject() ? c.path("label").asText() : c.asText(),
                            FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE)));
                    cell.setBackgroundColor(ac);
                    tbl.addCell(cell);
                }
                for (JsonNode r : b.table().path("rows")) {
                    for (int i = 0; i < tc.size(); i++) {
                        JsonNode v = r.isArray() ? r.path(i)
                                : r.path(tc.get(i).isObject() ? tc.get(i).path("key").asText() : tc.get(i).asText());
                        tbl.addCell(new Phrase(v.isMissingNode() || v.isNull() ? "" : v.asText(), vf));
                    }
                }
                doc.add(tbl);
            }
            if (b.images() != null) for (Path img : b.images()) addImage(doc, img, 250, 180);
        }
        doc.close();
        log.info("Newsletter PDF document generated: blocks={}", blocks.size());
        return out.toByteArray();
    }

    private static void addImage(Document doc, Path p, float maxW, float maxH) {
        if (p == null || !Files.exists(p)) return;
        String n = p.getFileName().toString().toLowerCase();
        if (!(n.endsWith(".jpg") || n.endsWith(".jpeg") || n.endsWith(".png") || n.endsWith(".gif"))) return;
        try {
            Image img = Image.getInstance(p.toString());
            img.scaleToFit(maxW, maxH);
            img.setAlignment(Image.MIDDLE);
            img.setSpacingBefore(6);
            doc.add(img);
        } catch (Exception ignored) {
            // skip unreadable image
        }
    }

    private static void header(Document doc, String title) {
        Paragraph p = new Paragraph(title == null ? "Report" : title,
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new Color(27, 94, 32)));
        doc.add(p);
        Paragraph s = new Paragraph("CAMPA Chronicle Portal  |  Generated " + now(),
                FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY));
        s.setSpacingAfter(8);
        doc.add(s);
    }

    static class Footer extends PdfPageEventHelper {
        private final String title;

        Footer(String title) {
            this.title = title == null ? "" : title;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            Font f = FontFactory.getFont(FontFactory.HELVETICA, 7, Color.GRAY);
            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_LEFT,
                    new Phrase("Compensatory Afforestation Fund Management and Planning Authority - " + title, f),
                    document.left(), document.bottom() - 18, 0);
            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_RIGHT,
                    new Phrase(new Chunk("Page " + writer.getPageNumber(), f)), document.right(), document.bottom() - 18, 0);
        }
    }

    // ---------------------------------------------------------------- helpers

    private static List<Column> inferColumns(List<Map<String, Object>> rows) {
        Map<String, Column> cols = new LinkedHashMap<>();
        if (rows != null) rows.stream().limit(50).forEach(r -> r.keySet().forEach(k -> cols.putIfAbsent(k, new Column(k, k))));
        return new ArrayList<>(cols.values());
    }

    private static String uniqueHeader(List<Column> cols, int i) {
        String l = cols.get(i).label() == null || cols.get(i).label().isBlank() ? cols.get(i).key() : cols.get(i).label();
        for (int j = 0; j < i; j++) {
            String o = cols.get(j).label() == null ? cols.get(j).key() : cols.get(j).label();
            if (o.equalsIgnoreCase(l)) return l + " (" + (i + 1) + ")";
        }
        return l;
    }

    private static int indexOf(List<Column> cols, String key) {
        for (int i = 0; i < cols.size(); i++) if (cols.get(i).key().equals(key)) return i;
        return -1;
    }

    private static String labelOf(List<Column> cols, String key) {
        int i = indexOf(cols, key);
        return i < 0 ? key : cols.get(i).label();
    }

    private static void setCell(XSSFCell cell, Object v) {
        if (v == null) return;
        if (v instanceof Number n) cell.setCellValue(n.doubleValue());
        else if (v instanceof Boolean b) cell.setCellValue(b ? "Yes" : "No");
        else {
            String s = String.valueOf(v);
            cell.setCellValue(s.length() > 32000 ? s.substring(0, 32000) : s);
        }
    }

    private static Double toDouble(Object o) {
        if (o instanceof Number n) return n.doubleValue();
        try {
            return o == null ? null : Double.valueOf(o.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    static String str(Object o) {
        if (o == null) return "";
        if (o instanceof Boolean b) return b ? "Yes" : "No";
        return String.valueOf(o);
    }

    static String now() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm"));
    }
}
