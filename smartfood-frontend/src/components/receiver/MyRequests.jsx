import React, { useState, useEffect, useCallback } from "react";
import { receiverAPI } from "../../services/api";
import { useUser } from "../../context/UserContext";
import EmptyState from "../common/EmptyState";
import "../../styles/glass.css";

export default function MyRequests() {
  const { user } = useUser();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      const data = await receiverAPI.getMyRequests(user.id);
      setRequests(data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadRequests();
    // Auto-refresh every 15 seconds to catch status updates
    const interval = setInterval(loadRequests, 15000);
    return () => clearInterval(interval);
  }, [loadRequests]);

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
        <h4 className="mb-3">My Requests</h4>
        <EmptyState icon="📝" message="No requests yet. Create a food request!" />
      </div>
    );
  }

  return (
    <div className="glass p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>My Requests</h4>
        <button className="glass-button" onClick={loadRequests}>
          Refresh
        </button>
      </div>

      {requests.map((request) => (
        <div key={request.id} className="glass-card mb-3">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
            <div style={{ flex: 1 }}>
              <h5 style={{ margin: 0, color: "#2c3e50", fontWeight: "700" }}>{request.foodType}</h5>
              {/* Quantity is now embedded in foodType */}
              <div style={{ fontSize: "14px", color: "#34495e", marginTop: "8px", fontWeight: "500" }}>
                <div style={{ marginBottom: "8px" }}>
                  <span style={{ fontWeight: "700" }}>Status:</span>{" "}
                  <span style={{ 
                    fontWeight: "700",
                    padding: "4px 10px",
                    borderRadius: "12px",
                    background: request.status === "PENDING" ? "rgba(243, 156, 18, 0.2)" : "rgba(46, 204, 113, 0.2)",
                    color: request.status === "PENDING" ? "#f39c12" : "#2ecc71"
                  }}>
                    {request.status || "PENDING"}
                  </span>
                </div>
                
                {/* Show donor details when ACCEPTED */}
                {request.status === "ACCEPTED" && request.donorName && (
                  <div style={{ 
                    marginTop: "12px",
                    padding: "12px",
                    background: "rgba(52, 152, 219, 0.15)",
                    borderRadius: "8px",
                    border: "1px solid rgba(52, 152, 219, 0.3)"
                  }}>
                    <div style={{ fontWeight: "700", color: "#3498db", marginBottom: "8px" }}>
                      👤 Donor Contact Information
                    </div>
                    {request.donorName && (
                      <div style={{ marginBottom: "4px" }}>
                        <strong>Name:</strong> {request.donorName}
                      </div>
                    )}
                    {request.donorPhone && (
                      <div style={{ marginBottom: "4px" }}>
                        <strong>Phone:</strong> {request.donorPhone}
                      </div>
                    )}
                  </div>
                )}
                
                {request.createdAt && (
                  <div style={{ marginTop: "8px" }}>
                    <strong>Created:</strong> {new Date(request.createdAt).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

