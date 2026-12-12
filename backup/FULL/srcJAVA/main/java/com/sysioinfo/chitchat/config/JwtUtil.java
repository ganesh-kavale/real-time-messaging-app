package com.sysioinfo.chitchat.config;

import com.sysioinfo.chitchat.entities.TeamMember;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;
import io.jsonwebtoken.Jwts;

@Service
    public class JwtUtil {

        private final SecretKey key;
        private final long expiration;

        public JwtUtil(
                @Value("${jwt.secret}") String secret,
                @Value("${jwt.expiration}") long expiration) {

            byte[] keyBytes = Base64.getDecoder()
                    .decode(secret);

            this.key = Keys.hmacShaKeyFor(keyBytes);
            this.expiration = expiration;
        }

//        public String generateToken(TeamMember teamMember) {
//
//            Date now = new Date();
//            Date expiry = new Date(
//                    now.getTime() + expiration);
//
//            return Jwts.builder()
////                    .subject(teamMember.getUserName())
//                    .subject("testprofai@yopmail.com")
//                    .issuedAt(now)
//                    .expiration(expiry)
//                    .signWith(key)
//                    .compact();
//        }

public String generateToken(String userName, String groupId) {

    Date now = new Date();

    return Jwts.builder()
            .subject(userName)
            .claim("groupId", groupId)
            .issuedAt(now)
            .expiration(new Date(
                    now.getTime() + expiration
            ))
            .signWith(this.key)
            .compact();
}

        public String extractUsername(String token) {
            return extractClaims(token).getSubject();
        }

        public boolean isTokenValid(
                String token,
                UserDetails userDetails) {

            String username = extractUsername(token);

            return username.equals(
                    userDetails.getUsername())
                    && !extractClaims(token)
                    .getExpiration()
                    .before(new Date());
        }

        private Claims extractClaims(String token) {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        }
 }
