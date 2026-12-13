
package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.BusSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusScheduleRepository
        extends JpaRepository<BusSchedule, Long> {

}
