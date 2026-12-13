
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.RegisterRequest;
import com.example.bus_booking_system.dto.LoginRequest;
import com.example.bus_booking_system.dto.AdminRequest;
import com.example.bus_booking_system.dto.AuthResponse;

import com.example.bus_booking_system.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Registration API
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);

        return new ResponseEntity<>(
                response,
                HttpStatus.CREATED
        );
    }

    // Login API
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }
    

    @PostMapping("/setup")
    public ResponseEntity<AuthResponse> createAdmin(
        @Valid @RequestBody AdminRequest request) {

    AuthResponse response = authService.createAdmin(request);

    return new ResponseEntity<>(
            response,
            HttpStatus.CREATED
    );
}

}
