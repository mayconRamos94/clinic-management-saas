package com.clinica.saas.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Component
public class JwtService {

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        // Garante key com pelo menos 256 bits
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            byte[] padded = new byte[32];
            System.arraycopy(keyBytes, 0, padded, 0, keyBytes.length);
            keyBytes = padded;
        }
        this.key = Keys.hmacShaKeyFor(keyBytes);
        this.expirationMs = expirationMs;
    }

    /**
     * Gera token JWT com userId, email, role e tenantId (clinicId).
     * O tenantId no token é usado por TODOS os endpoints para garantir
     * que o usuário só acessa dados da sua própria clínica.
     */
    public String generate(UUID userId, String email, String role, UUID clinicId) {
        return Jwts.builder()
                .subject(userId.toString())
                .claim("email", email)
                .claim("role", role)
                .claim("tenantId", clinicId.toString())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(key)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            System.err.println("[JwtService] Token inválido: " + e.getMessage());
            return false;
        }
    }

    public UUID getUserId(String token)  { return UUID.fromString(parse(token).getSubject()); }
    public UUID getTenantId(String token){ return UUID.fromString(parse(token).get("tenantId", String.class)); }
    public String getRole(String token)  { return parse(token).get("role", String.class); }
}
