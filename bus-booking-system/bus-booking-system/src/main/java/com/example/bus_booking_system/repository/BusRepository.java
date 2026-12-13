
package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.Bus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BusRepository extends JpaRepository<Bus, Long> {

    boolean existsByBusNumber(String busNumber);

    List<Bus> findAllByOrderByBusIdDesc();

}
