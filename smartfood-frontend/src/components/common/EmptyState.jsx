import React from "react";

export default function EmptyState({ icon = "📭", message = "No data available" }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "40px 20px",
        color: "rgba(255, 255, 255, 0.7)",
      }}
    >
      <div style={{ fontSize: "48px", marginBottom: "15px" }}>{icon}</div>
      <p style={{ fontSize: "16px", margin: 0 }}>{message}</p>
    </div>
  );
}








