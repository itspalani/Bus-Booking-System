
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.model.Seat;
import com.example.bus_booking_system.service.SeatService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
@CrossOrigin(origins = "http://localhost:5173")
public class UserSeatController {

    private final SeatService seatService;

    public UserSeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    // Get seats by bus ID
    @GetMapping("/bus/{busId}")
    public ResponseEntity<List<Seat>> getSeatsByBusId(
            @PathVariable Long busId) {

        List<Seat> seats =
                seatService.getSeatsByBusId(busId);

        return ResponseEntity.ok(seats);
    }
}
