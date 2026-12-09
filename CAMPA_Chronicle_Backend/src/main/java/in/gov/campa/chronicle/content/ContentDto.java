package in.gov.campa.chronicle.content;

import java.time.Instant;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

public record ContentDto(
        Long id, String title, String category, String activityName, String schemeName,
        NewsComponent component, String componentLabel, String quarter, String finYear, String theme,
        String stateName, String circleName, String divisionName, String siteName, String summary, String body,
        String achievements, String outcomes, Double latitude, Double longitude,
        JsonNode media, JsonNode contributors, JsonNode dataTable, String tags,
        ContentItem.Status status, String reviewChannel, String reviewComment, boolean declarationAccepted,
        boolean podcastNominated, Long sourceInspectionId, Long submittedById, String submittedByName,
        String submittedByRole, String reviewedByName, int usedInNewsletters, Instant createdAt, Instant updatedAt,
        Instant submittedAt, Instant reviewedAt, String language, String activityArea, String subActivity,
        JsonNode sections) {

    public static ContentDto of(ContentItem c, ObjectMapper m) {
        var sb = c.getSubmittedBy();
        var rb = c.getReviewedBy();
        return new ContentDto(c.getId(), c.getTitle(), c.getCategory(), c.getActivityName(), c.getSchemeName(),
                c.getComponent(), c.getComponent() == null ? null : c.getComponent().getLabel(), c.getQuarter(),
                c.getFinYear(), c.getTheme(), c.getStateName(), c.getCircleName(), c.getDivisionName(), c.getSiteName(), c.getSummary(),
                c.getBody(), c.getAchievements(), c.getOutcomes(), c.getLatitude(), c.getLongitude(),
                read(m, c.getMediaJson(), "[]"), read(m, c.getContributorsJson(), "[]"), read(m, c.getDataTableJson(), null),
                c.getTags(), c.getStatus(), c.getReviewChannel(), c.getReviewComment(), c.isDeclarationAccepted(),
                c.isPodcastNominated(), c.getSourceInspectionId(), sb == null ? null : sb.getId(),
                sb == null ? null : sb.getFullName(), sb == null ? null : sb.getRole().getLabel(),
                rb == null ? null : rb.getFullName(), c.getUsedInNewsletters(), c.getCreatedAt(), c.getUpdatedAt(),
                c.getSubmittedAt(), c.getReviewedAt(), c.getLanguage() == null ? "en" : c.getLanguage(),
                c.getActivityArea(), c.getSubActivity(), read(m, c.getSectionsJson(), null));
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
