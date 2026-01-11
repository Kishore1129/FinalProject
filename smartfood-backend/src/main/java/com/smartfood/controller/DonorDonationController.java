package com.smartfood.controller;

import com.smartfood.model.Donation;
import com.smartfood.model.User;
import com.smartfood.repository.UserRepository;
import com.smartfood.service.DonationService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/donor/donations")
@CrossOrigin(origins = "http://localhost:3000")
public class DonorDonationController {

    private final DonationService donationService;
    private final UserRepository userRepository;

    // TEMP donor id until authentication is added
    private static final Long DONOR_ID = 1L;

    public DonorDonationController(DonationService donationService, UserRepository userRepository) {
        this.donationService = donationService;
        this.userRepository = userRepository;
    }

    // ===================== CREATE DONATION =====================

    @PostMapping
    public Donation createDonation(@RequestBody Donation donation) {
        return donationService.createDonation(donation, DONOR_ID);
    }

    // ===================== VIEW MY DONATIONS =====================

    @GetMapping
    public List<Map<String, Object>> getMyDonations() {
        List<Donation> donations = donationService.getDonorDonations(DONOR_ID);
        
        return donations.stream().map(donation -> {
            Map<String, Object> donationMap = new HashMap<>();
            donationMap.put("id", donation.getId());
            donationMap.put("foodType", donation.getFoodType());
            donationMap.put("quantity", donation.getQuantity());
            donationMap.put("status", donation.getStatus());
            donationMap.put("donorId", donation.getDonorId());
            donationMap.put("acceptedByReceiverId", donation.getAcceptedByReceiverId());
            donationMap.put("createdAt", donation.getCreatedAt());
            donationMap.put("collectedAt", donation.getCollectedAt());
            donationMap.put("deliveryMode", donation.getDeliveryMode());
            donationMap.put("latitude", donation.getLatitude());
            donationMap.put("longitude", donation.getLongitude());
            
            // Add receiver location if donation is accepted
            if (donation.getStatus().toString().equals("ACCEPTED") && donation.getAcceptedByReceiverId() != null) {
                User receiver = userRepository.findById(donation.getAcceptedByReceiverId()).orElse(null);
                if (receiver != null && receiver.getLatitude() != null && receiver.getLongitude() != null) {
                    donationMap.put("receiverLatitude", receiver.getLatitude());
                    donationMap.put("receiverLongitude", receiver.getLongitude());
                }
            }
            
            return donationMap;
        }).collect(Collectors.toList());
    }
}
