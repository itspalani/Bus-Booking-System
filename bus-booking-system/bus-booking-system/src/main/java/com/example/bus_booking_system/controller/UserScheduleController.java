
package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.model.BusSchedule;
import com.example.bus_booking_system.service.BusScheduleService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@CrossOrigin(origins = "http://localhost:5173")
public class UserScheduleController {

    private final BusScheduleService scheduleService;

    public UserScheduleController(
            BusScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    // Get all schedules
    @GetMapping
    public ResponseEntity<List<BusSchedule>> getAllSchedules() {

        List<BusSchedule> schedules =
                scheduleService.getAllSchedules();

        return ResponseEntity.ok(schedules);
    }
}
