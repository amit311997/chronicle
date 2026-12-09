package in.gov.campa.chronicle.common;

/**
 * Prescribed word limits for data-entry fields. Entries above the limit are refused with a message asking the user to
 * shorten the text (the frontend shows the same limits as a live counter).
 */
public final class WordLimits {
    public static final int TITLE = 25;
    public static final int SITE = 20;
    public static final int TAGS = 15;
    public static final int CONTRIBUTION = 100;
    public static final int SHORT_TEXT = 15;
    public static final int ADDRESS = 60;
    public static final int DESCRIPTION = 300;
    public static final int REVIEW_COMMENT = 150;
    public static final int EDITORIAL_NOTE = 400;

    private WordLimits() {}

    public static int count(String text) {
        if (text == null) return 0;
        String t = text.replaceAll("<[^>]*>", " ").strip();
        return t.isEmpty() ? 0 : t.split("\\s+").length;
    }

    /** Throws 400 when {@code text} has more than {@code max} words. */
    public static void check(String field, String text, int max) {
        int n = count(text);
        if (n > max)
            throw ApiException.badRequest(field + " has " + n + " words; the limit is " + max
                    + " words. Please shorten or revise it.");
    }
}
