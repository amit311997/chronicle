package in.gov.campa.chronicle.newsletter;

import java.time.Instant;
import java.util.List;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import in.gov.campa.chronicle.content.NewsComponent;

public record NewsletterDto(Long id, String title, String slug, String subtitle, String issueLabel, String quarter,
        String finYear, String theme, int templateId, Newsletter.Status status, boolean headline, String headlineText,
        Long coverAttachmentId, String editorialNote, String socialText, JsonNode socialStatus, String reviewComment,
        long views, String createdByName, String approvedByName, Instant createdAt, Instant updatedAt,
        Instant publishedAt, List<Section> sections, String language, Long translationOfId,
        List<Edition> editions) {

    /** Another language edition of the same issue. */
    public record Edition(Long id, String language, String slug, Newsletter.Status status) {}

    public static String lang(Newsletter n) {
        return n.getLanguage() == null || n.getLanguage().isBlank() ? "en" : n.getLanguage();
    }

    public static NewsletterDto of(Newsletter n, ObjectMapper m, boolean withSections, boolean internal) {
        return of(n, m, withSections, internal, List.of());
    }

    public record Section(Long id, NewsComponent component, String componentLabel, String title, String body,
            Long contentItemId, JsonNode media, JsonNode dataTable, String stateName, String divisionName,
            String credit, int orderNo, String blockType, String width, Integer mediaCols, String style,
            String bgColor, String textColor, String align, String videoUrl) {}

    public static NewsletterDto of(Newsletter n, ObjectMapper m, boolean withSections, boolean internal,
            List<Edition> editions) {
        List<Section> secs = withSections ? n.getSections().stream().map(s -> new Section(s.getId(), s.getComponent(),
                s.getComponent() == null ? null : s.getComponent().getLabel(), s.getTitle(), s.getBody(),
                s.getContentItemId(), read(m, s.getMediaJson(), "[]"), read(m, s.getDataTableJson(), null),
                s.getStateName(), s.getDivisionName(), s.getCredit(), s.getOrderNo(),
                s.getBlockType() == null ? "STORY" : s.getBlockType(), s.getWidth() == null ? "full" : s.getWidth(),
                s.getMediaCols(), s.getStyle() == null ? "plain" : s.getStyle(), s.getBgColor(), s.getTextColor(),
                s.getAlign() == null ? "left" : s.getAlign(), s.getVideoUrl())).toList() : List.of();
        return new NewsletterDto(n.getId(), n.getTitle(), n.getSlug(), n.getSubtitle(), n.getIssueLabel(),
                n.getQuarter(), n.getFinYear(), n.getTheme(), n.getTemplateId(), n.getStatus(), n.isHeadline(),
                n.getHeadlineText(), n.getCoverAttachmentId(), n.getEditorialNote(), n.getSocialText(),
                internal ? read(m, n.getSocialStatusJson(), null) : null, internal ? n.getReviewComment() : null,
                n.getViews(), internal && n.getCreatedBy() != null ? n.getCreatedBy().getFullName() : null,
                internal && n.getApprovedBy() != null ? n.getApprovedBy().getFullName() : null, n.getCreatedAt(),
                n.getUpdatedAt(), n.getPublishedAt(), secs, lang(n), n.getTranslationOfId(),
                editions == null ? List.of() : editions);
    }

    static JsonNode read(ObjectMapper m, String json, String fallback) {
        try {
            String s = json == null || json.isBlank() ? fallback : json;
            return s == null ? null : m.readTree(s);
        } catch (Exception e) {
            return null;
        }
    }
}
