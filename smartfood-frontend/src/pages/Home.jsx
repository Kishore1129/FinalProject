import React from "react";

export default function Home({ onNavigate }) {
  return (
    <div
      style={{
        minHeight: "calc(100vh - 200px)",
        display: "flex",
        flexDirection: "column",
        color: "#fff",
      }}
    >
      {/* Hero Section */}
      <section
        style={{
          padding: "80px 20px",
          textAlign: "center",
          background: "rgba(46, 204, 113, 0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1
            style={{
              fontSize: "48px",
              marginBottom: "20px",
              fontWeight: "800",
            }}
          >
            Welcome to AidBite
          </h1>
          <p
            style={{
              fontSize: "20px",
              marginBottom: "30px",
              color: "rgba(255, 255, 255, 0.9)",
              lineHeight: "1.6",
            }}
          >
            A location-aware food donation platform connecting generous donors
            with NGOs and receivers to reduce food waste and fight hunger.
          </p>
          <div style={{ display: "flex", gap: "15px", justifyContent: "center" }}>
            <button
              onClick={() => onNavigate("login")}
              style={{
                padding: "15px 30px",
                fontSize: "16px",
                fontWeight: "600",
                background: "#2ecc71",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "scale(1.05)";
                e.target.style.background = "#27ae60";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "scale(1)";
                e.target.style.background = "#2ecc71";
              }}
            >
              Start Donating
            </button>
            <button
              onClick={() => onNavigate("how-it-works")}
              style={{
                padding: "15px 30px",
                fontSize: "16px",
                fontWeight: "600",
                background: "rgba(255, 255, 255, 0.2)",
                border: "1px solid rgba(255, 255, 255, 0.4)",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "scale(1.05)";
                e.target.style.background = "rgba(255, 255, 255, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "scale(1)";
                e.target.style.background = "rgba(255, 255, 255, 0.2)";
              }}
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: "60px 20px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2
            style={{
              textAlign: "center",
              fontSize: "36px",
              marginBottom: "40px",
            }}
          >
            Why Choose AidBite?
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "30px",
            }}
          >
            <FeatureCard
              icon="📍"
              title="Location-Aware Matching"
              description="Smart algorithm matches donors with nearby NGOs based on real-time location and distance."
            />
            <FeatureCard
              icon="🛡️"
              title="Food Safety First"
              description="Advanced freshness validation ensures only safe, consumable food reaches those in need."
            />
            <FeatureCard
              icon="⚡"
              title="Real-Time Updates"
              description="Track your donations from creation to collection with instant notifications."
            />
            <FeatureCard
              icon="🤝"
              title="Easy Connection"
              description="Simple interface for donors to give and NGOs to receive food donations efficiently."
            />
            <FeatureCard
              icon="🌍"
              title="Reduce Food Waste"
              description="Help combat food waste by ensuring surplus food reaches those who need it most."
            />
            <FeatureCard
              icon="💚"
              title="Make an Impact"
              description="Every donation counts. Join our mission to fight hunger and create positive change."
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        style={{
          padding: "60px 20px",
          background: "rgba(52, 152, 219, 0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "30px",
            textAlign: "center",
          }}
        >
          <StatCard value="1000+" label="Meals Donated" />
          <StatCard value="50+" label="Active Donors" />
          <StatCard value="25+" label="Partner NGOs" />
          <StatCard value="98%" label="Success Rate" />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        borderRadius: "12px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        padding: "30px",
        textAlign: "center",
        transition: "transform 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-5px)";
        e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
      }}
    >
      <div style={{ fontSize: "48px", marginBottom: "15px" }}>{icon}</div>
      <h3 style={{ fontSize: "20px", marginBottom: "10px" }}>{title}</h3>
      <p style={{ fontSize: "14px", color: "rgba(255, 255, 255, 0.8)" }}>
        {description}
      </p>
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div>
      <div
        style={{
          fontSize: "42px",
          fontWeight: "800",
          color: "#2ecc71",
          marginBottom: "10px",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: "16px",
          color: "rgba(255, 255, 255, 0.9)",
        }}
      >
        {label}
      </div>
    </div>
  );
}
