
package com.example.bus_booking_system.service;

import com.example.bus_booking_system.dto.BusRouteRequest;
import com.example.bus_booking_system.model.BusRoute;
import com.example.bus_booking_system.repository.BusRouteRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BusRouteService {

    private final BusRouteRepository busRouteRepository;

    public BusRouteService(BusRouteRepository busRouteRepository) {
        this.busRouteRepository = busRouteRepository;
    }

    // Add Route
    public BusRoute addRoute(BusRouteRequest request) {

        BusRoute route = new BusRoute();

        route.setFromLocation(request.getFromLocation());
        route.setToLocation(request.getToLocation());
        route.setDistanceKm(request.getDistanceKm());
        route.setEstimatedDuration(request.getEstimatedDuration());

        return busRouteRepository.save(route);
    }

    // Get All Routes
    public List<BusRoute> getAllRoutes() {
        return busRouteRepository.findAll();
    }

    // Get Route By ID
    public BusRoute getRouteById(Long routeId) {

        return busRouteRepository.findById(routeId)
                .orElseThrow(() ->
                        new RuntimeException("Bus route not found with ID: " + routeId));
    }

    // Update Route
    public BusRoute updateRoute(Long routeId, BusRouteRequest request) {

        BusRoute route = getRouteById(routeId);

        route.setFromLocation(request.getFromLocation());
        route.setToLocation(request.getToLocation());
        route.setDistanceKm(request.getDistanceKm());
        route.setEstimatedDuration(request.getEstimatedDuration());

        return busRouteRepository.save(route);
    }

    // Delete Route
    public void deleteRoute(Long routeId) {

        BusRoute route = getRouteById(routeId);

        busRouteRepository.delete(route);
    }
}
