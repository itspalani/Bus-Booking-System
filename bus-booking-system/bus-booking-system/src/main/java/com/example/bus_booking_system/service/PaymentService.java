
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.PaymentRequest;
import com.example.bus_booking_system.dto.PaymentVerificationRequest;
import com.example.bus_booking_system.dto.RazorpayOrderResponse;

import com.example.bus_booking_system.model.*;
import com.example.bus_booking_system.repository.*;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            RazorpayClient razorpayClient) {

        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.razorpayClient = razorpayClient;
    }

    public Long getUserIdByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return user.getUserId();
    }

    // Create Razorpay Order
    @Transactional
    public RazorpayOrderResponse createRazorpayOrder(
            Long userId,
            PaymentRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(
                request.getBookingId()
        ).orElseThrow(() ->
                new RuntimeException("Booking not found"));

        if (!booking.getUser().getUserId().equals(userId)) {
            throw new RuntimeException(
                    "You cannot pay for another user's booking");
        }

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException(
                    "Cancelled booking cannot be paid");
        }

        if (paymentRepository.existsByBooking_BookingId(
                request.getBookingId())) {

            throw new RuntimeException(
                    "Payment already created for this booking");
        }

        try {

            BigDecimal bookingAmount = booking.getTotalAmount();

            if (bookingAmount == null ||
                    bookingAmount.compareTo(BigDecimal.ZERO) <= 0) {

                throw new RuntimeException("Invalid booking amount");
            }

            // Convert Rupees into Paise
            int amountInPaise = bookingAmount
                    .movePointRight(2)
                    .intValueExact();

            JSONObject orderRequest = new JSONObject();

            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put(
                    "receipt",
                    "booking_" + booking.getBookingId()
            );

            com.razorpay.Order razorpayOrder =
                    razorpayClient.orders.create(orderRequest);

            String razorpayOrderId =
                    razorpayOrder.get("id");

            Payment payment = new Payment();

            payment.setBooking(booking);
            payment.setUser(user);
            payment.setAmount(bookingAmount);
            payment.setPaymentMethod("RAZORPAY");
            payment.setPaymentStatus(PaymentStatus.PENDING);
            payment.setRazorpayOrderId(razorpayOrderId);

            Payment savedPayment =
                    paymentRepository.save(payment);

            return new RazorpayOrderResponse(
                    savedPayment.getPaymentId(),
                    razorpayOrderId,
                    razorpayKeyId,
                    new BigDecimal(amountInPaise),
                    "INR"
            );

        } catch (RazorpayException e) {

            throw new RuntimeException(
                    "Razorpay order creation failed: " +
                            e.getMessage());
        }
    }

    // Verify Razorpay Payment Signature
    @Transactional
    public Payment verifyRazorpayPayment(
            Long userId,
            PaymentVerificationRequest request) {

        Payment payment = paymentRepository.findById(
                request.getPaymentId()
        ).orElseThrow(() ->
                new RuntimeException("Payment not found"));

        if (!payment.getUser().getUserId().equals(userId)) {
            throw new RuntimeException(
                    "You cannot verify another user's payment");
        }

        if (!request.getRazorpayOrderId().equals(
                payment.getRazorpayOrderId())) {

            throw new RuntimeException(
                    "Razorpay Order ID does not match");
        }

        if (payment.getPaymentStatus() == PaymentStatus.SUCCESS) {

            if (request.getRazorpayPaymentId().equals(
                    payment.getRazorpayPaymentId())) {
                return payment;
            }

            throw new RuntimeException(
                    "Payment already completed");
        }

        if (payment.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException(
                    "Payment is not pending");
        }

        try {

            JSONObject verificationData = new JSONObject();

            verificationData.put(
                    "razorpay_order_id",
                    request.getRazorpayOrderId()
            );

            verificationData.put(
                    "razorpay_payment_id",
                    request.getRazorpayPaymentId()
            );

            verificationData.put(
                    "razorpay_signature",
                    request.getRazorpaySignature()
            );

            boolean verified = Utils.verifyPaymentSignature(
                    verificationData,
                    razorpayKeySecret
            );

            if (!verified) {
                throw new RuntimeException(
                        "Invalid Razorpay payment signature");
            }

            payment.setRazorpayPaymentId(
                    request.getRazorpayPaymentId()
            );

            payment.setPaymentStatus(PaymentStatus.SUCCESS);

            Booking booking = payment.getBooking();

            booking.setBookingStatus(BookingStatus.CONFIRMED);

            bookingRepository.save(booking);

            return paymentRepository.save(payment);

        } catch (RazorpayException e) {

            throw new RuntimeException(
                    "Payment verification failed: " +
                            e.getMessage());
        }
    }

    // Get logged-in user's payments
    public List<Payment> getMyPayments(Long userId) {

        return paymentRepository
                .findByUser_UserIdOrderByPaymentIdDesc(userId);
    }

    // Get payment by ID
    public Payment getPaymentById(
            Long paymentId,
            Long userId) {

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new RuntimeException("Payment not found"));

        if (!payment.getUser().getUserId().equals(userId)) {
            throw new RuntimeException(
                    "You cannot view this payment");
        }

        return payment;
    }

    // Admin: Get all payments
    public List<Payment> getAllPayments() {

        return paymentRepository.findAll();
    }
}
