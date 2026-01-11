import React from "react";

export default function StatusBadge({ status }) {
  const getStatusConfig = (status) => {
    switch (status?.toUpperCase()) {
      case "PENDING":
        return {
          label: "Pending",
          color: "#f39c12",
          bg: "rgba(243, 156, 18, 0.2)",
        };
      case "ACCEPTED":
        return {
          label: "Accepted",
          color: "#3498db",
          bg: "rgba(52, 152, 219, 0.2)",
        };
      case "COLLECTED":
        return {
          label: "Collected",
          color: "#27ae60",
          bg: "rgba(39, 174, 96, 0.2)",
        };
      default:
        return {
          label: status || "Unknown",
          color: "#95a5a6",
          bg: "rgba(149, 165, 166, 0.2)",
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 12px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: "600",
        color: config.color,
        background: config.bg,
        border: `1px solid ${config.color}40`,
      }}
    >
      {config.label}
    </span>
  );
}








