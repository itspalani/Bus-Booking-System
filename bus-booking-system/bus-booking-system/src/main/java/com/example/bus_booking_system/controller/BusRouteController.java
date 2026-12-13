
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.BusRouteRequest;
import com.example.bus_booking_system.model.BusRoute;
import com.example.bus_booking_system.service.BusRouteService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/routes")
@CrossOrigin(origins = "http://localhost:5173")
public class BusRouteController {

    private final BusRouteService busRouteService;

    public BusRouteController(BusRouteService busRouteService) {
        this.busRouteService = busRouteService;
    }

    // Add Route
    @PostMapping
    public ResponseEntity<BusRoute> addRoute(
            @Valid @RequestBody BusRouteRequest request) {

        return new ResponseEntity<>(
                busRouteService.addRoute(request),
                HttpStatus.CREATED
        );
    }

    // Get All Routes
    @GetMapping
    public ResponseEntity<List<BusRoute>> getAllRoutes() {

        return ResponseEntity.ok(busRouteService.getAllRoutes());
    }

    // Get Route By ID
    @GetMapping("/{routeId}")
    public ResponseEntity<BusRoute> getRouteById(
            @PathVariable Long routeId) {

        return ResponseEntity.ok(
                busRouteService.getRouteById(routeId)
        );
    }

    // Update Route
    @PutMapping("/{routeId}")
    public ResponseEntity<BusRoute> updateRoute(
            @PathVariable Long routeId,
            @Valid @RequestBody BusRouteRequest request) {

        return ResponseEntity.ok(
                busRouteService.updateRoute(routeId, request)
        );
    }

    // Delete Route
    @DeleteMapping("/{routeId}")
    public ResponseEntity<String> deleteRoute(
            @PathVariable Long routeId) {

        busRouteService.deleteRoute(routeId);

        return ResponseEntity.ok("Bus route deleted successfully");
    }
}
