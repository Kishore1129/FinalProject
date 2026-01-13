import React from "react";
import { useUser } from "../../context/UserContext";
import "../../styles/glass.css";

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    if (onLogout) {
      onLogout();
    }
  };

  const donorTabs = [
    { id: "donate", label: "Donate Food", icon: "🍽️" },
    { id: "my", label: "My Donations", icon: "📦" },
    { id: "requests", label: "Receiver Requests", icon: "📋" },
  ];

  const receiverTabs = [
    { id: "available", label: "Available", icon: "🔍" },
    { id: "active", label: "My Active", icon: "✅" },
    { id: "history", label: "History", icon: "📜" },
    { id: "requests", label: "My Requests", icon: "📝" },
  ];

  const adminTabs = [
    { id: "stats", label: "Statistics", icon: "📊" },
    { id: "activity", label: "Activity", icon: "📈" },
    { id: "requests", label: "Requests", icon: "📋" },
  ];

  const tabs =
    user.role === "donor"
      ? donorTabs
      : user.role === "receiver"
      ? receiverTabs
      : adminTabs;

  return (
    <div
      className="sidebar"
      style={{
        width: "250px",
        minHeight: "100vh",
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderRight: "1px solid rgba(255, 255, 255, 0.2)",
        padding: "20px 0",
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ padding: "0 20px", marginBottom: "30px" }}>
        <h3 style={{ color: "white", marginBottom: "10px" }}>AidBite</h3>
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>
          {user.role?.toUpperCase() || "User"}
        </p>
      </div>

      <div style={{ padding: "0 10px" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              width: "100%",
              padding: "12px 15px",
              marginBottom: "8px",
              background:
                activeTab === tab.id
                  ? "rgba(255, 255, 255, 0.3)"
                  : "rgba(255, 255, 255, 0.05)",
              border: "none",
              borderRadius: "10px",
              color: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "15px",
              fontWeight: activeTab === tab.id ? "600" : "400",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id) {
                e.target.style.background = "rgba(255, 255, 255, 0.15)";
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id) {
                e.target.style.background = "rgba(255, 255, 255, 0.05)";
              }
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div style={{ padding: "20px", position: "absolute", bottom: "20px", width: "100%" }}>
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "12px",
            background: "rgba(231, 76, 60, 0.3)",
            border: "1px solid rgba(231, 76, 60, 0.5)",
            borderRadius: "10px",
            color: "white",
            cursor: "pointer",
            fontWeight: "600",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = "rgba(231, 76, 60, 0.5)";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "rgba(231, 76, 60, 0.3)";
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

