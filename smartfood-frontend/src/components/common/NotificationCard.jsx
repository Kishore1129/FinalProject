import React from "react";
import "../../styles/glass.css";

export default function NotificationCard({ message, time }) {
  return (
    <div className="glass p-3 mb-2">
      <div>{message}</div>
      <small className="text-muted">{time}</small>
    </div>
  );
}
