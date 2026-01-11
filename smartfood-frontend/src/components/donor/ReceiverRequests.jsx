import React, { useState, useEffect } from "react";
import { donorAPI, getCurrentLocation } from "../../services/api";
import EmptyState from "../common/EmptyState";
import "../../styles/glass.css";

export default function ReceiverRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fulfillingId, setFulfillingId] = useState(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await donorAPI.getReceiverRequests();
      // Filter out non-pending requests or keep all based on backend response
      setRequests(data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    // Auto-refresh every 30 seconds to catch status updates
    const interval = setInterval(loadRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleFulfillRequest = async (request) => {
    if (!window.confirm(`Create a donation to fulfill this request for ${request.foodType}?`)) {
      return;
    }

    try {
      setFulfillingId(request.id);
      
      // Get current location
      const location = await getCurrentLocation();
      
      // Get current date/time for preparedTime (required field)
      const now = new Date();
      const preparedTime = now.toISOString().slice(0, 16); // Format: YYYY-MM-DDTHH:mm
      
      // Create donation based on request
      const donationData = {
        foodType: request.foodType,
        quantity: request.quantity,
        deliveryMode: "Pickup", // Default, donor can change if needed
        preparedTime: preparedTime,
        latitude: location.latitude,
        longitude: location.longitude,
      };

      await donorAPI.createDonation(donationData);
      
      // Optimistically remove the fulfilled request from UI
      setRequests(prevRequests => prevRequests.filter(r => r.id !== request.id));
      
      alert(`Donation created successfully! The receiver will be notified.`);
      
      // Reload to get updated list from backend
      await loadRequests();
    } catch (err) {
      alert(err.message || "Failed to fulfill request. Please try again.");
      console.error("Error fulfilling request:", err);
      // Reload on error to ensure UI is in sync
      await loadRequests();
    } finally {
      setFulfillingId(null);
    }
  };

  if (loading) {
    return (
      <div className="glass p-4">
        <p className="text-center">Loading requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass p-4">
        <p style={{ color: "#e74c3c" }}>{error}</p>
        <button className="glass-button mt-2" onClick={loadRequests}>
          Retry
        </button>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="glass p-4">
        <h4 className="mb-3">Receiver Requests</h4>
        <EmptyState icon="📋" message="No receiver requests available" />
      </div>
    );
  }

  return (
    <div className="glass p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Receiver Requests</h4>
        <button className="glass-button" onClick={loadRequests}>
          Refresh
        </button>
      </div>

      <p style={{ 
        marginBottom: "20px", 
        color: "rgba(255,255,255,0.9)",
        fontWeight: "500",
        textShadow: "0 1px 2px rgba(0,0,0,0.5)"
      }}>
        These are public food requests from receivers. Consider donating!
      </p>

      {requests.map((request) => (
        <div key={request.id} className="glass-card mb-3">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 style={{ 
                margin: 0, 
                color: "#ffffff",
                fontWeight: "700",
                textShadow: "0 2px 4px rgba(0,0,0,0.7)"
              }}>
                {request.foodType}
              </h5>
              {/* Quantity is now embedded in foodType */}
            </div>
          </div>
          <div style={{ 
            fontSize: "14px", 
            color: "rgba(255,255,255,0.9)",
            fontWeight: "500",
            marginBottom: "12px",
            padding: "8px 12px",
            background: "rgba(255,255,255,0.1)",
            borderRadius: "6px",
            textShadow: "0 1px 2px rgba(0,0,0,0.5)"
          }}>
            <div style={{ marginBottom: "4px" }}>
              <strong>Status:</strong> {request.status || "PENDING"}
            </div>
            {request.createdAt && (
              <div>
                <strong>Requested:</strong> {new Date(request.createdAt).toLocaleString()}
              </div>
            )}
          </div>
          
          {request.status === "PENDING" && (
            <button
              className="glass-button mt-2"
              onClick={() => handleFulfillRequest(request)}
              disabled={fulfillingId === request.id}
              style={{
                width: "100%",
                fontWeight: "600"
              }}
            >
              {fulfillingId === request.id ? "Creating Donation..." : "Fulfill Request"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}





