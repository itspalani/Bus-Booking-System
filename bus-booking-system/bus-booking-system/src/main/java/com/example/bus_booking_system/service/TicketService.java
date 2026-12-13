package com.example.bus_booking_system.service;

import com.example.bus_booking_system.model.*;
import com.example.bus_booking_system.repository.*;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository) {

        this.ticketRepository = ticketRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }

    public Long getUserIdByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getUserId();
    }

    public Ticket generateTicket(Long bookingId, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("You cannot generate another user's ticket");
        }

        if (ticketRepository.existsByBooking_BookingId(bookingId)) {
            throw new RuntimeException("Ticket already generated for this booking");
        }

        Payment payment = paymentRepository
                .findByBooking_BookingIdAndPaymentStatus(
                        bookingId,
                        PaymentStatus.SUCCESS
                )
                .orElseThrow(() -> new RuntimeException(
                        "Successful payment required to generate ticket"
                ));

        Ticket ticket = new Ticket();

        ticket.setTicketNumber(
                "TKT-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase()
        );

        ticket.setBooking(booking);
        ticket.setUser(user);
        ticket.setTicketStatus(TicketStatus.ACTIVE);

        return ticketRepository.save(ticket);
    }

    public List<Ticket> getMyTickets(Long userId) {

        return ticketRepository
                .findByUser_UserIdOrderByTicketIdDesc(userId);
    }

    public Ticket getTicketById(Long ticketId, Long userId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (!ticket.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("You cannot view another user's ticket");
        }

        return ticket;
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }
}