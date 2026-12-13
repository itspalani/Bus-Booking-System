package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    boolean existsByBooking_BookingId(Long bookingId);

    List<Ticket> findByUser_UserIdOrderByTicketIdDesc(Long userId);

    Optional<Ticket> findByBooking_BookingId(Long bookingId);
}