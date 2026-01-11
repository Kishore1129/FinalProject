import React, { useState } from "react";
import Sidebar from "../components/common/Sidebar";
import NotificationList from "../components/common/NotificationList";
import DonateForm from "../components/donor/DonateForm";
import MyDonations from "../components/donor/MyDonations";
import ReceiverRequests from "../components/donor/ReceiverRequests";
import "../styles/glass.css";
import "../styles/theme.css";

export default function DonorDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("donate");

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
            Donor Dashboard
          </h2>

          <NotificationList role="DONOR" />

          {activeTab === "donate" && (
            <DonateForm
              onSuccess={() => {
                // Optionally refresh other tabs
                console.log("Donation created successfully");
              }}
            />
          )}

          {activeTab === "my" && <MyDonations />}

          {activeTab === "requests" && <ReceiverRequests />}
        </div>
      </div>
    </div>
  );
}
