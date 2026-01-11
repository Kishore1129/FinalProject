import React, { useState, useEffect } from "react";
import { receiverAPI } from "../../services/api";
import EmptyState from "../common/EmptyState";
import MapView from "../common/MapView";
import "../../styles/glass.css";

export default function AvailableDonations({ onAccept }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acceptingId, setAcceptingId] = useState(null);

  const loadDonations = async () => {
    try {
      setLoading(true);
      setError(null); // Clear previous errors
      const data = await receiverAPI.getAvailableDonations();
      setDonations(data || []);
      setError(null);
    } catch (err) {
      // Only set error if it's a network/API error, not a map tile error
      const errorMessage = err.message || "Failed to load donations";
      // Don't clear donations if we have cached data and it's a network error
      if (donations.length === 0) {
        setError(errorMessage);
        setDonations([]);
      } else {
        // Keep existing donations and show a warning instead
        console.warn("Failed to refresh donations:", errorMessage);
        setError(`Warning: ${errorMessage}. Showing cached data.`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
    const interval = setInterval(loadDonations, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency - only run once on mount, interval handles refreshes

  const handleAccept = async (donationId) => {
    try {
      setAcceptingId(donationId);
      
      // Receiver location should already be stored from login
      // Backend will use stored location for validation
      await receiverAPI.acceptDonation(donationId);
      // Small delay to ensure backend has saved the location
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Reload donations - use a more robust approach
      try {
        await loadDonations();
      } catch (reloadError) {
        // If reload fails, still show success but log the error
        console.warn("Failed to reload donations after acceptance:", reloadError);
        // Remove the accepted donation from local state if it's still there
        setDonations(prev => prev.filter(d => d.id !== donationId));
      }
      
      if (onAccept) onAccept();
      alert("Donation accepted successfully!");
    } catch (err) {
      // Show user-friendly error message
      const errorMessage = err.message || "Failed to accept donation";
      alert(errorMessage);
      console.error("Error accepting donation:", err);
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading && donations.length === 0) {
    return (
      <div className="glass p-4">
        <p className="text-center">Loading available donations...</p>
      </div>
    );
  }

  if (error && donations.length === 0) {
    return (
      <div className="glass p-4">
        <p style={{ color: "#e74c3c" }}>{error}</p>
        <button className="glass-button mt-2" onClick={loadDonations}>
          Retry
        </button>
      </div>
    );
  }

  if (donations.length === 0) {
    return (
      <div className="glass p-4">
        <h4 className="mb-3">Available Donations</h4>
        <EmptyState icon="🔍" message="No available donations at the moment" />
      </div>
    );
  }

  return (
    <div className="glass p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Available Donations</h4>
        <button className="glass-button" onClick={loadDonations}>
          Refresh
        </button>
      </div>

      {donations.map((donation) => (
        <div key={donation.id} className="glass-card mb-3">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 style={{ 
                margin: 0, 
                color: "rgba(255,255,255,0.95)", 
                fontWeight: "700",
                textShadow: "0 2px 4px rgba(0,0,0,0.5)"
              }}>
                {donation.foodType}
              </h5>
              {/* Quantity is now embedded in foodType */}
            </div>
          </div>
          
          <div style={{ 
            fontSize: "15px", 
            color: "rgba(255,255,255,0.85)", 
            marginBottom: "10px",
            fontWeight: "500",
            textShadow: "0 1px 2px rgba(0,0,0,0.4)"
          }}>
            <div style={{ marginBottom: "5px" }}>
              <strong>Delivery Mode:</strong> {donation.deliveryMode || "N/A"}
            </div>
            {donation.pickupTimeWindow && (
              <div style={{ marginBottom: "5px" }}>
                <strong>Pickup Time:</strong> {donation.pickupTimeWindow}
              </div>
            )}
            {donation.createdAt && (
              <div style={{ marginTop: "5px" }}>
                <strong>Posted:</strong> {new Date(donation.createdAt).toLocaleString()}
              </div>
            )}
            {donation.distanceInKm != null && (
              <div style={{ 
                marginTop: "8px", 
                fontSize: "16px", 
                fontWeight: "700", 
                color: "#2ecc71",
                padding: "8px 12px",
                background: "rgba(46, 204, 113, 0.2)",
                borderRadius: "6px",
                border: "1px solid rgba(46, 204, 113, 0.4)",
                textShadow: "0 1px 2px rgba(0,0,0,0.5)"
              }}>
                📏 Distance: <strong>{donation.distanceInKm.toFixed(2)} km</strong>
              </div>
            )}
            {donation.deliverySafetyStatus && (
              <div style={{ 
                marginTop: "5px", 
                fontSize: "14px", 
                color: "#2ecc71",
                fontWeight: "600",
                padding: "6px 10px",
                background: "rgba(46, 204, 113, 0.15)",
                borderRadius: "6px",
                textShadow: "0 1px 2px rgba(0,0,0,0.5)"
              }}>
                ✅ Safe for delivery
              </div>
            )}
            {donation.estimatedFreshnessAtArrival != null && (
              <div style={{ 
                marginTop: "5px", 
                fontSize: "14px", 
                color: "rgba(255,255,255,0.95)",
                fontWeight: "600",
                padding: "6px 10px",
                background: "rgba(255,255,255,0.15)",
                borderRadius: "6px",
                textShadow: "0 1px 2px rgba(0,0,0,0.5)"
              }}>
                Freshness at arrival: <strong>{(donation.estimatedFreshnessAtArrival * 100).toFixed(1)}%</strong>
              </div>
            )}
          </div>

          {/* Show donor location BEFORE acceptance */}
          {donation.latitude && donation.longitude ? (
            <div className="mb-3">
              <div style={{ 
                fontSize: "16px", 
                color: "rgba(255,255,255,0.95)", 
                marginBottom: "12px", 
                fontWeight: "700",
                textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                padding: "8px",
                background: "rgba(255,255,255,0.1)",
                borderRadius: "8px"
              }}>
                📍 Donor Location (Preview)
              </div>
              <MapView
                donorLocation={{
                  latitude: donation.latitude,
                  longitude: donation.longitude,
                }}
              />
              <div style={{ 
                fontSize: "14px", 
                color: "rgba(255,255,255,0.85)", 
                marginTop: "10px",
                padding: "10px",
                background: "rgba(52, 152, 219, 0.2)",
                borderRadius: "8px",
                fontWeight: "500",
                textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                border: "1px solid rgba(52, 152, 219, 0.4)"
              }}>
                ℹ️ This is the donor's location. Your location will be shared only after acceptance.
              </div>
            </div>
          ) : (
            <div style={{ 
              fontSize: "15px", 
              color: "rgba(255,255,255,0.9)", 
              marginBottom: "10px", 
              padding: "12px", 
              background: "rgba(243, 156, 18, 0.3)", 
              borderRadius: "10px",
              fontWeight: "600",
              textShadow: "0 1px 2px rgba(0,0,0,0.5)",
              border: "2px solid rgba(243, 156, 18, 0.5)"
            }}>
              ⚠️ Donor location not available
            </div>
          )}

          <button
            className="glass-button mt-3"
            onClick={() => handleAccept(donation.id)}
            disabled={acceptingId === donation.id || !donation.latitude || !donation.longitude}
            style={{
              opacity: (!donation.latitude || !donation.longitude) ? 0.5 : 1,
              cursor: (!donation.latitude || !donation.longitude) ? "not-allowed" : "pointer"
            }}
          >
            {acceptingId === donation.id ? "Accepting..." : "Accept Donation"}
          </button>
          {(!donation.latitude || !donation.longitude) && (
            <div style={{ fontSize: "12px", color: "#e74c3c", marginTop: "5px" }}>
              Cannot accept: Donor location missing
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

