package com.smartfood.service;

import com.smartfood.model.Donation;
import com.smartfood.model.DonationStatus;
import com.smartfood.model.User;
import com.smartfood.repository.DonationRepository;
import com.smartfood.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for managing donations with food safety constraints.
 * 
 * This service implements a filter-first matching algorithm that evaluates
 * food safety constraints before returning donations to receivers. The algorithm
 * ensures that donations are only shown to receivers if the food will remain
 * safe for consumption upon arrival.
 * 
 * Key concepts:
 * - Remaining Shelf Life (RSL): The time remaining before food becomes unsafe
 * - Travel Time: Estimated time for food to reach receiver
 * - Safety Buffer: Additional time buffer to account for uncertainties
 * - Filter-First Matching: Safety evaluation occurs before donation visibility
 */
@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final DistanceService distanceService;

    // Food safety parameters
    private static final double MAX_SHELF_LIFE_COOKED_HOURS = 6.0; // t_max for "Cooked Meals"
    private static final double MAX_SHELF_LIFE_VEGETARIAN_HOURS = 12.0; // t_max for "Vegetarian/Dry"
    private static final double AVERAGE_SPEED_KM_PER_HOUR = 25.0; // Average delivery speed
    private static final double SAFETY_BUFFER_HOURS = 0.5; // 30-minute safety buffer
    private static final double FRESHNESS_DECAY_RATE = 0.1; // k in exponential decay model

    public DonationService(
            DonationRepository donationRepository,
            NotificationService notificationService,
            UserRepository userRepository,
            DistanceService distanceService) {
        this.donationRepository = donationRepository;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.distanceService = distanceService;
    }

    // ===================== DONOR =====================

    public Donation createDonation(Donation donation, Long donorId) {
        // Validate that location is provided (MANDATORY)
        if (donation.getLatitude() == null || donation.getLongitude() == null) {
            throw new RuntimeException("Location is required to create a donation");
        }
        
        donation.setDonorId(donorId);
        donation.setStatus(DonationStatus.PENDING);
        donation.setAcceptedByReceiverId(null);
        donation.setCollectedAt(null);
        // createdAt is set in entity constructor
        return donationRepository.save(donation);
    }

    public List<Donation> getDonorDonations(Long donorId) {
        return donationRepository.findByDonorIdOrderByCreatedAtDesc(donorId);
    }

    // ===================== RECEIVER =====================

    /**
     * Gets available donations for a receiver with food safety filtering.
     * 
     * This method implements filter-first matching: it evaluates each donation
     * against food safety constraints before including it in the response. Only
     * donations that can safely reach the receiver are returned.
     * 
     * The safety evaluation considers:
     * 1. Remaining Shelf Life (RSL) based on food type and preparation time
     * 2. Travel time estimation using Haversine distance and average speed
     * 3. Safety buffer to account for traffic and other uncertainties
     * 
     * Filtering is done at the service layer to ensure that receivers never
     * see donations that would expire before arrival, preventing unsafe food
     * distribution and reducing unnecessary API calls.
     * 
     * @param receiverId The ID of the receiver requesting donations
     * @return List of safe donations with calculated distance and safety metadata
     */
    public List<DonationWithMetadata> getAvailableDonationsForReceiver(Long receiverId) {
        // Get receiver location (stored at login)
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));
        
        if (receiver.getLatitude() == null || receiver.getLongitude() == null) {
            throw new RuntimeException("Receiver location not set. Please update location at login.");
        }

        // Get all pending donations
        List<Donation> allPendingDonations = donationRepository.findByStatus(DonationStatus.PENDING);
        
        // Filter donations based on food safety constraints
        List<DonationWithMetadata> safeDonations = new ArrayList<>();
        
        for (Donation donation : allPendingDonations) {
            if (donation.getLatitude() == null || donation.getLongitude() == null) {
                continue; // Skip donations without location
            }

            // Calculate distance using Haversine formula
            double distanceKm = distanceService.calculateDistanceInKm(
                    donation.getLatitude(),
                    donation.getLongitude(),
                    receiver.getLatitude(),
                    receiver.getLongitude()
            );

            // Evaluate food safety constraint
            SafetyEvaluationResult safetyResult = evaluateFoodSafety(
                    donation,
                    distanceKm,
                    LocalDateTime.now()
            );

            // Only include donations that pass safety constraint
            if (safetyResult.isSafe()) {
                DonationWithMetadata donationWithMetadata = new DonationWithMetadata();
                donationWithMetadata.setDonation(donation);
                donationWithMetadata.setDistanceInKm(distanceKm);
                donationWithMetadata.setDeliverySafetyStatus(true);
                donationWithMetadata.setEstimatedFreshnessAtArrival(safetyResult.getEstimatedFreshness());
                safeDonations.add(donationWithMetadata);
            }
            // Donations that fail safety constraint are silently filtered out
            // This prevents receivers from seeing unsafe donations
        }

        return safeDonations;
    }

    /**
     * Gets available donations (legacy method for backward compatibility).
     * Note: This method does not filter by safety - use getAvailableDonationsForReceiver instead.
     */
    public List<Donation> getAvailableDonations() {
        return donationRepository.findByStatus(DonationStatus.PENDING);
    }

    public Donation getActiveDonation(Long receiverId) {
        return donationRepository
                .findByStatusAndAcceptedByReceiverId(
                        DonationStatus.ACCEPTED,
                        receiverId
                )
                .orElse(null);
    }

    public List<Donation> getHistory(Long receiverId) {
        return donationRepository
                .findByStatusAndAcceptedByReceiverIdOrderByCollectedAtDesc(
                        DonationStatus.COLLECTED,
                        receiverId
                );
    }

    /**
     * Accepts a donation with food safety validation.
     * 
     * This method re-validates the food safety constraint at acceptance time
     * to ensure that conditions haven't changed since the donation was first
     * shown to the receiver. This double-check prevents race conditions and
     * ensures food safety even if time has passed.
     * 
     * The acceptance is rejected if:
     * - The food would expire before arrival
     * - The receiver location is not set
     * - The donation is no longer available
     * 
     * @param donationId The ID of the donation to accept
     * @param receiverId The ID of the receiver accepting the donation
     * @return The accepted donation
     * @throws RuntimeException if safety constraint fails or donation is unavailable
     */
    public Donation acceptDonation(Long donationId, Long receiverId) {
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        if (donation.getStatus() != DonationStatus.PENDING) {
            throw new RuntimeException("Donation already accepted or no longer available");
        }

        // Get receiver location (stored at login)
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        if (receiver.getLatitude() == null || receiver.getLongitude() == null) {
            throw new RuntimeException("Receiver location not set. Please update location at login.");
        }

        // Calculate distance
        double distanceKm = distanceService.calculateDistanceInKm(
                donation.getLatitude(),
                donation.getLongitude(),
                receiver.getLatitude(),
                receiver.getLongitude()
        );

        // Re-validate food safety constraint at acceptance time
        SafetyEvaluationResult safetyResult = evaluateFoodSafety(
                donation,
                distanceKm,
                LocalDateTime.now()
        );

        if (!safetyResult.isSafe()) {
            throw new RuntimeException(
                    "Cannot accept donation: Food would expire before arrival. " +
                    "Remaining shelf life: " + String.format("%.2f", safetyResult.getRemainingShelfLifeHours()) + " hours, " +
                    "Required travel time: " + String.format("%.2f", safetyResult.getTravelTimeHours()) + " hours"
            );
        }

        donation.setStatus(DonationStatus.ACCEPTED);
        donation.setAcceptedByReceiverId(receiverId);
        Donation saved = donationRepository.save(donation);

        // Notify donor that their donation was accepted
        notificationService.createNotification(
                "DONOR",
                donation.getDonorId(),
                "Your donation of " + donation.getFoodType() + " (Qty: " + donation.getQuantity() + ") has been accepted by a receiver."
        );

        return saved;
    }

    public Donation collectDonation(Long donationId, Long receiverId) {
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        if (donation.getStatus() != DonationStatus.ACCEPTED) {
            throw new RuntimeException("Donation is not active");
        }

        if (!receiverId.equals(donation.getAcceptedByReceiverId())) {
            throw new RuntimeException("Unauthorized receiver");
        }

        donation.setStatus(DonationStatus.COLLECTED);
        donation.setCollectedAt(LocalDateTime.now());
        Donation saved = donationRepository.save(donation);

        // Notify donor that donation was collected
        notificationService.createNotification(
                "DONOR",
                donation.getDonorId(),
                "Your donation of " + donation.getFoodType() + " (Qty: " + donation.getQuantity() + ") has been collected successfully."
        );

        // Notify receiver that collection is complete
        notificationService.createNotification(
                "RECEIVER",
                receiverId,
                "You have successfully collected the donation of " + donation.getFoodType() + " (Qty: " + donation.getQuantity() + ")."
        );

        return saved;
    }

    // ===================== FOOD SAFETY ALGORITHM =====================

    /**
     * Evaluates food safety constraint for a donation-receiver pair.
     * 
     * This method implements the core food safety matching algorithm:
     * 
     * 1. Remaining Shelf Life (RSL) Calculation:
     *    RSL = t_max - (t_now - t_prep)
     *    where t_max depends on food type:
     *    - 6 hours for "Cooked Meals"
     *    - 12 hours for "Vegetarian/Dry"
     * 
     * 2. Travel Time Estimation:
     *    t_travel = distance / 25.0 km/h
     *    Note: This is a simplified model that does not account for real-time
     *    traffic conditions. The average speed of 25 km/h is a conservative
     *    estimate suitable for urban delivery scenarios.
     * 
     * 3. Safety Constraint:
     *    (t_travel + 0.5 hours buffer) < RSL
     *    The 0.5-hour buffer accounts for:
     *    - Traffic variations
     *    - Loading/unloading time
     *    - Route uncertainties
     *    - Clock synchronization differences
     * 
     * 4. Freshness Estimation:
     *    Q_t = Q_0 * e^(-k * t_travel)
     *    where Q_0 = 1.0 (initial freshness) and k = 0.1 (decay rate)
     *    This exponential decay model estimates food quality at arrival.
     * 
     * The filter-first approach ensures that only safe donations are shown
     * to receivers, preventing unsafe food distribution and improving system
     * efficiency by reducing unnecessary matching attempts.
     * 
     * @param donation The donation to evaluate
     * @param distanceKm The distance between donor and receiver in kilometers
     * @param currentTime The current timestamp for RSL calculation
     * @return SafetyEvaluationResult containing safety status and metadata
     */
    private SafetyEvaluationResult evaluateFoodSafety(
            Donation donation,
            double distanceKm,
            LocalDateTime currentTime) {
        
        // Determine maximum shelf life based on food type
        double maxShelfLifeHours;
        String foodTypeLower = donation.getFoodType().toLowerCase();
        if (foodTypeLower.contains("cooked") || foodTypeLower.contains("meal")) {
            maxShelfLifeHours = MAX_SHELF_LIFE_COOKED_HOURS;
        } else {
            // Default to vegetarian/dry food shelf life
            maxShelfLifeHours = MAX_SHELF_LIFE_VEGETARIAN_HOURS;
        }

        // Calculate Remaining Shelf Life (RSL)
        double remainingShelfLifeHours;
        if (donation.getPreparedTime() != null) {
            Duration timeSincePrep = Duration.between(donation.getPreparedTime(), currentTime);
            double hoursSincePrep = timeSincePrep.toMinutes() / 60.0;
            remainingShelfLifeHours = maxShelfLifeHours - hoursSincePrep;
        } else {
            // If preparedTime is not set, use createdAt as fallback
            Duration timeSinceCreation = Duration.between(donation.getCreatedAt(), currentTime);
            double hoursSinceCreation = timeSinceCreation.toMinutes() / 60.0;
            remainingShelfLifeHours = maxShelfLifeHours - hoursSinceCreation;
        }

        // Calculate travel time (simplified model without real-time traffic)
        double travelTimeHours = distanceKm / AVERAGE_SPEED_KM_PER_HOUR;

        // Apply safety constraint: (travel_time + buffer) < RSL
        double totalTimeRequired = travelTimeHours + SAFETY_BUFFER_HOURS;
        boolean isSafe = totalTimeRequired < remainingShelfLifeHours && remainingShelfLifeHours > 0;

        // Calculate estimated freshness at arrival using exponential decay
        double estimatedFreshness = Math.exp(-FRESHNESS_DECAY_RATE * travelTimeHours);

        SafetyEvaluationResult result = new SafetyEvaluationResult();
        result.setSafe(isSafe);
        result.setRemainingShelfLifeHours(remainingShelfLifeHours);
        result.setTravelTimeHours(travelTimeHours);
        result.setEstimatedFreshness(estimatedFreshness);

        return result;
    }

    // ===================== INNER CLASSES =====================

    /**
     * Result of food safety evaluation containing safety status and metadata.
     */
    public static class SafetyEvaluationResult {
        private boolean safe;
        private double remainingShelfLifeHours;
        private double travelTimeHours;
        private double estimatedFreshness;

        public boolean isSafe() {
            return safe;
        }

        public void setSafe(boolean safe) {
            this.safe = safe;
        }

        public double getRemainingShelfLifeHours() {
            return remainingShelfLifeHours;
        }

        public void setRemainingShelfLifeHours(double remainingShelfLifeHours) {
            this.remainingShelfLifeHours = remainingShelfLifeHours;
        }

        public double getTravelTimeHours() {
            return travelTimeHours;
        }

        public void setTravelTimeHours(double travelTimeHours) {
            this.travelTimeHours = travelTimeHours;
        }

        public double getEstimatedFreshness() {
            return estimatedFreshness;
        }

        public void setEstimatedFreshness(double estimatedFreshness) {
            this.estimatedFreshness = estimatedFreshness;
        }
    }

    /**
     * Donation with calculated distance and safety metadata for API responses.
     */
    public static class DonationWithMetadata {
        private Donation donation;
        private Double distanceInKm;
        private Boolean deliverySafetyStatus;
        private Double estimatedFreshnessAtArrival;

        public Donation getDonation() {
            return donation;
        }

        public void setDonation(Donation donation) {
            this.donation = donation;
        }

        public Double getDistanceInKm() {
            return distanceInKm;
        }

        public void setDistanceInKm(Double distanceInKm) {
            this.distanceInKm = distanceInKm;
        }

        public Boolean getDeliverySafetyStatus() {
            return deliverySafetyStatus;
        }

        public void setDeliverySafetyStatus(Boolean deliverySafetyStatus) {
            this.deliverySafetyStatus = deliverySafetyStatus;
        }

        public Double getEstimatedFreshnessAtArrival() {
            return estimatedFreshnessAtArrival;
        }

        public void setEstimatedFreshnessAtArrival(Double estimatedFreshnessAtArrival) {
            this.estimatedFreshnessAtArrival = estimatedFreshnessAtArrival;
        }
    }
}
