
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.CancellationRequest;
import com.example.bus_booking_system.dto.RefundStatusUpdateRequest;

import com.example.bus_booking_system.model.Booking;
import com.example.bus_booking_system.model.BookingStatus;
import com.example.bus_booking_system.model.Cancellation;
import com.example.bus_booking_system.model.PaymentStatus;
import com.example.bus_booking_system.model.RefundStatus;
import com.example.bus_booking_system.model.Ticket;
import com.example.bus_booking_system.model.TicketStatus;
import com.example.bus_booking_system.model.User;

import com.example.bus_booking_system.repository.BookingRepository;
import com.example.bus_booking_system.repository.CancellationRepository;
import com.example.bus_booking_system.repository.PaymentRepository;
import com.example.bus_booking_system.repository.TicketRepository;
import com.example.bus_booking_system.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CancellationService {

    private final CancellationRepository cancellationRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final TicketRepository ticketRepository;

    public CancellationService(
            CancellationRepository cancellationRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            PaymentRepository paymentRepository,
            TicketRepository ticketRepository) {

        this.cancellationRepository = cancellationRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
        this.ticketRepository = ticketRepository;
    }

    // Get user by email
    private User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // User cancel booking
    @Transactional
    public Cancellation cancelBooking(
            CancellationRequest request,
            String email) {

        User user = getUserByEmail(email);

        // Find booking
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Check booking owner
        if (!booking.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException(
                    "You cannot cancel another user's booking"
            );
        }

        // Check already cancelled
        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking is already cancelled");
        }

        // Check duplicate cancellation
        if (cancellationRepository.existsByBooking_BookingId(
                booking.getBookingId())) {

            throw new RuntimeException("Cancellation already exists");
        }

        // Check successful payment
        Optional<com.example.bus_booking_system.model.Payment> paymentOptional =
                paymentRepository.findByBooking_BookingIdAndPaymentStatus(
                        booking.getBookingId(),
                        PaymentStatus.SUCCESS
                );

        // Create cancellation
        Cancellation cancellation = new Cancellation();

        cancellation.setBooking(booking);
        cancellation.setUser(user);
        cancellation.setReason(request.getReason());

        if (paymentOptional.isPresent()) {
            cancellation.setRefundStatus(RefundStatus.PENDING);
        } else {
            cancellation.setRefundStatus(RefundStatus.NOT_APPLICABLE);
        }

        // Update booking status
        booking.setBookingStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Find ticket for this booking
        Optional<Ticket> ticketOptional =
                ticketRepository.findByBooking_BookingId(
                        booking.getBookingId()
                );

        // Update ticket status
        if (ticketOptional.isPresent()) {

            Ticket ticket = ticketOptional.get();

            ticket.setTicketStatus(TicketStatus.CANCELLED);

            ticketRepository.save(ticket);
        }

        // Save cancellation
        return cancellationRepository.save(cancellation);
    }

    // User view own cancellations
    public List<Cancellation> getMyCancellations(String email) {

        User user = getUserByEmail(email);

        return cancellationRepository
                .findByUser_UserIdOrderByCancellationIdDesc(
                        user.getUserId()
                );
    }

    // User view cancellation by ID
    public Cancellation getMyCancellationById(
            Long cancellationId,
            String email) {

        User user = getUserByEmail(email);

        Cancellation cancellation = cancellationRepository
                .findById(cancellationId)
                .orElseThrow(() -> new RuntimeException(
                        "Cancellation not found"
                ));

        if (!cancellation.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException(
                    "You cannot view another user's cancellation"
            );
        }

        return cancellation;
    }

    // Admin view all cancellations
    public List<Cancellation> getAllCancellations() {

        return cancellationRepository.findAll();
    }

    // Admin update refund status
    public Cancellation updateRefundStatus(
            Long cancellationId,
            RefundStatusUpdateRequest request) {

        Cancellation cancellation = cancellationRepository
                .findById(cancellationId)
                .orElseThrow(() -> new RuntimeException(
                        "Cancellation not found"
                ));

        if (cancellation.getRefundStatus() == RefundStatus.NOT_APPLICABLE) {
            throw new RuntimeException(
                    "This cancellation does not have a refund"
            );
        }

        if (request.getRefundStatus() == RefundStatus.NOT_APPLICABLE) {
            throw new RuntimeException("Invalid refund status");
        }

        cancellation.setRefundStatus(request.getRefundStatus());

        return cancellationRepository.save(cancellation);
    }
}
