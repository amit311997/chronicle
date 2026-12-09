package in.gov.campa.chronicle.newsletter;

import java.util.List;

/** Catalogue of the 20 publish templates. Visual styles live in the Angular app (template-N CSS classes). */
public final class NewsletterTemplates {
    public record Template(int id, String name, String layout, String primary, String accent, String description) {}

    public static final List<Template> ALL = List.of(
            new Template(1, "Classic Green", "single", "#1b5e20", "#a5d6a7", "Traditional magazine, single column, serif headings"),
            new Template(2, "Forest Canopy", "two-column", "#2e7d32", "#ffcc80", "Two column broadsheet with photo-led stories"),
            new Template(3, "Monsoon Blue", "single", "#0d47a1", "#81d4fa", "Water & watershed focused, cool palette"),
            new Template(4, "Earth Tones", "grid", "#5d4037", "#d7ccc8", "Card grid with soil / earth palette"),
            new Template(5, "Government Formal", "single", "#263238", "#ff9933", "Formal bulletin with tricolour accent"),
            new Template(6, "Magazine Hero", "hero", "#004d40", "#ffd54f", "Large hero cover image, story cards below"),
            new Template(7, "Minimal White", "single", "#212121", "#4caf50", "Clean, lots of white space, sans-serif"),
            new Template(8, "Timeline", "timeline", "#33691e", "#c5e1a5", "Stories laid out on a vertical timeline"),
            new Template(9, "Data Story", "dashboard", "#1a237e", "#80cbc4", "Snapshot KPI tiles and tables first"),
            new Template(10, "Photo Essay", "masonry", "#3e2723", "#ffab91", "Masonry photo gallery with captions"),
            new Template(11, "Newspaper", "three-column", "#000000", "#b71c1c", "Classic three column newspaper"),
            new Template(12, "Tribal Art", "two-column", "#bf360c", "#ffe0b2", "Warli inspired borders and warm colours"),
            new Template(13, "Himalayan", "hero", "#37474f", "#b3e5fc", "Mountain blue-grey with hero banner"),
            new Template(14, "Mangrove Coast", "grid", "#006064", "#a7ffeb", "Teal coastal palette, card grid"),
            new Template(15, "Desert Bloom", "single", "#e65100", "#fff3e0", "Warm sand palette for arid restoration"),
            new Template(16, "Wildlife", "masonry", "#1b5e20", "#ffeb3b", "Flora & fauna focused, bold imagery"),
            new Template(17, "Dark Night", "two-column", "#121212", "#69f0ae", "Dark mode reading experience"),
            new Template(18, "Sidebar Digest", "sidebar", "#4a148c", "#e1bee7", "Main stories with highlights sidebar"),
            new Template(19, "Infographic", "dashboard", "#00695c", "#ffca28", "Icon-led infographic blocks"),
            new Template(20, "Compact Brief", "compact", "#2e7d32", "#e8f5e9", "One page brief, ideal for WhatsApp / print"));

    private NewsletterTemplates() {}
}
