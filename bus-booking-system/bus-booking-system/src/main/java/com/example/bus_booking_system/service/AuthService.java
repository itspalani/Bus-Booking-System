
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.RegisterRequest;
import com.example.bus_booking_system.dto.LoginRequest;
import com.example.bus_booking_system.dto.AdminRequest;
import com.example.bus_booking_system.dto.AuthResponse;

import com.example.bus_booking_system.model.User;
import com.example.bus_booking_system.model.Role;

import com.example.bus_booking_system.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // User Registration
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        // Normal registration always creates USER
        user.setRole(Role.USER);

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser);

        return new AuthResponse(
                token,
                "Registration successful",
                savedUser.getUserId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().name()
        );
    }

    // User Login
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"
                ));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                "Login successful",
                user.getUserId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
    
    

public AuthResponse createAdmin(
        AdminRequest request) {

    // Check whether admin already exists
    if (userRepository.existsByRole(Role.ADMIN)) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Admin account already exists"
        );
    }

    // Check duplicate email
    if (userRepository.existsByEmail(request.getEmail())) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email already registered"
        );
    }

    User admin = new User();

    admin.setFullName(request.getFullName());
    admin.setEmail(request.getEmail());

    admin.setPassword(
            passwordEncoder.encode(request.getPassword())
    );

    admin.setRole(Role.ADMIN);

    User savedAdmin = userRepository.save(admin);

    String token = jwtService.generateToken(savedAdmin);

    return new AuthResponse(
            token,
            "Admin created successfully",
            savedAdmin.getUserId(),
            savedAdmin.getFullName(),
            savedAdmin.getEmail(),
            savedAdmin.getRole().name()
    );
}

}
