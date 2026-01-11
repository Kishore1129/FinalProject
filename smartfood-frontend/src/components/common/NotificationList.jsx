import React, { useEffect, useState, useCallback } from "react";
import { notificationAPI } from "../../services/api";
import EmptyState from "./EmptyState";
import "../../styles/glass.css";

export default function NotificationList({ role }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await notificationAPI.getNotifications(role);
      setNotifications(data || []);
    } catch (err) {
      console.error("Error loading notifications:", err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      await loadNotifications();
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.readFlag).length;

  if (loading) {
    return (
      <div className="glass p-3 mb-4">
        <p className="text-center">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="glass p-3 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 style={{ margin: 0, color: "white" }}>
          🔔 Notifications
          {unreadCount > 0 && (
            <span
              style={{
                marginLeft: "10px",
                background: "#e74c3c",
                color: "white",
                padding: "2px 8px",
                borderRadius: "10px",
                fontSize: "12px",
              }}
            >
              {unreadCount}
            </span>
          )}
        </h5>
        <button className="glass-button" onClick={loadNotifications}>
          Refresh
        </button>
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" message="No notifications" />
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            className="glass-card mb-2"
            style={{ opacity: n.readFlag ? 0.8 : 1 }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div style={{ flex: 1 }}>
                <div style={{ 
                  color: "rgba(255,255,255,0.95)", 
                  marginBottom: "8px",
                  fontWeight: "600",
                  textShadow: "0 1px 2px rgba(0,0,0,0.4)",
                  fontSize: "15px"
                }}>
                  {n.message}
                </div>
                <small style={{ 
                  color: "rgba(255,255,255,0.75)",
                  textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  fontWeight: "500"
                }}>
                  {new Date(n.createdAt).toLocaleString()}
                </small>
              </div>

              {!n.readFlag && (
                <button
                  className="glass-button-secondary"
                  style={{ marginLeft: "15px", padding: "6px 12px", fontSize: "12px" }}
                  onClick={() => markAsRead(n.id)}
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
