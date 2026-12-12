//package com.sysioinfo.chitchat.service;
//
//
//import com.sysioinfo.chitchat.config.JwtUtil;
//import com.sysioinfo.chitchat.repositories.UserRepository;
//import org.springframework.security.authentication.AuthenticationManager;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.stereotype.Service;
//
//@Service
//public class AuthService {
//
//    private final UserRepository userRepository;
//    private final PasswordEncoder passwordEncoder;
//    private final AuthenticationManager authenticationManager;
//    private final JwtUtil jwtService;
//
//    public AuthService(
//            UserRepository userRepository,
//            PasswordEncoder passwordEncoder,
//            AuthenticationManager authenticationManager,
//            JwtUtil jwtService) {
//
//        this.userRepository = userRepository;
//        this.passwordEncoder = passwordEncoder;
//        this.authenticationManager = authenticationManager;
//        this.jwtService = jwtService;
//    }
//
////    public AuthResponse register(RegisterRequest request) {
////
////        if (userRepository.existsByEmail(
////                request.email())) {
////            throw new IllegalArgumentException(
////                    "Email already registered");
////        }
////
////        if (userRepository.existsByUsername(
////                request.username())) {
////            throw new IllegalArgumentException(
////                    "Username already taken");
////        }
////
////        AppUser user = new AppUser();
////
////        user.setUsername(request.username());
////        user.setEmail(request.email());
////        user.setPassword(
////                passwordEncoder.encode(
////                        request.password()));
////
////        // Never accept a role from the client.
////        user.setRole("USER");
////
////        userRepository.save(user);
////
////        authenticationManager.authenticate(
////                new UsernamePasswordAuthenticationToken(
////                        request.email(),
////                        request.password()
////                )
////        );
////
////        var userDetails = org.springframework.security.core.userdetails.User
////                .withUsername(user.getEmail())
////                .password(user.getPassword())
////                .roles(user.getRole())
////                .build();
////
////        String token =
////                jwtService.generateToken(userDetails);
////
////        return new AuthResponse(
////                token,
////                user.getUsername(),
////                user.getEmail());
////    }
//
//    public AuthResponse login(AuthRequest request) {
//
//        authenticationManager.authenticate(
//                new UsernamePasswordAuthenticationToken(
//                        request.email(),
//                        request.password()
//                )
//        );
//
//        AppUser user = userRepository
//                .findByEmail(request.email())
//                .orElseThrow();
//
//        var userDetails = org.springframework.security.core.userdetails.User
//                .withUsername(user.getEmail())
//                .password(user.getPassword())
//                .roles(user.getRole())
//                .build();
//
//        String token =
//                jwtService.generateToken(userDetails);
//
//        return new AuthResponse(
//                token,
//                user.getUsername(),
//                user.getEmail());
//    }
//}
