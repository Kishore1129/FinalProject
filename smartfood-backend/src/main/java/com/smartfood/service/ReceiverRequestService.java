package com.smartfood.service;

import com.smartfood.model.ReceiverRequest;
import com.smartfood.repository.ReceiverRequestRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReceiverRequestService {

    private final ReceiverRequestRepository repo;

    public ReceiverRequestService(ReceiverRequestRepository repo) {
        this.repo = repo;
    }

    public ReceiverRequest createRequest(ReceiverRequest request, Long receiverId) {
        request.setReceiverId(receiverId);
        request.setStatus("PENDING");
        request.setCreatedAt(LocalDateTime.now());
        return repo.save(request);
    }

    public List<ReceiverRequest> getMyRequests(Long receiverId) {
        return repo.findByReceiverIdOrderByCreatedAtDesc(receiverId);
    }

    // Get all public requests (for donors to see)
    public List<ReceiverRequest> getAllRequests() {
        return repo.findAll();
    }

    // Update request status (mark as ACCEPTED/FULFILLED)
    public ReceiverRequest updateRequestStatus(Long requestId, String status) {
        ReceiverRequest request = repo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        request.setStatus(status);
        return repo.save(request);
    }
    
    // Update request with donor details (called when donor fulfills request)
    public ReceiverRequest updateRequestWithDonorDetails(Long requestId, String donorName, String donorPhone, String status) {
        ReceiverRequest request = repo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        request.setStatus(status);
        request.setDonorName(donorName);
        request.setDonorPhone(donorPhone);
        return repo.save(request);
    }
}
