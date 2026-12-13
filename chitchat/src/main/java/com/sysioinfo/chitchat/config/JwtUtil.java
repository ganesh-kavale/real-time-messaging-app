
package com.sysioinfo.chitchat.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtUtil {

    private final SecretKey key;
    private final long expiration;

    public JwtUtil(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration}") long expiration) {

        byte[] keyBytes = Base64.getDecoder().decode(secret);

        this.key = Keys.hmacShaKeyFor(keyBytes);

        // Configuration is in seconds.
        this.expiration = expiration * 1000L;
    }

    public String generateToken(
            String userName,
            String groupId) {

        Date now = new Date();

        Date expiry = new Date(
                now.getTime() + expiration
        );

        return Jwts.builder()
                .subject(userName)
                .claim("groupId", groupId)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }

    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    public String extractGroupId(String token) {
        return extractClaims(token)
                .get("groupId", String.class);
    }

    public boolean isTokenValid(
            String token,
            UserDetails userDetails) {

        // This will throw ExpiredJwtException
        // if the token has expired.
        Claims claims = extractClaims(token);

        String username = claims.getSubject();

        return username != null
                && username.equals(userDetails.getUsername())
                && claims.getExpiration() != null
                && claims.getExpiration().after(new Date());
    }

    public Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
