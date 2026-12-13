package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.BookingRequest;
import com.example.bus_booking_system.model.Booking;
import com.example.bus_booking_system.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<Booking> createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                bookingService.createBooking(userId, request)
        );
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<Booking>> getMyBookings(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                bookingService.getMyBookings(userId)
        );
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<Booking> getBookingById(
            @PathVariable Long bookingId) {

        return ResponseEntity.ok(
                bookingService.getBookingById(bookingId)
        );
    }

    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<Booking> cancelBooking(
            @PathVariable Long bookingId,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                bookingService.cancelBooking(bookingId, userId)
        );
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    private Long getUserId(Authentication authentication) {
        // Current JWT authentication stores the user's email as principal.
        // Load user ID from email through the service/repository.
        return bookingService.getUserIdByEmail(authentication.getName());
    }
}