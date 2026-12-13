
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.SeatRequest;
import com.example.bus_booking_system.model.Seat;
import com.example.bus_booking_system.service.SeatService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/seats")
@CrossOrigin(origins = "http://localhost:5173")
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    // Add Seat
    @PostMapping
    public ResponseEntity<Seat> addSeat(
            @Valid @RequestBody SeatRequest request) {

        return new ResponseEntity<>(
                seatService.addSeat(request),
                HttpStatus.CREATED
        );
    }

    // Get All Seats
    @GetMapping
    public ResponseEntity<List<Seat>> getAllSeats() {

        return ResponseEntity.ok(
                seatService.getAllSeats()
        );
    }

    // Get Seats By Bus ID
    @GetMapping("/bus/{busId}")
    public ResponseEntity<List<Seat>> getSeatsByBusId(
            @PathVariable Long busId) {

        return ResponseEntity.ok(
                seatService.getSeatsByBusId(busId)
        );
    }

    // Get Seat By ID
    @GetMapping("/{seatId}")
    public ResponseEntity<Seat> getSeatById(
            @PathVariable Long seatId) {

        return ResponseEntity.ok(
                seatService.getSeatById(seatId)
        );
    }

    // Update Seat
    @PutMapping("/{seatId}")
    public ResponseEntity<Seat> updateSeat(
            @PathVariable Long seatId,
            @Valid @RequestBody SeatRequest request) {

        return ResponseEntity.ok(
                seatService.updateSeat(seatId, request)
        );
    }

    // Delete Seat
    @DeleteMapping("/{seatId}")
    public ResponseEntity<String> deleteSeat(
            @PathVariable Long seatId) {

        seatService.deleteSeat(seatId);

        return ResponseEntity.ok(
                "Seat deleted successfully"
        );
    }
}
