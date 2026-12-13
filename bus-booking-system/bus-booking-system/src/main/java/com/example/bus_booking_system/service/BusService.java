
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.BusRequest;
import com.example.bus_booking_system.model.Bus;
import com.example.bus_booking_system.model.BusStatus;
import com.example.bus_booking_system.repository.BusRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BusService {

    private final BusRepository busRepository;

    public BusService(BusRepository busRepository) {
        this.busRepository = busRepository;
    }

    // Add Bus
    public Bus addBus(BusRequest request) {

        if (busRepository.existsByBusNumber(request.getBusNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bus number already exists"
            );
        }

        Bus bus = new Bus();

        bus.setBusName(request.getBusName());
        bus.setBusNumber(request.getBusNumber());
        bus.setBusType(request.getBusType());
        bus.setTotalSeats(request.getTotalSeats());
        bus.setAmenities(request.getAmenities());
        bus.setStatus(BusStatus.ACTIVE);

        return busRepository.save(bus);
    }

    // View All Buses
    public List<Bus> getAllBuses() {

        return busRepository.findAllByOrderByBusIdDesc();
    }

    // View Bus By ID
    public Bus getBusById(Long busId) {

        return busRepository.findById(busId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bus not found"
                ));
    }

    // Update Bus
    public Bus updateBus(Long busId, BusRequest request) {

        Bus bus = getBusById(busId);

        if (!bus.getBusNumber().equals(request.getBusNumber())
                && busRepository.existsByBusNumber(request.getBusNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bus number already exists"
            );
        }

        bus.setBusName(request.getBusName());
        bus.setBusNumber(request.getBusNumber());
        bus.setBusType(request.getBusType());
        bus.setTotalSeats(request.getTotalSeats());
        bus.setAmenities(request.getAmenities());

        return busRepository.save(bus);
    }

    // Delete Bus
    public void deleteBus(Long busId) {

        Bus bus = getBusById(busId);

        busRepository.delete(bus);
    }
}
