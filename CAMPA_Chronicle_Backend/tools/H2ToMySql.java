import java.sql.*;
import java.util.*;

/**
 * Copies every row from the local H2 database into a MySQL or SQL Server database whose tables were already created
 * by the app (start the backend once against the empty target database, stop it, then run this).
 *
 * MySQL:      java -cp "h2.jar;mysql-connector-j.jar" tools\H2ToMySql.java "<h2 url>" sa "" "jdbc:mysql://localhost:3306/campa_chronicle" campa secret
 * SQL Server: java -cp "h2.jar;mssql-jdbc.jar" tools\H2ToMySql.java "<h2 url>" sa "" "jdbc:sqlserver://localhost:1433;databaseName=campa_chronicle;encrypt=true;trustServerCertificate=true" campa secret
 * H2 url (works while the dev backend is running): jdbc:h2:file:./data/campa;MODE=MySQL;DATABASE_TO_LOWER=TRUE;AUTO_SERVER=TRUE
 */
public class H2ToMySql {
    public static void main(String[] a) throws Exception {
        if (a.length < 6) {
            System.err.println("args: <h2Url> <h2User> <h2Pass> <targetUrl> <targetUser> <targetPass>");
            System.exit(1);
        }
        boolean mssql = a[3].startsWith("jdbc:sqlserver:");
        java.util.regex.Matcher tz = java.util.regex.Pattern.compile("(?:serverTimezone|connectionTimeZone)=([^&;]+)").matcher(a[3]);
        java.time.ZoneId zone = java.time.ZoneId.of(tz.find() ? tz.group(1) : "Asia/Kolkata");
        String dstUrl = mssql ? a[3] : a[3] + (a[3].contains("?") ? "&" : "?") + "rewriteBatchedStatements=true";
        try (Connection src = DriverManager.getConnection(a[0], a[1], a[2]);
             Connection dst = DriverManager.getConnection(dstUrl, a[4], a[5])) {
            dst.setAutoCommit(false);
            Set<String> srcTables = tables(src);
            Set<String> dstTables = tables(dst);
            if (mssql) for (String t : dstTables) exec(dst, "ALTER TABLE " + q(t, true) + " NOCHECK CONSTRAINT ALL");
            else exec(dst, "SET FOREIGN_KEY_CHECKS=0");
            for (String t : dstTables) {
                if (!srcTables.contains(t)) { System.out.printf("%-32s skipped (not in H2)%n", t); continue; }
                List<String> cols = new ArrayList<>(columns(dst, t));
                cols.retainAll(columns(src, t));
                exec(dst, "DELETE FROM " + q(t, mssql));
                boolean identity = mssql && hasIdentity(dst, t);
                if (identity) exec(dst, "SET IDENTITY_INSERT " + q(t, true) + " ON");
                String list = String.join(",", cols.stream().map(c -> q(c, mssql)).toList());
                String marks = String.join(",", Collections.nCopies(cols.size(), "?"));
                int n = 0;
                try (Statement st = src.createStatement();
                     ResultSet rs = st.executeQuery("SELECT " + String.join(",", cols.stream().map(c -> "\"" + c + "\"").toList()) + " FROM \"" + t + "\"");
                     PreparedStatement ins = dst.prepareStatement("INSERT INTO " + q(t, mssql) + " (" + list + ") VALUES (" + marks + ")")) {
                    while (rs.next()) {
                        for (int i = 1; i <= cols.size(); i++) {
                            Object v = rs.getObject(i);
                            if (v instanceof Clob c) v = c.getSubString(1, (int) c.length());
                            if (v instanceof Blob b) v = b.getBytes(1, (int) b.length());
                            // Store instants as wall-clock in the zone the target connection uses (serverTimezone in the URL).
                            if (v instanceof java.time.OffsetDateTime o)
                                v = mssql ? o : o.atZoneSameInstant(zone).toLocalDateTime();
                            if (v instanceof Timestamp ts)
                                v = ts.toLocalDateTime().atZone(java.time.ZoneId.of("Asia/Kolkata")).withZoneSameInstant(zone).toLocalDateTime();
                            ins.setObject(i, v);
                        }
                        ins.addBatch();
                        if (++n % 500 == 0) ins.executeBatch();
                    }
                    ins.executeBatch();
                }
                if (identity) {
                    exec(dst, "SET IDENTITY_INSERT " + q(t, true) + " OFF");
                    if (n > 0) exec(dst, "DBCC CHECKIDENT ('" + t + "', RESEED) WITH NO_INFOMSGS");
                }
                System.out.printf("%-32s %d rows%n", t, n);
            }
            if (mssql) for (String t : dstTables) exec(dst, "ALTER TABLE " + q(t, true) + " WITH CHECK CHECK CONSTRAINT ALL");
            else exec(dst, "SET FOREIGN_KEY_CHECKS=1");
            dst.commit();
        }
        System.out.println("Done.");
    }

    private static String q(String name, boolean mssql) {
        return mssql ? "[" + name + "]" : "`" + name + "`";
    }

    private static void exec(Connection c, String sql) throws SQLException {
        try (Statement s = c.createStatement()) { s.execute(sql); }
    }

    private static boolean hasIdentity(Connection c, String table) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT OBJECTPROPERTY(OBJECT_ID(?), 'TableHasIdentity')")) {
            p.setString(1, table);
            try (ResultSet rs = p.executeQuery()) { return rs.next() && rs.getInt(1) == 1; }
        }
    }

    private static String schema(Connection c) throws SQLException {
        String url = c.getMetaData().getURL();
        return url.startsWith("jdbc:h2") ? "public" : url.startsWith("jdbc:sqlserver") ? "dbo" : null;
    }

    private static Set<String> tables(Connection c) throws SQLException {
        Set<String> out = new TreeSet<>();
        try (ResultSet rs = c.getMetaData().getTables(c.getCatalog(), schema(c), "%", new String[] {"TABLE"})) {
            while (rs.next()) out.add(rs.getString("TABLE_NAME").toLowerCase());
        }
        return out;
    }

    private static Set<String> columns(Connection c, String table) throws SQLException {
        Set<String> out = new LinkedHashSet<>();
        try (ResultSet rs = c.getMetaData().getColumns(c.getCatalog(), schema(c), table, "%")) {
            while (rs.next()) out.add(rs.getString("COLUMN_NAME").toLowerCase());
        }
        return out;
    }
}
