package in.gov.campa.chronicle.user;

import java.util.EnumSet;
import java.util.Set;

public enum Role {
    NATIONAL_ADMIN("National Admin"),
    CEO("CEO, National CAMPA"),
    EDITORIAL("National Editorial Team"),
    IT_MEDIA_CELL("NCAMPA IT & Social Media Cell"),
    STATE_REVIEWER("State/UT CAMPA (CEO)"),
    DFO("DFO / Implementing Agency"),
    INSTITUTION("Institution");

    private final String label;

    Role(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static final Set<Role> NATIONAL = EnumSet.of(NATIONAL_ADMIN, CEO, EDITORIAL, IT_MEDIA_CELL);

    public boolean isNational() {
        return NATIONAL.contains(this);
    }
}