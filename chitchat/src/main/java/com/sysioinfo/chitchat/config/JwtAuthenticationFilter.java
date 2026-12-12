
package com.sysioinfo.chitchat.config;

import com.sysioinfo.chitchat.service.CustomUserDetailsService;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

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

        String authHeader = request.getHeader("Authorization");

        System.out.println("\n========== JWT FILTER ==========");
        System.out.println("Request URL: " + request.getRequestURI());
        System.out.println("Request Method: " + request.getMethod());
        System.out.println("Authorization Header Present: " + (authHeader != null));

        // No JWT: continue
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            System.out.println("JWT TOKEN NOT FOUND");

            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {

            // Extract username
            String username = jwtService.extractUsername(token);

            System.out.println("JWT USERNAME: " + username);

            if (username != null &&
                    SecurityContextHolder.getContext()
                            .getAuthentication() == null) {

                // Load user from database
                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(username);

                System.out.println("DATABASE USER: " + userDetails.getUsername());

                // Validate token
                boolean valid =
                        jwtService.isTokenValid(token, userDetails);

                System.out.println("JWT VALID: " + valid);

                if (!valid) {

                    sendError(
                            response,
                            "INVALID_TOKEN",
                            "Invalid JWT token"
                    );
                    return;
                }

                // Set authentication
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder.getContext()
                        .setAuthentication(authentication);

                System.out.println("JWT AUTHENTICATION SUCCESS");
            }

        } catch (ExpiredJwtException exception) {

            System.out.println("JWT EXPIRED: " + exception.getMessage());

            SecurityContextHolder.clearContext();

            sendError(
                    response,
                    "TOKEN_EXPIRED",
                    "Your JWT token has expired. Please login again."
            );
            return;

        } catch (JwtException exception) {

            System.out.println("JWT INVALID: " + exception.getMessage());

            SecurityContextHolder.clearContext();

            sendError(
                    response,
                    "INVALID_TOKEN",
                    "Invalid JWT token"
            );
            return;

        } catch (Exception exception) {

            System.out.println("AUTHENTICATION ERROR:");
            exception.printStackTrace();

            SecurityContextHolder.clearContext();

            sendError(
                    response,
                    "AUTHENTICATION_FAILED",
                    "Authentication failed"
            );
            return;
        }

        System.out.println("========== JWT FILTER END ==========\n");

        filterChain.doFilter(request, response);
    }

    private void sendError(
            HttpServletResponse response,
            String error,
            String message) throws IOException {

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                "{\"error\":\"" + error +
                        "\",\"message\":\"" + message + "\"}"
        );
    }
}
