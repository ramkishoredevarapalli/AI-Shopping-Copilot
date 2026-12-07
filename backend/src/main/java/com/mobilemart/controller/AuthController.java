package com.mobilemart.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private static final String SESSION_COOKIE = "mobilemart_session";
  private static final Duration SESSION_LIFETIME = Duration.ofDays(30);

  private final JdbcTemplate jdbc;
  private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
  private final SecureRandom secureRandom = new SecureRandom();
  private final boolean secureCookie;

  public AuthController(JdbcTemplate jdbc,
      @Value("${mobilemart.auth.cookie-secure:false}") boolean secureCookie) {
    this.jdbc = jdbc;
    this.secureCookie = secureCookie;
  }

  @PostMapping("/register")
  public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest body) {
    String email = normalizeEmail(body.email());
    if (body.password().getBytes(StandardCharsets.UTF_8).length > 72) {
      return ResponseEntity.badRequest().body(Map.of("message", "Choose a password of at most 72 bytes."));
    }

    try {
      jdbc.update("INSERT INTO users(full_name,email,password_hash) VALUES(?,?,?)",
          body.fullName().trim(), email, passwordEncoder.encode(body.password()));
    } catch (DuplicateKeyException duplicate) {
      return ResponseEntity.status(409).body(Map.of("message", "An account with that email already exists."));
    }

    Long userId = jdbc.queryForObject("SELECT id FROM users WHERE email=?", Long.class, email);
    return createSession(userId, body.fullName().trim(), email);
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest body) {
    String email = normalizeEmail(body.email());
    var users = jdbc.query("SELECT id,full_name,email,password_hash FROM users WHERE email=?",
        (row, index) -> new User(row.getLong("id"), row.getString("full_name"),
            row.getString("email"), row.getString("password_hash")), email);
    if (users.isEmpty() || !passwordEncoder.matches(body.password(), users.getFirst().passwordHash())) {
      return ResponseEntity.status(401).body(Map.of("message", "Email or password is incorrect."));
    }
    User user = users.getFirst();
    return createSession(user.id(), user.fullName(), user.email());
  }

  @GetMapping("/me")
  public ResponseEntity<?> me(@CookieValue(value = SESSION_COOKIE, required = false) String token) {
    Optional<UserView> user = userForSession(token);
    return user.<ResponseEntity<?>>map(value -> ResponseEntity.ok(Map.of(
        "id", value.id(), "fullName", value.fullName(), "email", value.email())))
        .orElseGet(() -> ResponseEntity.status(401).body(Map.of("message", "Sign in to view your account.")));
  }

  @PostMapping("/logout")
  public ResponseEntity<?> logout(@CookieValue(value = SESSION_COOKIE, required = false) String token) {
    if (token != null && !token.isBlank()) {
      jdbc.update("DELETE FROM user_sessions WHERE token_hash=?", hashToken(token));
    }
    ResponseCookie cookie = ResponseCookie.from(SESSION_COOKIE, "")
        .httpOnly(true).secure(secureCookie).sameSite("Lax").path("/").maxAge(Duration.ZERO).build();
    return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString())
        .body(Map.of("message", "You are signed out."));
  }

  private Optional<UserView> userForSession(String token) {
    if (token == null || token.isBlank()) return Optional.empty();
    var users = jdbc.query("SELECT u.id,u.full_name,u.email FROM users u " +
            "JOIN user_sessions s ON s.user_id=u.id " +
            "WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP",
        (row, index) -> new UserView(row.getLong("id"), row.getString("full_name"), row.getString("email")),
        hashToken(token));
    return users.stream().findFirst();
  }

  private ResponseEntity<?> createSession(long userId, String fullName, String email) {
    jdbc.update("DELETE FROM user_sessions WHERE expires_at<=CURRENT_TIMESTAMP");
    byte[] tokenBytes = new byte[32];
    secureRandom.nextBytes(tokenBytes);
    String token = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
    jdbc.update("INSERT INTO user_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
        hashToken(token), userId, Timestamp.from(Instant.now().plus(SESSION_LIFETIME)));
    ResponseCookie cookie = ResponseCookie.from(SESSION_COOKIE, token)
        .httpOnly(true).secure(secureCookie).sameSite("Lax").path("/")
        .maxAge(SESSION_LIFETIME).build();
    return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString())
        .body(Map.of("id", userId, "fullName", fullName, "email", email));
  }

  private static String hashToken(String token) {
    try {
      byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (Exception error) {
      throw new IllegalStateException("Unable to create session token hash.", error);
    }
  }

  private static String normalizeEmail(String email) {
    return email.trim().toLowerCase(java.util.Locale.ROOT);
  }

  public record RegisterRequest(
      @NotBlank @Size(max = 100) String fullName,
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(min = 8, max = 72) String password) {}

  public record LoginRequest(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(min = 8, max = 72) String password) {}

  private record User(long id, String fullName, String email, String passwordHash) {}
  private record UserView(long id, String fullName, String email) {}
}
