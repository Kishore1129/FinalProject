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
}
