
package com.sysioinfo.chitchat.config;


import com.sysioinfo.chitchat.service.CustomUserDetailsService;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger LOGGER =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtUtil jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtUtil jwtService,
            CustomUserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        try {

            String token = extractToken(request);

            if (token == null) {
                filterChain.doFilter(request, response);
                return;
            }

            if (SecurityContextHolder.getContext()
                    .getAuthentication() != null) {

                filterChain.doFilter(request, response);
                return;
            }

            String username = jwtService.extractUsername(token);

            UserDetails userDetails =
                    userDetailsService.loadUserByUsername(token);

            if (!jwtService.isTokenValid(token, userDetails)) {
                sendUnauthorized(
                        response,
                        "INVALID_TOKEN",
                        "Invalid JWT token"
                );
                return;
            }

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities());

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request));

            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            LOGGER.debug(
                    "Authenticated user: {}",
                    username
            );

            filterChain.doFilter(request, response);

        } catch (ExpiredJwtException ex) {

            SecurityContextHolder.clearContext();

            sendUnauthorized(
                    response,
                    "TOKEN_EXPIRED",
                    "JWT token expired"
            );

        } catch (JwtException ex) {

            SecurityContextHolder.clearContext();

            sendUnauthorized(
                    response,
                    "INVALID_TOKEN",
                    "Invalid JWT token"
            );

        } catch (Exception ex) {

            LOGGER.error(
                    "Authentication failed",
                    ex
            );

            SecurityContextHolder.clearContext();

            sendUnauthorized(
                    response,
                    "AUTHENTICATION_FAILED",
                    "Authentication failed"
            );
        }
    }

    private String extractToken(
            HttpServletRequest request) {

        String authHeader =
                request.getHeader("Authorization");

        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {
            return null;
        }

        return authHeader.substring(7);
    }

    private void sendUnauthorized(
            HttpServletResponse response,
            String error,
            String message) throws IOException {

        response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED);

        response.setContentType(
                "application/json");

        response.getWriter().write(
                """
                {
                    "error":"%s",
                    "message":"%s"
                }
                """.formatted(error, message)
        );
    }
}