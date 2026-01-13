import React from "react";
// UI update

export default function Footer() {
  return (
    <footer
      style={{
        background: "rgba(0, 0, 0, 0.45)",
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
        <h3 style={{ marginBottom: "15px", fontSize: "20px" ,color: "#ffffff", fontWeight: "600" }}>AidBite</h3>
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
            display: "flex",
            justifyContent: "center",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "15px",
          }}
        >
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfgpKXsNbn4D9iPg6e1VDB6RVNXfohHGSCZcKeSqDHjHFGsFA/viewform"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "rgba(255, 255, 255, 0.9)",
              textDecoration: "none",
              padding: "8px 16px",
              borderRadius: "20px",
              background: "rgba(255, 255, 255, 0.1)",
              transition: "all 0.2s ease",
              fontSize: "13px",
              fontWeight: "500",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.2)";
              e.target.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.1)";
              e.target.style.color = "rgba(255, 255, 255, 0.9)";
            }}
          >
            💬 Feedback
          </a>

        </div>
        <div
          style={{
            fontSize: "13px",
            color: "rgba(255, 255, 255, 0.9)",
            marginTop: "15px",
          }}
        >
          <p style={{ margin: "5px 0" ,color: "#ffffff"}}>
            Contact: info@aidbite.org | +91 9876543210
          </p>
          <p style={{ margin: "5px 0" , color: "#ffffff"}}>
            © {new Date().getFullYear()} AidBite. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
