
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.BusScheduleRequest;
import com.example.bus_booking_system.model.Bus;
import com.example.bus_booking_system.model.BusRoute;
import com.example.bus_booking_system.model.BusSchedule;
import com.example.bus_booking_system.repository.BusRepository;
import com.example.bus_booking_system.repository.BusRouteRepository;
import com.example.bus_booking_system.repository.BusScheduleRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BusScheduleService {

    private final BusScheduleRepository scheduleRepository;
    private final BusRepository busRepository;
    private final BusRouteRepository routeRepository;

    public BusScheduleService(
            BusScheduleRepository scheduleRepository,
            BusRepository busRepository,
            BusRouteRepository routeRepository) {

        this.scheduleRepository = scheduleRepository;
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
    }

    // Add Schedule
    public BusSchedule addSchedule(BusScheduleRequest request) {

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new RuntimeException("Bus not found"));

        BusRoute route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() ->
                        new RuntimeException("Route not found"));

        BusSchedule schedule = new BusSchedule();

        schedule.setBus(bus);
        schedule.setRoute(route);
        schedule.setJourneyDate(request.getJourneyDate());
        schedule.setDepartureTime(request.getDepartureTime());
        schedule.setArrivalTime(request.getArrivalTime());
        schedule.setTicketPrice(request.getTicketPrice());

        return scheduleRepository.save(schedule);
    }

    // Get All Schedules
    public List<BusSchedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

    // Get Schedule By ID
    public BusSchedule getScheduleById(Long scheduleId) {

        return scheduleRepository.findById(scheduleId)
                .orElseThrow(() ->
                        new RuntimeException("Schedule not found"));
    }

    // Update Schedule
    public BusSchedule updateSchedule(
            Long scheduleId,
            BusScheduleRequest request) {

        BusSchedule schedule = getScheduleById(scheduleId);

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new RuntimeException("Bus not found"));

        BusRoute route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() ->
                        new RuntimeException("Route not found"));

        schedule.setBus(bus);
        schedule.setRoute(route);
        schedule.setJourneyDate(request.getJourneyDate());
        schedule.setDepartureTime(request.getDepartureTime());
        schedule.setArrivalTime(request.getArrivalTime());
        schedule.setTicketPrice(request.getTicketPrice());

        return scheduleRepository.save(schedule);
    }

    // Delete Schedule
    public void deleteSchedule(Long scheduleId) {

        BusSchedule schedule = getScheduleById(scheduleId);

        scheduleRepository.delete(schedule);
    }
}
