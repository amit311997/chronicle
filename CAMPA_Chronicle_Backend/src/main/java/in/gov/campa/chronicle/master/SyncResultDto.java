package in.gov.campa.chronicle.master;

public record SyncResultDto(String scope, boolean live, int created, int updated, String message) {
}

