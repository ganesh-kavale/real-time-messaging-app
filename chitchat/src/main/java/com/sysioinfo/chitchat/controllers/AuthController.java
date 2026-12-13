//package com.sysioinfo.chitchat.controllers;
//
//
//import jakarta.validation.Valid;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import javax.naming.AuthenticationException;
//
//@RestController
//@RequestMapping("/api/auth")
//public class AuthController {
//
//    private final AuthService authService;
//
//    public AuthController(AuthService authService) {
//        this.authService = authService;
//    }
//
////    @PostMapping("/register")
////    public ResponseEntity<AuthResponse> register(
////            @Valid @RequestBody RegisterRequest request) {
////
////        return ResponseEntity
////                .status(HttpStatus.CREATED)
////                .body(authService.register(request));
////    }
//
//    @PostMapping("/auth/login")
//    public ResponseEntity<?> login(@RequestBody User authRequest) throws AuthenticationException {
//
//        authenticationManager.authenticate(
//                new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword()));
//
//        System.out.print("coming for authentification?!!!");
////		This method triggers Spring Security's authentication process.
////
////		It sends the token to a chain of AuthenticationProviders
////
////		The default one is usually a DaoAuthenticationProvider, which:
////
////		Loads the user using your UserDetailsService
////
////		Compares the password (with encoder)
////
////		If it matches, returns an authenticated token
////		Sets Authentication Object in the SecurityContextHolder
//
//        String token = jwtUtil.generateToken(authRequest.getUsername());
//        return ResponseEntity.ok(new AuthResponse(token));
//    }
//}
