
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.PaymentRequest;
import com.example.bus_booking_system.dto.PaymentVerificationRequest;
import com.example.bus_booking_system.dto.RazorpayOrderResponse;

import com.example.bus_booking_system.model.Payment;
import com.example.bus_booking_system.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Create Razorpay Order
    @PostMapping
    public ResponseEntity<RazorpayOrderResponse> createPayment(
            @Valid @RequestBody PaymentRequest request,
            Authentication authentication) {

        Long userId = paymentService.getUserIdByEmail(
                authentication.getName()
        );

        RazorpayOrderResponse response =
                paymentService.createRazorpayOrder(
                        userId,
                        request
                );

        return ResponseEntity.ok(response);
    }

    // Verify Razorpay Payment
    @PostMapping("/verify")
    public ResponseEntity<Payment> verifyPayment(
            @Valid @RequestBody PaymentVerificationRequest request,
            Authentication authentication) {

        Long userId = paymentService.getUserIdByEmail(
                authentication.getName()
        );

        Payment payment =
                paymentService.verifyRazorpayPayment(
                        userId,
                        request
                );

        return ResponseEntity.ok(payment);
    }

    // Get logged-in user's payments
    @GetMapping("/my-payments")
    public ResponseEntity<List<Payment>> getMyPayments(
            Authentication authentication) {

        Long userId = paymentService.getUserIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                paymentService.getMyPayments(userId)
        );
    }

    // Get payment by ID
    @GetMapping("/{paymentId}")
    public ResponseEntity<Payment> getPaymentById(
            @PathVariable Long paymentId,
            Authentication authentication) {

        Long userId = paymentService.getUserIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                paymentService.getPaymentById(
                        paymentId,
                        userId
                )
        );
    }

    // Admin: Get all payments
    @GetMapping("/admin/all")
    public ResponseEntity<List<Payment>> getAllPayments() {

        return ResponseEntity.ok(
                paymentService.getAllPayments()
        );
    }
}
