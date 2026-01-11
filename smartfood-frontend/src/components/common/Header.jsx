import React from "react";
import { useUser } from "../../context/UserContext";

export default function Header({ onNavigate, currentPage }) {
  const { user } = useUser();

  // Build navigation items based on login status
  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About Us" },
    { id: "how-it-works", label: "How It Works" },
  ];

  // Show Login/Signup if NOT logged in, Dashboard if logged in
  if (user.role) {
    navItems.push({ id: "dashboard", label: "Dashboard" });
  } else {
    navItems.push({ id: "login", label: "Login" });
    navItems.push({ id: "signup", label: "Signup" });
  }

  return (
    <header
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
        padding: "15px 0",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontSize: "24px",
            fontWeight: "700",
            color: "#fff",
            cursor: "pointer",
          }}
          onClick={() => onNavigate("home")}
        >
          🍽️ AidBite
        </div>

        <nav style={{ display: "flex", gap: "25px", alignItems: "center" }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                background: "none",
                border: "none",
                color: currentPage === item.id ? "#2ecc71" : "#fff",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: currentPage === item.id ? "600" : "400",
                padding: "8px 12px",
                borderRadius: "6px",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (currentPage !== item.id) {
                  e.target.style.background = "rgba(255, 255, 255, 0.1)";
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== item.id) {
                  e.target.style.background = "none";
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
