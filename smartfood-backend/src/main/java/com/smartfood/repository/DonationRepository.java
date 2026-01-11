package com.smartfood.repository;

import com.smartfood.model.Donation;
import com.smartfood.model.DonationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DonationRepository extends JpaRepository<Donation, Long> {

    // ===================== RECEIVER =====================

    // All donations visible to receivers (not yet accepted)
    List<Donation> findByStatus(DonationStatus status);

    // One active donation per receiver
    Optional<Donation> findByStatusAndAcceptedByReceiverId(
            DonationStatus status,
            Long acceptedByReceiverId
    );

    // Receiver history (collected donations)
    List<Donation> findByStatusAndAcceptedByReceiverIdOrderByCollectedAtDesc(
            DonationStatus status,
            Long acceptedByReceiverId
    );

    // ===================== DONOR =====================

    // Donor dashboard: list of donations created by donor
    List<Donation> findByDonorIdOrderByCreatedAtDesc(Long donorId);
}
