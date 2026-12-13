package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Booking;
import com.example.bus_booking_system.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser_UserId(Long userId);

    boolean existsByBusSchedule_ScheduleIdAndSeatNumberAndBookingStatusNot(
            Long scheduleId,
            String seatNumber,
            BookingStatus bookingStatus
    );
}