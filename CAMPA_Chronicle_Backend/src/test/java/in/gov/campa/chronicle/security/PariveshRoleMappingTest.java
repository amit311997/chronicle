package in.gov.campa.chronicle.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;

import in.gov.campa.chronicle.audit.AuditService;
import in.gov.campa.chronicle.common.ApiException;
import in.gov.campa.chronicle.common.AppProperties;
import in.gov.campa.chronicle.user.AppUser;
import in.gov.campa.chronicle.user.Role;
import in.gov.campa.chronicle.user.UserRepository;

/** PARIVESH roleId -> portal role / state / division, using a local stub of the PARIVESH login API. */
class PariveshRoleMappingTest {

    private HttpServer server;
    private String response;
    private UserRepository users;
    private AuthController auth;

    @BeforeEach
    void setUp() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/login", ex -> {
            byte[] b = response.getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        server.start();
        var parivesh = new AppProperties.Parivesh("http://127.0.0.1:" + server.getAddress().getPort() + "/login", "k",
                List.of(2006962L, 3930821L, 3930849L, 3930832L, 3930808L, 42L), List.of(360190L, 2006735L),
                List.of(28L, 4918195L));
        var props = new AppProperties(null, null, null, null, null, parivesh, null, null, null, null, null, null);
        users = mock(UserRepository.class);
        when(users.findByUsernameIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(users.save(any())).thenAnswer(i -> i.getArgument(0));
        JwtService jwt = mock(JwtService.class);
        when(jwt.issue(any())).thenReturn("t");
        auth = new AuthController(users, mock(PasswordEncoder.class), jwt, new PariveshClient(props, new ObjectMapper()),
                props, mock(CurrentUser.class), mock(CaptchaService.class), mock(AuditService.class),
                mock(in.gov.campa.chronicle.master.LocationService.class));
    }

    @AfterEach
    void tearDown() {
        server.stop(0);
    }

    private static String profile(String... roles) {
        return """
                {"data":{"name":"Sh Mandeep Mittal","username":"wildlifewardenleh@gmail.com","stateid":17,
                "stateName":"LADAKH","roleNameAbbreviationDtos":[%s]},"message":"ok","error":"","status":200}
                """.formatted(String.join(",", roles));
    }

    private static String role(long id, String name, String abbr, String office) {
        return """
                {"roleName":"%s","roleId":%d,"officeId":1,"officeName":"%s","roleAbbreviation":"%s","sectorId":null}
                """.formatted(name, id, office, abbr);
    }

    private AuthController.LoginResponse login() {
        return auth.pariveshLogin(new AuthController.LoginRequest("wildlifewardenleh@gmail.com", "x", "c", "c"));
    }

    @Test
    void divisionCampaUserBecomesDfoOfThatOffice() {
        response = profile(role(16, "Wild Life Warden", "WW_WLC", "DIV_WL_LEH"),
                role(4918195, "DIVISION CAMPA USER", "DIV_CAMPA_USER", "DIV_CAMPA_LEH_WL"));
        var u = login().user();
        assertEquals(Role.DFO, u.role());
        assertEquals("Ladakh", u.stateName());
        assertEquals("DIV_CAMPA_LEH_WL", u.divisionName());
        assertEquals("DIVISION CAMPA USER", u.designation());
    }

    @Test
    void stateAndNationalWinOverDivision() {
        response = profile(role(28, "DFO", "DFO", "DIV_X"), role(2006735, "State CAMPA", "STATE_CAMPA", "STATE_LADAKH"));
        var s = login().user();
        assertEquals(Role.STATE_REVIEWER, s.role());
        assertNull(s.divisionName());
        response = profile(role(28, "DFO", "DFO", "DIV_X"), role(3930808, "Joint CEO", "JOINT_CEO", "NAT"));
        assertEquals(Role.NATIONAL_ADMIN, login().user().role());
    }

    @Test
    void otherRolesAreRefused() {
        response = profile(role(16, "Wild Life Warden", "WW_WLC", "DIV_WL_LEH"),
                role(4918208, "Circle CAMPA User", "CIRCLE_CAMPA_USER", "CIRCLE_LEH"));
        var e = assertThrows(ApiException.class, this::login);
        assertEquals(HttpStatus.FORBIDDEN, e.getStatus());
    }

    @Test
    void roleGivenByNationalIsKept() {
        AppUser existing = new AppUser();
        existing.setUsername("wildlifewardenleh@gmail.com");
        existing.setRole(Role.EDITORIAL);
        existing.setSource(AppUser.Source.PARIVESH);
        when(users.findByUsernameIgnoreCase(anyString())).thenReturn(Optional.of(existing));
        response = profile(role(16, "Wild Life Warden", "WW_WLC", "DIV_WL_LEH"));
        assertEquals(Role.EDITORIAL, login().user().role());
        response = profile(role(4918195, "DIVISION CAMPA USER", "DIV_CAMPA_USER", "DIV_CAMPA_LEH_WL"));
        assertEquals(Role.EDITORIAL, login().user().role());
    }
}
