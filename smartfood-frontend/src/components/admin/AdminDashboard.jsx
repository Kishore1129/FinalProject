import React, { useState, useEffect } from "react";
import { adminAPI } from "../../services/api";
import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";
import "../../styles/glass.css";

export default function AdminDashboardContent({ activeTab }) {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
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

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadStats(), loadActivity()]);
      setLoading(false);
    };
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) {
    return (
      <div className="glass p-4">
        <p className="text-center">Loading dashboard...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="glass p-4">
        <p style={{ color: "#e74c3c" }}>{error}</p>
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
            <h3 style={{ color: "white" }}>Statistics</h3>
            <button className="glass-button" onClick={loadStats}>
              Refresh
            </button>
          </div>

          {stats && (
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#3498db", margin: 0 }}>
                    {stats.totalDonations || 0}
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                    Total Donations
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#2ecc71", margin: 0 }}>
                    {stats.todayDonations || 0}
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                    Today
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#f39c12", margin: 0 }}>
                    {stats.monthDonations || 0}
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                    This Month
                  </p>
                </div>
              </div>

              <div className="col-md-3">
                <div className="glass-card text-center">
                  <h2 style={{ color: "#9b59b6", margin: 0 }}>
                    {stats.yearDonations || 0}
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                    This Year
                  </p>
                </div>
              </div>
            </div>
          )}

          {stats && (
            <div className="glass p-4 mb-4">
              <h4 className="mb-3" style={{ color: "white" }}>Status Breakdown</h4>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#f39c12", margin: 0 }}>
                      {stats.pendingCount || 0}
                    </h3>
                    <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                      Pending
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#3498db", margin: 0 }}>
                      {stats.acceptedCount || 0}
                    </h3>
                    <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                      Accepted
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="glass-card text-center">
                    <h3 style={{ color: "#27ae60", margin: 0 }}>
                      {stats.collectedCount || 0}
                    </h3>
                    <p style={{ color: "rgba(255,255,255,0.7)", margin: "5px 0 0 0" }}>
                      Collected
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {stats && (
            <div className="glass p-4">
              <h4 className="mb-3" style={{ color: "white" }}>Additional Stats</h4>
              <p style={{ color: "rgba(255,255,255,0.7)" }}>
                Receiver Requests: <strong>{stats.receiverRequests || 0}</strong>
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 style={{ color: "white" }}>Recent Activity</h3>
            <button className="glass-button" onClick={loadActivity}>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="glass p-4">
              <p className="text-center">Loading activity...</p>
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
                      <h5 style={{ margin: 0, color: "white" }}>{item.foodType}</h5>
                      <p style={{ margin: "5px 0", color: "rgba(255,255,255,0.7)" }}>
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      color: "rgba(255,255,255,0.6)",
                      marginBottom: "5px",
                    }}
                  >
                    <div>Donor ID: {item.donorId}</div>
                    {item.acceptedByReceiverId && (
                      <div>Receiver ID: {item.acceptedByReceiverId}</div>
                    )}
                    <div>Delivery Mode: {item.deliveryMode || "N/A"}</div>
                    {item.createdAt && (
                      <div>
                        Created: {new Date(item.createdAt).toLocaleString()}
                      </div>
                    )}
                    {item.collectedAt && (
                      <div>
                        Collected: {new Date(item.collectedAt).toLocaleString()}
                      </div>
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








