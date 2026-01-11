import React from "react";

export default function HowItWorks() {
  return (
    <div
      style={{
        minHeight: "calc(100vh - 200px)",
        padding: "60px 20px",
        color: "#fff",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header */}
        <h1
          style={{
            fontSize: "42px",
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          How AidBite Works
        </h1>
        <p
          style={{
            fontSize: "18px",
            textAlign: "center",
            color: "rgba(255, 255, 255, 0.9)",
            marginBottom: "50px",
          }}
        >
          Simple, efficient, and impactful food donation in three easy steps
        </p>

        {/* For Donors Section */}
        <section style={{ marginBottom: "60px" }}>
          <h2
            style={{
              fontSize: "32px",
              marginBottom: "30px",
              color: "#2ecc71",
              textAlign: "center",
            }}
          >
            🍽️ For Donors
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <StepCard
              number="1"
              title="Create Your Donation"
              description="Register as a donor and fill in simple details about your food donation: type of food, quantity, and when it was prepared. Our system will automatically capture your location."
              color="#2ecc71"
            />
            <StepCard
              number="2"
              title="Wait for NGO Acceptance"
              description="NGOs near you will see your donation. Once an NGO accepts, you'll receive a notification with their details and location on the map."
              color="#3498db"
            />
            <StepCard
              number="3"
              title="Complete the Donation"
              description="Coordinate pickup or delivery based on your chosen delivery mode. The NGO will mark the donation as collected once received."
              color="#f39c12"
            />
          </div>
        </section>

        {/* For NGOs/Receivers Section */}
        <section style={{ marginBottom: "60px" }}>
          <h2
            style={{
              fontSize: "32px",
              marginBottom: "30px",
              color: "#3498db",
              textAlign: "center",
            }}
          >
            🏢 For NGOs & Receivers
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <StepCard
              number="1"
              title="Browse Available Donations"
              description="Register as a receiver and view all available food donations near your location. See food details, quantity, distance, and freshness status."
              color="#2ecc71"
            />
            <StepCard
              number="2"
              title="Accept a Donation"
              description="Found suitable food? Accept it with one click. You'll receive the donor's location on the map and can coordinate pickup/delivery."
              color="#3498db"
            />
            <StepCard
              number="3"
              title="Collect & Distribute"
              description="Pick up the food or receive delivery based on the donor's preference. Mark as collected once received and distribute to those in need."
              color="#f39c12"
            />
          </div>
        </section>

        {/* Key Features Section */}
        <section
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "40px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "32px",
              marginBottom: "30px",
            }}
          >
            🌟 Smart Features That Make It Work
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "25px",
            }}
          >
            <FeatureItem
              icon="📍"
              title="Location Intelligence"
              description="Backend calculates distances using Haversine formula for accurate matching"
            />
            <FeatureItem
              icon="🛡️"
              title="Food Safety Algorithm"
              description="Advanced freshness validation based on preparation time, travel time, and decay rates"
            />
            <FeatureItem
              icon="⚡"
              title="Real-Time Notifications"
              description="Instant updates for acceptance, collection, and status changes"
            />
            <FeatureItem
              icon="🗺️"
              title="Interactive Maps"
              description="Visual location tracking for both donors and receivers"
            />
            <FeatureItem
              icon="📊"
              title="Admin Dashboard"
              description="Comprehensive statistics and activity monitoring"
            />
            <FeatureItem
              icon="🔒"
              title="Secure & Private"
              description="Your data is safe with location-based privacy controls"
            />
          </div>
        </section>

        {/* CTA Section */}
        <section style={{ marginTop: "60px", textAlign: "center" }}>
          <h2 style={{ fontSize: "28px", marginBottom: "20px" }}>
            Ready to Make a Difference?
          </h2>
          <p
            style={{
              fontSize: "16px",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "25px",
            }}
          >
            Join AidBite today and be part of the solution to food waste and
            hunger
          </p>
          <button
            style={{
              padding: "15px 40px",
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
            Get Started Now
          </button>
        </section>
      </div>
    </div>
  );
}

function StepCard({ number, title, description, color }) {
  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        borderRadius: "12px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        padding: "25px",
        display: "flex",
        gap: "20px",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: "50px",
          height: "50px",
          borderRadius: "50%",
          background: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          fontWeight: "800",
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {number}
      </div>
      <div>
        <h3 style={{ fontSize: "22px", marginBottom: "10px", color: "#fff" }}>
          {title}
        </h3>
        <p
          style={{
            fontSize: "15px",
            lineHeight: "1.6",
            color: "rgba(255, 255, 255, 0.85)",
            margin: 0,
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

function FeatureItem({ icon, title, description }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: "40px", marginBottom: "10px" }}>{icon}</div>
      <h4 style={{ fontSize: "18px", marginBottom: "8px" }}>{title}</h4>
      <p
        style={{
          fontSize: "14px",
          color: "rgba(255, 255, 255, 0.8)",
          margin: 0,
        }}
      >
        {description}
      </p>
    </div>
  );
}
