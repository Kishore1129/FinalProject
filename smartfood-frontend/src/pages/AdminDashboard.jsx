import React, { useState } from "react";
import Sidebar from "../components/common/Sidebar";
import AdminDashboardContent from "../components/admin/AdminDashboard";
import "../styles/glass.css";
import "../styles/theme.css";

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("stats");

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
            Admin Dashboard
          </h2>
          <AdminDashboardContent activeTab={activeTab} />
        </div>
      </div>
    </div>
  );
}
