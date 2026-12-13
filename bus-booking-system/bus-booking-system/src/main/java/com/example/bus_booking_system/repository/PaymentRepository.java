package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Payment;
import com.example.bus_booking_system.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByUser_UserIdOrderByPaymentIdDesc(Long userId);

    boolean existsByBooking_BookingId(Long bookingId);

    Optional<Payment> findByBooking_BookingIdAndPaymentStatus(
            Long bookingId,
            PaymentStatus paymentStatus
    );
}