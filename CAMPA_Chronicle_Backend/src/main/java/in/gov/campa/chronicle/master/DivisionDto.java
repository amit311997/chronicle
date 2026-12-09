package in.gov.campa.chronicle.master;

/** {@code divId} is the PARIVESH div_id (same as APO work div_id). */
public record DivisionDto(Long divId, Long circleId, Integer stateId, String name, String officeType) {
}

