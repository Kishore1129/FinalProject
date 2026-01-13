import React, { useState, useEffect, useCallback } from "react";
import { useUser } from "../context/UserContext";
import { receiverAPI } from "../services/api";
import Sidebar from "../components/common/Sidebar";
import NotificationList from "../components/common/NotificationList";
import AvailableDonations from "../components/receiver/AvailableDonations";
import RequestForm from "../components/receiver/RequestForm";
import MyRequests from "../components/receiver/MyRequests";
import MapView from "../components/common/MapView";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import "../styles/glass.css";
import "../styles/theme.css";

export default function ReceiverDashboard({ onLogout }) {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("available");
  const [activeDonation, setActiveDonation] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collectingId, setCollectingId] = useState(null);

  const loadActive = useCallback(async () => {
    try {
      const data = await receiverAPI.getActiveDonation(user?.id);
      setActiveDonation(data);
    } catch (err) {
      console.error("Error loading active donation:", err);
      setActiveDonation(null);
    }
  }, [user?.id]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await receiverAPI.getHistory(user?.id);
      setHistory(data || []);
    } catch (err) {
      console.error("Error loading history:", err);
      setHistory([]);
    }
  }, [user?.id]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadActive(), loadHistory()]);
    setLoading(false);
  }, [loadActive, loadHistory]);

  useEffect(() => {
    loadAll();
    const interval = setInterval(loadAll, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency - loadAll is stable, interval handles refreshes

  const handleAccept = async () => {
    // Wait a bit for backend to save location, then reload
    await new Promise(resolve => setTimeout(resolve, 800));
    await loadAll();
    setActiveTab("active");
  };

  const handleCollect = async (donationId) => {
    try {
      setCollectingId(donationId);
      await receiverAPI.collectDonation(donationId, user?.id);
      await loadAll();
      setActiveTab("history");
      alert("Donation marked as collected!");
    } catch (err) {
      alert(err.message || "Failed to collect donation");
    } finally {
      setCollectingId(null);
    }
  };

  // Distance is now calculated in backend and provided in API response
  const distanceKm = activeDonation?.distanceInKm;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />
      <div className="dashboard-container">
        <div className="dashboard-content">
          <h2 className="mb-4" style={{ color: "white" }}>
            Receiver Dashboard
          </h2>

          <NotificationList role="RECEIVER" />

          {activeTab === "available" && (
            <AvailableDonations onAccept={handleAccept} />
          )}

          {activeTab === "active" && (
            <div className="glass p-4">
              <h4 className="mb-3">My Active Donation</h4>
              {loading ? (
                <p className="text-center">Loading...</p>
              ) : !activeDonation ? (
                <EmptyState
                  icon="✅"
                  message="No active donation. Accept a donation from the Available tab."
                />
              ) : (
                <div className="glass-card">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 style={{ 
                        margin: 0, 
                        color: "#2c3e50",
                        fontWeight: "700",
                        fontSize: "16px",
                      }}>
                        {activeDonation.foodType}
                      </h5>
                      {/* Quantity is now embedded in foodType */}
                    </div>
                    <div style={{ flex: 1, textAlign: "right" }}>
                      <StatusBadge status={activeDonation.status} />
                    </div>
                  </div>

                  {/* Donor Contact Information */}
                  {(activeDonation.donorName || activeDonation.donorPhone) && (
                    <div
                      style={{
                        marginBottom: "15px",
                        padding: "15px",
                        background: "rgba(46, 204, 113, 0.15)",
                        borderRadius: "10px",
                        border: "1px solid rgba(46, 204, 113, 0.3)",
                      }}
                    >
                      <h6
                        style={{
                          margin: "0 0 10px 0",
                          color: "#27ae60",
                          fontWeight: "700",
                          fontSize: "16px",
                        }}
                      >
                        📞 Donor Contact Information
                      </h6>
                      {activeDonation.donorName && (
                        <div
                          style={{
                            fontSize: "15px",
                            color: "#2c3e50",
                            marginBottom: "5px",
                            fontWeight: "600",
                          }}
                        >
                          <strong>Name:</strong> {activeDonation.donorName}
                        </div>
                      )}
                      {activeDonation.donorPhone && (
                        <div
                          style={{
                            fontSize: "15px",
                            color: "#2c3e50",
                            fontWeight: "600",
                          }}
                        >
                          <strong>Phone:</strong> {activeDonation.donorPhone}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Delivery Mode & Pickup Time */}
                  {(activeDonation.deliveryMode || activeDonation.pickupTimeWindow) && (
                    <div
                      style={{
                        marginBottom: "15px",
                        padding: "12px",
                        background: "rgba(255, 255, 255, 0.15)",
                        borderRadius: "8px",
                        border: "1px solid rgba(200, 200, 200, 0.3)",
                      }}
                    >
                      {activeDonation.deliveryMode && (
                        <div
                          style={{
                            fontSize: "15px",
                            color: "#2c3e50",
                            marginBottom: "5px",
                            fontWeight: "600",
                          }}
                        >
                          <strong>Delivery Mode:</strong> {activeDonation.deliveryMode}
                        </div>
                      )}
                      {activeDonation.pickupTimeWindow && (
                        <div
                          style={{
                            fontSize: "15px",
                            color: "#2c3e50",
                            fontWeight: "600",
                          }}
                        >
                          <strong>Pickup Time:</strong> {activeDonation.pickupTimeWindow}
                        </div>
                      )}
                    </div>
                  )}

                  {activeDonation.latitude && activeDonation.longitude ? (
                    <>
                      <div className="mb-3">
                        <div style={{ 
                          fontSize: "16px", 
                          color: "#2c3e50", 
                          marginBottom: "12px", 
                          fontWeight: "700",
                          padding: "8px",
                          background: "rgba(255, 255, 255, 0.15)",
                          borderRadius: "8px"
                        }}>
                          📍 Location Map (Donor & Receiver)
                        </div>
                        <MapView
                          donorLocation={{
                            latitude: activeDonation.latitude,
                            longitude: activeDonation.longitude,
                          }}
                          receiverLocation={
                            activeDonation.receiverLatitude && activeDonation.receiverLongitude
                              ? {
                                  latitude: activeDonation.receiverLatitude,
                                  longitude: activeDonation.receiverLongitude,
                                }
                              : null
                          }
                        />
                      </div>
                      {distanceKm != null ? (
                        <div
                          className="mb-3"
                          style={{
                            fontSize: "18px",
                            color: "#2c3e50",
                            padding: "15px",
                            background: "rgba(46, 204, 113, 0.15)",
                            borderRadius: "10px",
                            fontWeight: "700",
                            border: "2px solid rgba(46, 204, 113, 0.3)",
                          }}
                        >
                          📏 Distance: <strong style={{ fontSize: "20px", color: "#27ae60" }}>{distanceKm.toFixed(2)} km</strong>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <div
                      className="mb-3"
                      style={{
                        fontSize: "14px",
                        color: "#e74c3c",
                        padding: "8px",
                        background: "rgba(231, 76, 60, 0.15)",
                        borderRadius: "8px",
                        fontWeight: "600",
                      }}
                    >
                      ⚠️ Donor location not available
                    </div>
                  )}

                  <button
                    className="glass-button mt-3"
                    onClick={() => handleCollect(activeDonation.id)}
                    disabled={collectingId === activeDonation.id}
                  >
                    {collectingId === activeDonation.id
                      ? "Collecting..."
                      : "Mark as Collected"}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="glass p-4">
              <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>Collected Donations</h4>
              {loading ? (
                <p className="text-center" style={{ color: "#2c3e50", fontWeight: "600" }}>Loading...</p>
              ) : history.length === 0 ? (
                <EmptyState
                  icon="📜"
                  message="No collected donations yet"
                />
              ) : (
                history.map((donation) => (
                  <div key={donation.id} className="glass-card mb-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h5 style={{ 
                          margin: 0, 
                          color: "#2c3e50",
                          fontWeight: "700",
                          fontSize: "16px",
                        }}>
                          {donation.foodType}
                        </h5>
                        {/* Quantity is now embedded in foodType */}
                        {donation.collectedAt && (
                          <div
                            style={{
                              fontSize: "14px",
                              color: "#34495e",
                              fontWeight: "500",
                            }}
                          >
                            Collected: 
                            {new Date(donation.collectedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                      <StatusBadge status={donation.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "requests" && (
            <>
              <RequestForm
                onSuccess={() => {
                  // Refresh will be handled by MyRequests component
                }}
              />
              <div className="mt-4">
                <MyRequests />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
