
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.SeatRequest;
import com.example.bus_booking_system.model.Bus;
import com.example.bus_booking_system.model.Seat;
import com.example.bus_booking_system.repository.BusRepository;
import com.example.bus_booking_system.repository.SeatRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final BusRepository busRepository;

    public SeatService(
            SeatRepository seatRepository,
            BusRepository busRepository) {

        this.seatRepository = seatRepository;
        this.busRepository = busRepository;
    }

    // Add Seat
    public Seat addSeat(SeatRequest request) {

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new RuntimeException("Bus not found"));

        if (seatRepository.existsByBus_BusIdAndSeatNumber(
                request.getBusId(), request.getSeatNumber())) {

            throw new RuntimeException("Seat number already exists for this bus");
        }

        Seat seat = new Seat();

        seat.setBus(bus);
        seat.setSeatNumber(request.getSeatNumber());
        seat.setSeatType(request.getSeatType());
        seat.setSeatStatus(request.getSeatStatus());

        return seatRepository.save(seat);
    }

    // Get All Seats
    public List<Seat> getAllSeats() {
        return seatRepository.findAll();
    }

    // Get Seats By Bus ID
    public List<Seat> getSeatsByBusId(Long busId) {

        if (!busRepository.existsById(busId)) {
            throw new RuntimeException("Bus not found");
        }

        return seatRepository.findAllByBus_BusId(busId);
    }

    // Get Seat By ID
    public Seat getSeatById(Long seatId) {

        return seatRepository.findById(seatId)
                .orElseThrow(() ->
                        new RuntimeException("Seat not found"));
    }

    // Update Seat
    public Seat updateSeat(Long seatId, SeatRequest request) {

        Seat seat = getSeatById(seatId);

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new RuntimeException("Bus not found"));

        boolean duplicate = seatRepository
                .existsByBus_BusIdAndSeatNumber(
                        request.getBusId(), request.getSeatNumber());

        boolean sameSeat = seat.getBus().getBusId()
                .equals(request.getBusId())
                && seat.getSeatNumber().equalsIgnoreCase(
                        request.getSeatNumber());

        if (duplicate && !sameSeat) {
            throw new RuntimeException(
                    "Seat number already exists for this bus");
        }

        seat.setBus(bus);
        seat.setSeatNumber(request.getSeatNumber());
        seat.setSeatType(request.getSeatType());
        seat.setSeatStatus(request.getSeatStatus());

        return seatRepository.save(seat);
    }

    // Delete Seat
    public void deleteSeat(Long seatId) {

        Seat seat = getSeatById(seatId);

        seatRepository.delete(seat);
    }
}
