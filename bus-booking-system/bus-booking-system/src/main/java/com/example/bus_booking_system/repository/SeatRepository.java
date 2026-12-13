
package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Seat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    boolean existsByBus_BusIdAndSeatNumber(
            Long busId, String seatNumber);

    List<Seat> findAllByBus_BusId(Long busId);
}
