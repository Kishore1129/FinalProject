package com.smartfood.controller;

import com.smartfood.model.Donation;
import com.smartfood.model.DonationStatus;
import com.smartfood.model.ReceiverRequest;
import com.smartfood.model.User;
import com.smartfood.repository.DonationRepository;
import com.smartfood.repository.ReceiverRequestRepository;
import com.smartfood.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    private final DonationRepository donationRepository;
    private final ReceiverRequestRepository receiverRequestRepository;
    private final UserRepository userRepository;

    public AdminController(DonationRepository donationRepository,
                           ReceiverRequestRepository receiverRequestRepository,
                           UserRepository userRepository) {
        this.donationRepository = donationRepository;
        this.receiverRequestRepository = receiverRequestRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDateTime todayStart = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime todayEnd = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime yearStart = LocalDate.now().withDayOfYear(1).atStartOfDay();
        
        List<Donation> allDonations = donationRepository.findAll();
        
        // Total counts
        long totalDonations = allDonations.size();
        
        // Today's donations
        long todayDonations = allDonations.stream()
                .filter(d -> d.getCreatedAt() != null && 
                        !d.getCreatedAt().isBefore(todayStart) && 
                        !d.getCreatedAt().isAfter(todayEnd))
                .count();
        
        // Month's donations
        long monthDonations = allDonations.stream()
                .filter(d -> d.getCreatedAt() != null && !d.getCreatedAt().isBefore(monthStart))
                .count();
        
        // Year's donations
        long yearDonations = allDonations.stream()
                .filter(d -> d.getCreatedAt() != null && !d.getCreatedAt().isBefore(yearStart))
                .count();
        
        // Status counts (using enum, not string)
        long pendingCount = allDonations.stream()
                .filter(d -> d.getStatus() == DonationStatus.PENDING)
                .count();
        
        long acceptedCount = allDonations.stream()
                .filter(d -> d.getStatus() == DonationStatus.ACCEPTED)
                .count();
        
        long collectedCount = allDonations.stream()
                .filter(d -> d.getStatus() == DonationStatus.COLLECTED)
                .count();
        
        long totalReceiverRequests = receiverRequestRepository.count();

        stats.put("totalDonations", totalDonations);
        stats.put("todayDonations", todayDonations);
        stats.put("monthDonations", monthDonations);
        stats.put("yearDonations", yearDonations);
        stats.put("pendingCount", pendingCount);
        stats.put("acceptedCount", acceptedCount);
        stats.put("collectedCount", collectedCount);
        stats.put("receiverRequests", totalReceiverRequests);

        return stats;
    }

    @GetMapping("/activity")
    public List<Map<String, Object>> getActivity() {
        List<Donation> donations = donationRepository.findAll();
        
        return donations.stream()
                .sorted((a, b) -> {
                    LocalDateTime timeA = b.getCreatedAt() != null ? b.getCreatedAt() : LocalDateTime.MIN;
                    LocalDateTime timeB = a.getCreatedAt() != null ? a.getCreatedAt() : LocalDateTime.MIN;
                    return timeA.compareTo(timeB);
                })
                .limit(50) // Latest 50 donations
                .map(donation -> {
                    Map<String, Object> activity = new HashMap<>();
                    activity.put("id", donation.getId());
                    activity.put("foodType", donation.getFoodType());
                    activity.put("quantity", donation.getQuantity());
                    activity.put("status", donation.getStatus().toString());
                    activity.put("deliveryMode", donation.getDeliveryMode());
                    activity.put("createdAt", donation.getCreatedAt());
                    activity.put("collectedAt", donation.getCollectedAt());
                    
                    // Add donor details from Donation model (name/phone)
                    activity.put("donorName", donation.getDonorName());
                    activity.put("donorPhone", donation.getDonorPhone());
                    
                    // Add donor details from User model (email, full profile)
                    if (donation.getDonorId() != null) {
                        User donor = userRepository.findById(donation.getDonorId()).orElse(null);
                        if (donor != null) {
                            activity.put("donorEmail", donor.getEmail());
                            activity.put("donorFullName", donor.getName());
                        }
                    }
                    
                    // Add receiver details
                    activity.put("acceptedByReceiverId", donation.getAcceptedByReceiverId());
                    if (donation.getAcceptedByReceiverId() != null) {
                        User receiver = userRepository.findById(donation.getAcceptedByReceiverId()).orElse(null);
                        if (receiver != null) {
                            activity.put("receiverOrganizationName", receiver.getOrganizationName());
                            activity.put("receiverEmail", receiver.getEmail());
                        }
                    }
                    
                    // Add location details
                    if (donation.getLatitude() != null && donation.getLongitude() != null) {
                        activity.put("latitude", donation.getLatitude());
                        activity.put("longitude", donation.getLongitude());
                        activity.put("locationText", String.format("%.4f, %.4f", 
                                donation.getLatitude(), donation.getLongitude()));
                    }
                    
                    return activity;
                })
                .collect(Collectors.toList());
    }
    
    @GetMapping("/requests")
    public List<Map<String, Object>> getReceiverRequests() {
        List<ReceiverRequest> requests = receiverRequestRepository.findAll();
        
        return requests.stream()
                .sorted((a, b) -> {
                    LocalDateTime timeA = b.getCreatedAt() != null ? b.getCreatedAt() : LocalDateTime.MIN;
                    LocalDateTime timeB = a.getCreatedAt() != null ? a.getCreatedAt() : LocalDateTime.MIN;
                    return timeA.compareTo(timeB);
                })
                .map(request -> {
                    Map<String, Object> requestMap = new HashMap<>();
                    requestMap.put("id", request.getId());
                    requestMap.put("foodType", request.getFoodType());
                    requestMap.put("quantity", request.getQuantity());
                    requestMap.put("status", request.getStatus());
                    requestMap.put("createdAt", request.getCreatedAt());
                    
                    // Add receiver organization details
                    if (request.getReceiverId() != null) {
                        User receiver = userRepository.findById(request.getReceiverId()).orElse(null);
                        if (receiver != null) {
                            requestMap.put("receiverOrganizationName", receiver.getOrganizationName());
                            requestMap.put("receiverEmail", receiver.getEmail());
                        }
                    }
                    
                    // Add donor details when request is fulfilled
                    if (request.getDonorName() != null) {
                        requestMap.put("donorName", request.getDonorName());
                    }
                    if (request.getDonorPhone() != null) {
                        requestMap.put("donorPhone", request.getDonorPhone());
                    }
                    
                    return requestMap;
                })
                .collect(Collectors.toList());
    }
}
