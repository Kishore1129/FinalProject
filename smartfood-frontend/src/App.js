import React, { useState, useEffect } from "react";
import { UserProvider, useUser } from "./context/UserContext";
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import HowItWorks from "./pages/HowItWorks";
import Login from "./pages/Login";
import DonorDashboard from "./pages/DonorDashboard";
import ReceiverDashboard from "./pages/ReceiverDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import "./styles/glass.css";
import "./styles/theme.css";

function AppContent() {
  const { user } = useUser();
  const [currentPage, setCurrentPage] = useState("home");

  // Set initial page based on user login state
  useEffect(() => {
    if (user.role) {
      setCurrentPage("dashboard");
    }
  }, []);

  // Redirect to dashboard after login
  useEffect(() => {
    if (user.role && currentPage === "login") {
      setCurrentPage("dashboard");
    }
  }, [user.role, currentPage]);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  // If showing dashboard, render full-screen dashboard without Header/Footer
  if (currentPage === "dashboard" && user.role) {
    const handleLogoutFromDashboard = () => {
      setCurrentPage("home");
    };

    if (user.role === "donor") {
      return <DonorDashboard onLogout={handleLogoutFromDashboard} />;
    }
    if (user.role === "receiver") {
      return <ReceiverDashboard onLogout={handleLogoutFromDashboard} />;
    }
    if (user.role === "admin") {
      return <AdminDashboard onLogout={handleLogoutFromDashboard} />;
    }
  }

  // Main website layout with Header and Footer
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Header onNavigate={handleNavigate} currentPage={currentPage} />
      
      <main style={{ flex: 1 }}>
        {currentPage === "home" && <Home onNavigate={handleNavigate} />}
        {currentPage === "about" && <About />}
        {currentPage === "how-it-works" && <HowItWorks />}
        {currentPage === "login" && <Login onNavigate={handleNavigate} />}
        {currentPage === "signup" && <Login onNavigate={handleNavigate} isSignup={true} />}
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
