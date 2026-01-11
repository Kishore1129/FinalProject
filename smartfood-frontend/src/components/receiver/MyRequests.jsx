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
        <h4 className="mb-3">My Requests</h4>
        <EmptyState icon="📝" message="No requests yet. Create a food request!" />
      </div>
    );
  }

  return (
    <div className="glass p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>My Requests</h4>
        <button className="glass-button" onClick={loadRequests}>
          Refresh
        </button>
      </div>

      {requests.map((request) => (
        <div key={request.id} className="glass-card mb-3">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
            <div style={{ flex: 1 }}>
              <h5 style={{ margin: 0, color: "white" }}>{request.foodType}</h5>
              {/* Quantity is now embedded in foodType */}
              <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", marginTop: "8px" }}>
                <div style={{ marginBottom: "4px" }}>
                  Status: <span style={{ 
                    fontWeight: "600",
                    color: request.status === "PENDING" ? "#f39c12" : "#2ecc71"
                  }}>
                    {request.status || "PENDING"}
                  </span>
                </div>
                {request.createdAt && (
                  <div>
                    Created: {new Date(request.createdAt).toLocaleString()}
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

