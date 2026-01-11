import React from "react";

export default function About() {
  return (
    <div
      style={{
        minHeight: "calc(100vh - 200px)",
        padding: "60px 20px",
        color: "#fff",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <h1
          style={{
            fontSize: "42px",
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          About AidBite
        </h1>
        <p
          style={{
            fontSize: "18px",
            textAlign: "center",
            color: "rgba(255, 255, 255, 0.9)",
            marginBottom: "50px",
          }}
        >
          Bridging the gap between food surplus and food scarcity
        </p>

        {/* The Problem Section */}
        <section
          style={{
            background: "rgba(231, 76, 60, 0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(231, 76, 60, 0.3)",
            padding: "30px",
            marginBottom: "30px",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              marginBottom: "15px",
              color: "#e74c3c",
            }}
          >
            🌍 The Food Waste Problem
          </h2>
          <p
            style={{
              fontSize: "16px",
              lineHeight: "1.8",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "15px",
            }}
          >
            Every year, approximately <strong>1.3 billion tons</strong> of food
            is wasted globally while millions go hungry. In India alone,{" "}
            <strong>40%</strong> of food produced is wasted, equivalent to{" "}
            <strong>67 million tons annually</strong>.
          </p>
          <p
            style={{
              fontSize: "16px",
              lineHeight: "1.8",
              color: "rgba(255, 255, 255, 0.9)",
            }}
          >
            Meanwhile, over <strong>190 million people</strong> in India suffer
            from food insecurity. This paradox of abundance and scarcity demands
            immediate action.
          </p>
        </section>

        {/* Our Mission Section */}
        <section
          style={{
            background: "rgba(46, 204, 113, 0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(46, 204, 113, 0.3)",
            padding: "30px",
            marginBottom: "30px",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              marginBottom: "15px",
              color: "#2ecc71",
            }}
          >
            💚 Our Mission
          </h2>
          <p
            style={{
              fontSize: "16px",
              lineHeight: "1.8",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "15px",
            }}
          >
            AidBite was created to solve this critical problem by connecting
            food donors with NGOs and charitable organizations in real-time.
            Our mission is to:
          </p>
          <ul
            style={{
              fontSize: "16px",
              lineHeight: "2",
              color: "rgba(255, 255, 255, 0.9)",
              paddingLeft: "20px",
            }}
          >
            <li>
              <strong>Reduce food waste</strong> by channeling surplus food to
              those in need
            </li>
            <li>
              <strong>Fight hunger</strong> by ensuring timely delivery of safe,
              fresh food
            </li>
            <li>
              <strong>Empower communities</strong> through technology-driven
              social impact
            </li>
            <li>
              <strong>Ensure food safety</strong> with built-in freshness
              validation
            </li>
            <li>
              <strong>Optimize distribution</strong> using location-aware
              matching algorithms
            </li>
          </ul>
        </section>

        {/* How We Help Section */}
        <section
          style={{
            background: "rgba(52, 152, 219, 0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(52, 152, 219, 0.3)",
            padding: "30px",
            marginBottom: "30px",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              marginBottom: "15px",
              color: "#3498db",
            }}
          >
            🚀 How We Make a Difference
          </h2>
          <p
            style={{
              fontSize: "16px",
              lineHeight: "1.8",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "15px",
            }}
          >
            AidBite uses cutting-edge technology to ensure efficient,
            transparent, and safe food distribution:
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            <InfoBox
              title="Smart Matching"
              description="Location-based algorithms match donors with nearby NGOs instantly"
            />
            <InfoBox
              title="Safety First"
              description="Freshness validation ensures only safe food is distributed"
            />
            <InfoBox
              title="Real-Time Tracking"
              description="Track donations from creation to collection with live updates"
            />
            <InfoBox
              title="Zero Cost"
              description="Completely free platform for donors and NGOs alike"
            />
          </div>
        </section>

        {/* Vision Section */}
        <section
          style={{
            background: "rgba(243, 156, 18, 0.1)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(243, 156, 18, 0.3)",
            padding: "30px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              marginBottom: "15px",
              color: "#f39c12",
            }}
          >
            ✨ Our Vision
          </h2>
          <p
            style={{
              fontSize: "18px",
              lineHeight: "1.8",
              color: "rgba(255, 255, 255, 0.9)",
              fontStyle: "italic",
            }}
          >
            "A world where no food goes to waste and no one goes to bed hungry.
            Every meal saved, every person fed."
          </p>
        </section>
      </div>
    </div>
  );
}

function InfoBox({ title, description }) {
  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "8px",
        padding: "15px",
      }}
    >
      <h4 style={{ fontSize: "16px", marginBottom: "8px", color: "#fff" }}>
        {title}
      </h4>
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
