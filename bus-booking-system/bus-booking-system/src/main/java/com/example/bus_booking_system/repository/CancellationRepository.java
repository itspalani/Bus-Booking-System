
package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Cancellation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CancellationRepository extends JpaRepository<Cancellation, Long> {

    List<Cancellation> findByUser_UserIdOrderByCancellationIdDesc(Long userId);

    boolean existsByBooking_BookingId(Long bookingId);

    Optional<Cancellation> findByBooking_BookingId(Long bookingId);
}
