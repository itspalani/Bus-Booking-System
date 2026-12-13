package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.CancellationRequest;
import com.example.bus_booking_system.dto.RefundStatusUpdateRequest;
import com.example.bus_booking_system.model.Cancellation;
import com.example.bus_booking_system.service.CancellationService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cancellations")
@CrossOrigin(origins = "http://localhost:5173")
public class CancellationController {

    private final CancellationService cancellationService;

    public CancellationController(CancellationService cancellationService) {
        this.cancellationService = cancellationService;
    }

    // User cancellation
    @PostMapping
    public ResponseEntity<Cancellation> cancelBooking(
            @Valid @RequestBody CancellationRequest request,
            Authentication authentication) {

        Cancellation cancellation = cancellationService.cancelBooking(
                request,
                authentication.getName()
        );

        return ResponseEntity.ok(cancellation);
    }

    // User own cancellations
    @GetMapping("/my-cancellations")
    public ResponseEntity<List<Cancellation>> getMyCancellations(
            Authentication authentication) {

        return ResponseEntity.ok(
                cancellationService.getMyCancellations(
                        authentication.getName()
                )
        );
    }

    // User own cancellation by ID
    @GetMapping("/{cancellationId}")
    public ResponseEntity<Cancellation> getMyCancellationById(
            @PathVariable Long cancellationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                cancellationService.getMyCancellationById(
                        cancellationId,
                        authentication.getName()
                )
        );
    }

    // Admin - view all cancellations
    @GetMapping("/admin/all")
    public ResponseEntity<List<Cancellation>> getAllCancellations() {

        return ResponseEntity.ok(
                cancellationService.getAllCancellations()
        );
    }

    // Admin - update refund status
    @PutMapping("/admin/{cancellationId}/refund-status")
    public ResponseEntity<Cancellation> updateRefundStatus(
            @PathVariable Long cancellationId,
            @Valid @RequestBody RefundStatusUpdateRequest request) {

        return ResponseEntity.ok(
                cancellationService.updateRefundStatus(
                        cancellationId,
                        request
                )
        );
    }
}