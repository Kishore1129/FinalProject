package com.smartfood.controller;

import com.smartfood.model.Donation;
import com.smartfood.model.User;
import com.smartfood.repository.UserRepository;
import com.smartfood.service.DonationService;
import com.smartfood.service.DistanceService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/receiver/donations")
@CrossOrigin(origins = "http://localhost:3000")
public class ReceiverDonationController {

    private final DonationService donationService;
    private final UserRepository userRepository;
    private final DistanceService distanceService;



    public ReceiverDonationController(
            DonationService donationService, 
            UserRepository userRepository,
            DistanceService distanceService) {
        this.donationService = donationService;
        this.userRepository = userRepository;
        this.distanceService = distanceService;
    }

    // ===================== AVAILABLE DONATIONS =====================

    /**
     * Gets available donations for the receiver with distance and safety metadata.
     * Only donations that pass food safety constraints are returned.
     */
    @GetMapping("/available")
    public List<Map<String, Object>> getAvailableDonations(@RequestParam Long receiverId) {
        List<DonationService.DonationWithMetadata> safeDonations = 
                donationService.getAvailableDonationsForReceiver(receiverId);
        
        return safeDonations.stream().map(donationWithMetadata -> {
            Donation donation = donationWithMetadata.getDonation();
            Map<String, Object> response = new HashMap<>();
            response.put("id", donation.getId());
            response.put("foodType", donation.getFoodType());
            response.put("quantity", donation.getQuantity());
            response.put("status", donation.getStatus());
            response.put("donorId", donation.getDonorId());
            response.put("acceptedByReceiverId", donation.getAcceptedByReceiverId());
            response.put("createdAt", donation.getCreatedAt());
            response.put("collectedAt", donation.getCollectedAt());
            response.put("deliveryMode", donation.getDeliveryMode());
            response.put("latitude", donation.getLatitude());
            response.put("longitude", donation.getLongitude());
            response.put("preparedTime", donation.getPreparedTime());
            
            // Add calculated distance and safety metadata
            response.put("distanceInKm", donationWithMetadata.getDistanceInKm());
            response.put("deliverySafetyStatus", donationWithMetadata.getDeliverySafetyStatus());
            response.put("estimatedFreshnessAtArrival", donationWithMetadata.getEstimatedFreshnessAtArrival());
            
            return response;
        }).collect(Collectors.toList());
    }

    // ===================== ACTIVE DONATION =====================

    @GetMapping("/active")
    public Map<String, Object> getActiveDonation(@RequestParam Long receiverId) {
        Donation donation = donationService.getActiveDonation(receiverId);
        if (donation == null) {
            return null;
        }
        
        // Get receiver location from User entity
        User receiver = userRepository.findById(receiverId).orElse(null);
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", donation.getId());
        response.put("foodType", donation.getFoodType());
        response.put("quantity", donation.getQuantity());
        response.put("status", donation.getStatus());
        response.put("donorId", donation.getDonorId());
        response.put("acceptedByReceiverId", donation.getAcceptedByReceiverId());
        response.put("createdAt", donation.getCreatedAt());
        response.put("collectedAt", donation.getCollectedAt());
        response.put("deliveryMode", donation.getDeliveryMode());
        response.put("pickupTimeWindow", donation.getPickupTimeWindow());
        response.put("latitude", donation.getLatitude());
        response.put("longitude", donation.getLongitude());
        response.put("preparedTime", donation.getPreparedTime());
        
        // Add donor contact details from Donation
        response.put("donorName", donation.getDonorName());
        response.put("donorPhone", donation.getDonorPhone());
        
        // Add receiver location if available
        if (receiver != null && receiver.getLatitude() != null && receiver.getLongitude() != null) {
            response.put("receiverLatitude", receiver.getLatitude());
            response.put("receiverLongitude", receiver.getLongitude());
            
            // Calculate distance for active donation
            if (donation.getLatitude() != null && donation.getLongitude() != null) {
                double distanceKm = distanceService.calculateDistanceInKm(
                        donation.getLatitude(),
                        donation.getLongitude(),
                        receiver.getLatitude(),
                        receiver.getLongitude()
                );
                response.put("distanceInKm", distanceKm);
            }
        }
        
        return response;
    }

    // ===================== HISTORY =====================

    @GetMapping("/history")
    public List<Donation> getHistory(@RequestParam Long receiverId) {
        return donationService.getHistory(receiverId);
    }

    // ===================== ACCEPT DONATION =====================

    /**
     * Accepts a donation. Receiver location is retrieved from stored user data.
     * Food safety constraint is re-validated at acceptance time.
     */
    @PutMapping("/{id}/accept")
    public Donation acceptDonation(@PathVariable Long id, @RequestParam Long receiverId) {
        return donationService.acceptDonation(id, receiverId);
    }

    // ===================== COLLECT DONATION =====================

    @PutMapping("/{id}/collect")
    public Donation collectDonation(@PathVariable Long id, @RequestParam Long receiverId) {
        return donationService.collectDonation(id, receiverId);
    }
}
