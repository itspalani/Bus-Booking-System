package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.BookingRequest;
import com.example.bus_booking_system.model.*;
import com.example.bus_booking_system.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final BusScheduleRepository scheduleRepository;
    private final SeatRepository seatRepository;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            BusScheduleRepository scheduleRepository,
            SeatRepository seatRepository) {

        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.scheduleRepository = scheduleRepository;
        this.seatRepository = seatRepository;
    }

    public Booking createBooking(Long userId, BookingRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        BusSchedule schedule = scheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        if (schedule.getStatus() == null ||
                !schedule.getStatus().equalsIgnoreCase("AVAILABLE")) {
            throw new RuntimeException("Schedule is not available");
        }

        boolean seatExists = seatRepository.findAllByBus_BusId(
                schedule.getBus().getBusId()
        ).stream().anyMatch(seat ->
                seat.getSeatNumber().equalsIgnoreCase(request.getSeatNumber())
                        && seat.getSeatStatus() == SeatStatus.ACTIVE
        );

        if (!seatExists) {
            throw new RuntimeException("Seat not found or inactive");
        }

        boolean alreadyBooked =
                bookingRepository
                        .existsByBusSchedule_ScheduleIdAndSeatNumberAndBookingStatusNot(
                                request.getScheduleId(),
                                request.getSeatNumber(),
                                BookingStatus.CANCELLED
                        );

        if (alreadyBooked) {
            throw new RuntimeException("Seat already booked");
        }

        Booking booking = new Booking();

        booking.setBookingNumber("BUS-" +
                UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        booking.setUser(user);
        booking.setBusSchedule(schedule);
        booking.setSeatNumber(request.getSeatNumber());
        booking.setTotalAmount(java.math.BigDecimal.valueOf(schedule.getTicketPrice()));
        booking.setBookingStatus(BookingStatus.PENDING);

        return bookingRepository.save(booking);
    }

    public List<Booking> getMyBookings(Long userId) {
        return bookingRepository.findByUser_UserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    public Booking cancelBooking(Long bookingId, Long userId) {

        Booking booking = getBookingById(bookingId);

        if (!booking.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("You cannot cancel this booking");
        }

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking already cancelled");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);

        return bookingRepository.save(booking);
    }
    
    public Long getUserIdByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getUserId();
    }
}