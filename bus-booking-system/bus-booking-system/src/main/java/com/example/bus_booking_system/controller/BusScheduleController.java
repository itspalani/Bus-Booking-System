
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.dto.BusScheduleRequest;
import com.example.bus_booking_system.model.BusSchedule;
import com.example.bus_booking_system.service.BusScheduleService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/schedules")
@CrossOrigin(origins = "http://localhost:5173")
public class BusScheduleController {

    private final BusScheduleService scheduleService;

    public BusScheduleController(BusScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    // Add Schedule
    @PostMapping
    public ResponseEntity<BusSchedule> addSchedule(
            @Valid @RequestBody BusScheduleRequest request) {

        return new ResponseEntity<>(
                scheduleService.addSchedule(request),
                HttpStatus.CREATED
        );
    }

    // Get All Schedules
    @GetMapping
    public ResponseEntity<List<BusSchedule>> getAllSchedules() {

        return ResponseEntity.ok(
                scheduleService.getAllSchedules()
        );
    }

    // Get Schedule By ID
    @GetMapping("/{scheduleId}")
    public ResponseEntity<BusSchedule> getScheduleById(
            @PathVariable Long scheduleId) {

        return ResponseEntity.ok(
                scheduleService.getScheduleById(scheduleId)
        );
    }

    // Update Schedule
    @PutMapping("/{scheduleId}")
    public ResponseEntity<BusSchedule> updateSchedule(
            @PathVariable Long scheduleId,
            @Valid @RequestBody BusScheduleRequest request) {

        return ResponseEntity.ok(
                scheduleService.updateSchedule(scheduleId, request)
        );
    }

    // Delete Schedule
    @DeleteMapping("/{scheduleId}")
    public ResponseEntity<String> deleteSchedule(
            @PathVariable Long scheduleId) {

        scheduleService.deleteSchedule(scheduleId);

        return ResponseEntity.ok(
                "Bus schedule deleted successfully"
        );
    }
}
