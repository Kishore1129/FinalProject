package com.smartfood.model;

public enum DonationStatus {

    // Donation created by donor, visible to receivers
    PENDING,

    // Accepted by a receiver, visible in "My Active"
    ACCEPTED,

    // Collected by receiver, moves to History
    COLLECTED
}
