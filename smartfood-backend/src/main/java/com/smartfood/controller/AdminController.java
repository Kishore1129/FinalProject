package com.smartfood.controller;

import com.smartfood.model.Donation;
import com.smartfood.model.DonationStatus;
import com.smartfood.repository.DonationRepository;
import com.smartfood.repository.ReceiverRequestRepository;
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

    public AdminController(DonationRepository donationRepository,
                           ReceiverRequestRepository receiverRequestRepository) {
        this.donationRepository = donationRepository;
        this.receiverRequestRepository = receiverRequestRepository;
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
                    activity.put("donorId", donation.getDonorId());
                    activity.put("acceptedByReceiverId", donation.getAcceptedByReceiverId());
                    activity.put("createdAt", donation.getCreatedAt());
                    activity.put("collectedAt", donation.getCollectedAt());
                    activity.put("deliveryMode", donation.getDeliveryMode());
                    return activity;
                })
                .collect(Collectors.toList());
    }
}
