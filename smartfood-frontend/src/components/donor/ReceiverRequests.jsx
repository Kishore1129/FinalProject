import React, { useState, useEffect } from "react";
import { useUser } from "../../context/UserContext";
import { donorAPI, receiverAPI, getCurrentLocation } from "../../services/api";
import EmptyState from "../common/EmptyState";
import "../../styles/glass.css";

export default function ReceiverRequests() {
  const { user } = useUser();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fulfillingId, setFulfillingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");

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
    // Show modal to collect donor details
    setSelectedRequest(request);
    setShowModal(true);
  };

  const handleConfirmFulfillment = async () => {
    if (!donorName.trim() || !donorPhone.trim()) {
      alert("Please provide both your name and phone number.");
      return;
    }

    try {
      setFulfillingId(selectedRequest.id);
      setShowModal(false);
      
      // Get current location
      const location = await getCurrentLocation();
      
      // Get current date/time for preparedTime (required field)
      const now = new Date();
      const preparedTime = now.toISOString().slice(0, 16); // Format: YYYY-MM-DDTHH:mm
      
      // Create donation based on request with donor details
      const donationData = {
        foodType: selectedRequest.foodType,
        quantity: selectedRequest.quantity,
        deliveryMode: "Pickup", // Default, donor can change if needed
        preparedTime: preparedTime,
        latitude: location.latitude,
        longitude: location.longitude,
        donorName: donorName.trim(),
        donorPhone: donorPhone.trim(),
      };

      await donorAPI.createDonation(donationData, user?.id);
      
      // Update request status to ACCEPTED with donor details
      await receiverAPI.fulfillRequestWithDonor(
        selectedRequest.id, 
        donorName.trim(), 
        donorPhone.trim(), 
        "ACCEPTED"
      );
      
      // Optimistically remove the fulfilled request from UI
      setRequests(prevRequests => prevRequests.filter(r => r.id !== selectedRequest.id));
      
      alert(`Donation created successfully! The receiver can now see your contact details.`);
      
      // Reset form
      setDonorName("");
      setDonorPhone("");
      setSelectedRequest(null);
      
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
        <p className="text-center" style={{ color: "#2c3e50", fontWeight: "600" }}>Loading requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass p-4">
        <p style={{ color: "#e74c3c", fontWeight: "600" }}>{error}</p>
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
    <>
      <div className="glass p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>Receiver Requests</h4>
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
                  color: "#2c3e50",
                  fontWeight: "700"
                }}>
                  {request.foodType}
                </h5>
                {/* Quantity is now embedded in foodType */}
              </div>
            </div>
            <div style={{ 
              fontSize: "14px", 
              color: "#34495e",
              fontWeight: "500",
              marginBottom: "12px",
              padding: "8px 12px",
              background: "rgba(255,255,255,0.1)",
              borderRadius: "6px"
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

      {/* Modal for collecting donor details */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="glass-dark p-4"
            style={{
              maxWidth: "500px",
              width: "100%",
              borderRadius: "16px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h4 style={{ marginBottom: "20px", color: "#fff" }}>
              Provide Your Contact Details
            </h4>
            <p style={{ marginBottom: "20px", color: "rgba(255,255,255,0.85)", fontSize: "14px" }}>
              The receiver needs your contact information to coordinate pickup/delivery.
            </p>

            <div className="mb-3">
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  color: "rgba(255,255,255,0.95)",
                  fontWeight: "600",
                }}
              >
                Your Name *
              </label>
              <input
                type="text"
                className="glass-input w-100"
                placeholder="Enter your full name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  color: "rgba(255,255,255,0.95)",
                  fontWeight: "600",
                }}
              >
                Your Phone Number *
              </label>
              <input
                type="tel"
                className="glass-input w-100"
                placeholder="Enter your phone number"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                required
              />
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                className="glass-button"
                style={{ flex: 1 }}
                onClick={handleConfirmFulfillment}
              >
                Confirm & Fulfill
              </button>
              <button
                className="glass-button-secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  setShowModal(false);
                  setDonorName("");
                  setDonorPhone("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}





