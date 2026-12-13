package com.example.bus_booking_system.controller;

import com.example.bus_booking_system.model.Ticket;
import com.example.bus_booking_system.service.TicketService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "http://localhost:5173")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping("/generate/{bookingId}")
    public ResponseEntity<Ticket> generateTicket(
            @PathVariable Long bookingId,
            Authentication authentication) {

        Long userId = ticketService.getUserIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                ticketService.generateTicket(bookingId, userId)
        );
    }

    @GetMapping("/my-tickets")
    public ResponseEntity<List<Ticket>> getMyTickets(
            Authentication authentication) {

        Long userId = ticketService.getUserIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                ticketService.getMyTickets(userId)
        );
    }

    @GetMapping("/{ticketId}")
    public ResponseEntity<Ticket> getTicketById(
            @PathVariable Long ticketId,
            Authentication authentication) {

        Long userId = ticketService.getUserIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                ticketService.getTicketById(ticketId, userId)
        );
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<Ticket>> getAllTickets() {

        return ResponseEntity.ok(
                ticketService.getAllTickets()
        );
    }
}