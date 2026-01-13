import React, { useState, useEffect } from "react";
import { adminAPI } from "../../services/api";
import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";
import "../../styles/glass.css";

export default function AdminDashboardContent({ activeTab }) {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    try {
      const data = await adminAPI.getStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load statistics");
    }
  };

  const loadActivity = async () => {
    try {
      const data = await adminAPI.getActivity();
      setActivity(data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load activity");
      setActivity([]);
    }
  };
  
  const loadRequests = async () => {
    try {
      const data = await adminAPI.getReceiverRequests();
      setRequests(data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load requests");
      setRequests([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadStats(), loadActivity(), loadRequests()]);
      setLoading(false);
    };
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) {
    return (
      <div className="glass p-4">
        <p className="text-center" style={{ color: "#2c3e50", fontWeight: "600" }}>Loading dashboard...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="glass p-4">
        <p style={{ color: "#e74c3c", fontWeight: "600" }}>{error}</p>
        <button className="glass-button mt-2" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      {activeTab === "stats" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "24px" }}>Statistics</h3>
            <button className="glass-button" onClick={loadStats}>
              Refresh
            </button>
          </div>

          {stats && (
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#3498db", margin: 0, fontWeight: "800" }}>
                    {stats.totalDonations || 0}
                  </h2>
                  <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "15px" }}>
                    Total Donations
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#2ecc71", margin: 0, fontWeight: "800" }}>
                    {stats.todayDonations || 0}
                  </h2>
                  <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "15px" }}>
                    Today
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#f39c12", margin: 0, fontWeight: "800" }}>
                    {stats.monthDonations || 0}
                  </h2>
                  <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "15px" }}>
                    This Month
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#9b59b6", margin: 0, fontWeight: "800" }}>
                    {stats.yearDonations || 0}
                  </h2>
                  <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "15px" }}>
                    This Year
                  </p>
                </div>
              </div>
            </div>
          )}

          {stats && (
            <div className="glass p-4 mb-4">
              <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700" }}>Status Breakdown</h4>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#f39c12", margin: 0, fontWeight: "800" }}>
                      {stats.pendingCount || 0}
                    </h3>
                    <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "14px" }}>
                      Pending
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#3498db", margin: 0, fontWeight: "800" }}>
                      {stats.acceptedCount || 0}
                    </h3>
                    <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "14px" }}>
                      Accepted
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#27ae60", margin: 0, fontWeight: "800" }}>
                      {stats.collectedCount || 0}
                    </h3>
                    <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "14px" }}>
                      Collected
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {stats && (
            <div className="glass p-4">
              <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700" }}>Additional Stats</h4>
              <p style={{ color: "#2c3e50", margin: "8px 0 0 0", fontWeight: "600", fontSize: "15px" }}>
                Receiver Requests: <strong style={{ color: "#3498db" }}>{stats.receiverRequests || 0}</strong>
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "24px" }}>Recent Activity</h3>
            <button className="glass-button" onClick={loadActivity}>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="glass p-4">
              <p className="text-center" style={{ color: "#2c3e50", fontWeight: "600" }}>Loading activity...</p>
            </div>
          ) : activity.length === 0 ? (
            <div className="glass p-4">
              <EmptyState icon="📈" message="No activity yet" />
            </div>
          ) : (
            <div className="glass p-4">
              {activity.map((item) => (
                <div key={item.id} className="glass-card mb-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 style={{ margin: 0, color: "#2c3e50", fontWeight: "700" }}>{item.foodType}</h5>
                      <p style={{ margin: "5px 0", color: "#34495e", fontWeight: "600", fontSize: "14px" }}>
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      color: "#34495e",
                      marginBottom: "5px",
                      fontWeight: "500",
                      lineHeight: "1.6",
                    }}
                  >
                    {/* Donor Information */}
                    <div style={{ 
                      marginBottom: "10px",
                      padding: "10px",
                      background: "rgba(52, 152, 219, 0.1)",
                      borderRadius: "6px",
                      border: "1px solid rgba(52, 152, 219, 0.3)"
                    }}>
                      <div style={{ fontWeight: "700", color: "#3498db", marginBottom: "5px" }}>👤 Donor Details</div>
                      {item.donorName && <div><strong>Name:</strong> {item.donorName}</div>}
                      {item.donorEmail && <div><strong>Email:</strong> {item.donorEmail}</div>}
                      {item.donorPhone && <div><strong>Phone:</strong> {item.donorPhone}</div>}
                    </div>
                    
                    {/* Receiver Information */}
                    {item.acceptedByReceiverId && (
                      <div style={{ 
                        marginBottom: "10px",
                        padding: "10px",
                        background: "rgba(46, 204, 113, 0.1)",
                        borderRadius: "6px",
                        border: "1px solid rgba(46, 204, 113, 0.3)"
                      }}>
                        <div style={{ fontWeight: "700", color: "#2ecc71", marginBottom: "5px" }}>🏛️ Receiver Details</div>
                        {item.receiverOrganizationName && <div><strong>Organization:</strong> {item.receiverOrganizationName}</div>}
                        {item.receiverEmail && <div><strong>Email:</strong> {item.receiverEmail}</div>}
                      </div>
                    )}
                    
                    {/* Delivery & Location */}
                    <div><strong>Delivery Mode:</strong> {item.deliveryMode || "N/A"}</div>
                    {item.locationText && <div><strong>Location:</strong> {item.locationText}</div>}
                    
                    {/* Timeline */}
                    {item.createdAt && (
                      <div><strong>Created:</strong> {new Date(item.createdAt).toLocaleString()}</div>
                    )}
                    {item.collectedAt && (
                      <div><strong>Collected:</strong> {new Date(item.collectedAt).toLocaleString()}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {activeTab === "requests" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 style={{ color: "#2c3e50", fontWeight: "700", fontSize: "24px" }}>Receiver Requests</h3>
            <button className="glass-button" onClick={loadRequests}>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="glass p-4">
              <p className="text-center" style={{ color: "#2c3e50", fontWeight: "600" }}>Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="glass p-4">
              <EmptyState icon="📋" message="No receiver requests yet" />
            </div>
          ) : (
            <div className="glass p-4">
              {requests.map((request) => (
                <div key={request.id} className="glass-card mb-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 style={{ margin: 0, color: "#2c3e50", fontWeight: "700" }}>{request.foodType}</h5>
                      <p style={{ margin: "5px 0", color: "#34495e", fontWeight: "600", fontSize: "14px" }}>
                        Quantity: {request.quantity}
                      </p>
                    </div>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        background: request.status === "PENDING" 
                          ? "rgba(243, 156, 18, 0.2)" 
                          : "rgba(46, 204, 113, 0.2)",
                        color: request.status === "PENDING" ? "#f39c12" : "#2ecc71",
                      }}
                    >
                      {request.status || "PENDING"}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      color: "#34495e",
                      marginBottom: "5px",
                      fontWeight: "500",
                      lineHeight: "1.6",
                    }}
                  >
                    {/* Receiver Organization */}
                    <div style={{ 
                      marginBottom: "10px",
                      padding: "10px",
                      background: "rgba(46, 204, 113, 0.1)",
                      borderRadius: "6px",
                      border: "1px solid rgba(46, 204, 113, 0.3)"
                    }}>
                      <div style={{ fontWeight: "700", color: "#2ecc71", marginBottom: "5px" }}>🏛️ Requesting Organization</div>
                      {request.receiverOrganizationName && <div><strong>Organization:</strong> {request.receiverOrganizationName}</div>}
                      {request.receiverEmail && <div><strong>Email:</strong> {request.receiverEmail}</div>}
                    </div>
                    
                    {/* Donor Information - shown when request is fulfilled */}
                    {(request.donorName || request.donorPhone) && (
                      <div style={{ 
                        marginBottom: "10px",
                        padding: "10px",
                        background: "rgba(52, 152, 219, 0.1)",
                        borderRadius: "6px",
                        border: "1px solid rgba(52, 152, 219, 0.3)"
                      }}>
                        <div style={{ fontWeight: "700", color: "#3498db", marginBottom: "5px" }}>👤 Fulfilling Donor</div>
                        {request.donorName && <div><strong>Name:</strong> {request.donorName}</div>}
                        {request.donorPhone && <div><strong>Phone:</strong> {request.donorPhone}</div>}
                      </div>
                    )}
                    
                    {/* Timeline */}
                    {request.createdAt && (
                      <div><strong>Requested On:</strong> {new Date(request.createdAt).toLocaleString()}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}








