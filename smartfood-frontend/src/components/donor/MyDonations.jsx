import React, { useState, useEffect } from "react";
import { useUser } from "../../context/UserContext";
import { donorAPI } from "../../services/api";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import MapView from "../common/MapView";
import "../../styles/glass.css";

export default function MyDonations() {
  const { user } = useUser();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDonations = async () => {
    try {
      setLoading(true);
      const data = await donorAPI.getMyDonations(user?.id);
      setDonations(data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load donations");
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
    // Auto-refresh every 10 seconds to see status updates
    const interval = setInterval(loadDonations, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="glass p-4">
        <p className="text-center">Loading donations...</p>
      </div>
    );
  }

  if (error) {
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
        <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>My Donations</h4>
        <EmptyState icon="📦" message="No donations yet. Start by donating food!" />
      </div>
    );
  }

  return (
    <div className="glass p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>My Donations</h4>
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
                color: "#2c3e50", 
                fontWeight: "700",
              }}>
                {donation.foodType}
              </h5>
              {/* Quantity is now embedded in foodType, so no need to display separately */}
            </div>
            <StatusBadge status={donation.status} />
          </div>

          <div style={{ 
            marginBottom: "10px", 
            fontSize: "15px", 
            color: "#2c3e50",
            fontWeight: "600",
          }}>
            <div style={{ marginBottom: "5px" }}>
              <strong>Delivery Mode:</strong> {donation.deliveryMode || "N/A"}
            </div>
            {donation.pickupTimeWindow && (
              <div style={{ marginBottom: "5px" }}>
                <strong>Pickup Time:</strong> {donation.pickupTimeWindow}
              </div>
            )}
            <div style={{ marginBottom: "5px" }}>
              <strong>Created:</strong> {new Date(donation.createdAt).toLocaleString()}
            </div>
            {donation.collectedAt && (
              <div>
                <strong>Collected:</strong> {new Date(donation.collectedAt).toLocaleString()}
              </div>
            )}
          </div>

          {donation.status === "ACCEPTED" &&
            donation.latitude &&
            donation.longitude && (
              <div className="mt-3">
                <div style={{ 
                  fontSize: "16px", 
                  color: "#2c3e50", 
                  marginBottom: "12px", 
                  fontWeight: "700",
                  padding: "8px",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "8px"
                }}>
                  📍 Location Map (Your Location & Receiver)
                </div>
                <MapView
                  donorLocation={{
                    latitude: donation.latitude,
                    longitude: donation.longitude,
                  }}
                  receiverLocation={
                    donation.receiverLatitude && donation.receiverLongitude
                      ? {
                          latitude: donation.receiverLatitude,
                          longitude: donation.receiverLongitude,
                        }
                      : null
                  }
                />
                {/* Distance calculation moved to backend - not shown here for donor view */}
              </div>
            )}
        </div>
      ))}
    </div>
  );
}

