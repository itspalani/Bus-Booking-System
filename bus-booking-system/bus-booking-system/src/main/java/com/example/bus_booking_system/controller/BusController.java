
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.BusRequest;
import com.example.bus_booking_system.model.Bus;
import com.example.bus_booking_system.service.BusService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/buses")
@CrossOrigin(origins = "http://localhost:5173")
public class BusController {

    private final BusService busService;

    public BusController(BusService busService) {
        this.busService = busService;
    }

    // Add Bus
    @PostMapping
    public ResponseEntity<Bus> addBus(
            @Valid @RequestBody BusRequest request) {

        Bus bus = busService.addBus(request);

        return new ResponseEntity<>(
                bus,
                HttpStatus.CREATED
        );
    }

    // View All Buses
    @GetMapping
    public ResponseEntity<List<Bus>> getAllBuses() {

        return ResponseEntity.ok(
                busService.getAllBuses()
        );
    }

    // View Bus By ID
    @GetMapping("/{busId}")
    public ResponseEntity<Bus> getBusById(
            @PathVariable Long busId) {

        return ResponseEntity.ok(
                busService.getBusById(busId)
        );
    }

    // Update Bus
    @PutMapping("/{busId}")
    public ResponseEntity<Bus> updateBus(
            @PathVariable Long busId,
            @Valid @RequestBody BusRequest request) {

        return ResponseEntity.ok(
                busService.updateBus(busId, request)
        );
    }

    // Delete Bus
    @DeleteMapping("/{busId}")
    public ResponseEntity<String> deleteBus(
            @PathVariable Long busId) {

        busService.deleteBus(busId);

        return ResponseEntity.ok(
                "Bus deleted successfully"
        );
    }
}
