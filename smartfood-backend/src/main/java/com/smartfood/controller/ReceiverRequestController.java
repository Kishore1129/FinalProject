package com.smartfood.controller;

import com.smartfood.model.ReceiverRequest;
import com.smartfood.service.ReceiverRequestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/receiver/requests")
@CrossOrigin(origins = "http://localhost:3000")
public class ReceiverRequestController {

    private final ReceiverRequestService service;

    public ReceiverRequestController(ReceiverRequestService service) {
        this.service = service;
    }

    @PostMapping
    public ReceiverRequest create(
            @RequestBody ReceiverRequest request,
            @RequestParam Long receiverId
    ) {
        return service.createRequest(request, receiverId);
    }

    @GetMapping
    public List<ReceiverRequest> myRequests(@RequestParam Long receiverId) {
        return service.getMyRequests(receiverId);
    }

    // Get all public requests (for donors)
    @GetMapping("/public")
    public List<ReceiverRequest> getAllRequests() {
        return service.getAllRequests();
    }

    // Update request status (for marking as fulfilled)
    @PutMapping("/{requestId}/status")
    public ReceiverRequest updateStatus(
            @PathVariable Long requestId,
            @RequestParam String status
    ) {
        return service.updateRequestStatus(requestId, status);
    }
    
    // Update request with donor details (for fulfillment)
    @PutMapping("/{requestId}/fulfill")
    public ReceiverRequest fulfillRequest(
            @PathVariable Long requestId,
            @RequestParam String donorName,
            @RequestParam String donorPhone,
            @RequestParam String status
    ) {
        return service.updateRequestWithDonorDetails(requestId, donorName, donorPhone, status);
    }
}
