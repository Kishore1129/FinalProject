import React from "react";
// UI update

export default function Footer() {
  return (
    <footer
      style={{
        background: "rgba(0, 0, 0, 0.3)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255, 255, 255, 0.2)",
        padding: "30px 0",
        marginTop: "auto",
        color: "#fff",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        <h3 style={{ marginBottom: "15px", fontSize: "20px" }}>AidBite</h3>
        <p
          style={{
            fontSize: "14px",
            color: "rgba(255, 255, 255, 0.8)",
            maxWidth: "600px",
            margin: "0 auto 20px",
            lineHeight: "1.6",
          }}
        >
          Connecting food donors with NGOs to reduce waste and fight hunger.
          Every meal matters, every action counts.
        </p>
        <div
          style={{
            fontSize: "13px",
            color: "rgba(255, 255, 255, 0.6)",
            marginTop: "15px",
          }}
        >
          <p style={{ margin: "5px 0" }}>
            Contact: info@aidbite.org | +91 9876543210
          </p>
          <p style={{ margin: "5px 0" }}>
            © {new Date().getFullYear()} AidBite. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
