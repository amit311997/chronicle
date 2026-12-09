package in.gov.campa.chronicle.content;

/** The nine CAMPA Chronicle newsletter components (Newsletter Guidelines, section 5). */
public enum NewsComponent {
    SNAPSHOTS("Snapshots / CAMPA at a Glance"),
    GIS_CORNER("GIS Corner"),
    SUCCESS_STORY("Success Story"),
    SCHEME_SPOTLIGHT("Scheme Spotlight"),
    FLORA_FAUNA("Flora & Fauna Corner"),
    COMMUNITY_LIVELIHOOD("Community & Livelihood"),
    SCIENCE_INNOVATION("Science & Innovation"),
    POLICY_GOVERNANCE("Policy & Governance"),
    EVENTS_OPPORTUNITIES("Upcoming Events & Opportunities");

    private final String label;

    NewsComponent(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
