package com.smartfood.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donations")
public class Donation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ===================== DONOR =====================
    @Column(nullable = false)
    private Long donorId;

    // ===================== DONATION DETAILS =====================
    @Column(nullable = false)
    private String foodType;

    @Column(nullable = false)
    private int quantity;

    private String deliveryMode;

    // Pickup time window (only for Pickup mode)
    private String pickupTimeWindow;

    // Donor contact information (for receiver communication)
    private String donorName;
    private String donorPhone;

    // ===================== STATUS =====================
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DonationStatus status;

    // ===================== LOCATION =====================
    private Double latitude;
    private Double longitude;

    // ===================== RECEIVER =====================
    private Long acceptedByReceiverId;

    // ===================== TIMESTAMPS =====================
    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime collectedAt;

    // ===================== FOOD SAFETY =====================
    private LocalDateTime preparedTime;

    // ===================== CONSTRUCTOR =====================
    public Donation() {
        this.status = DonationStatus.PENDING;
        this.createdAt = LocalDateTime.now();
    }

    // ===================== GETTERS & SETTERS =====================

    public Long getId() {
        return id;
    }

    public Long getDonorId() {
        return donorId;
    }

    public void setDonorId(Long donorId) {
        this.donorId = donorId;
    }

    public String getFoodType() {
        return foodType;
    }

    public void setFoodType(String foodType) {
        this.foodType = foodType;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public String getDeliveryMode() {
        return deliveryMode;
    }

    public void setDeliveryMode(String deliveryMode) {
        this.deliveryMode = deliveryMode;
    }

    public String getPickupTimeWindow() {
        return pickupTimeWindow;
    }

    public void setPickupTimeWindow(String pickupTimeWindow) {
        this.pickupTimeWindow = pickupTimeWindow;
    }

    public String getDonorName() {
        return donorName;
    }

    public void setDonorName(String donorName) {
        this.donorName = donorName;
    }

    public String getDonorPhone() {
        return donorPhone;
    }

    public void setDonorPhone(String donorPhone) {
        this.donorPhone = donorPhone;
    }

    public DonationStatus getStatus() {
        return status;
    }

    public void setStatus(DonationStatus status) {
        this.status = status;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Long getAcceptedByReceiverId() {
        return acceptedByReceiverId;
    }

    public void setAcceptedByReceiverId(Long acceptedByReceiverId) {
        this.acceptedByReceiverId = acceptedByReceiverId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getCollectedAt() {
        return collectedAt;
    }

    public void setCollectedAt(LocalDateTime collectedAt) {
        this.collectedAt = collectedAt;
    }

    public LocalDateTime getPreparedTime() {
        return preparedTime;
    }

    public void setPreparedTime(LocalDateTime preparedTime) {
        this.preparedTime = preparedTime;
    }
}
