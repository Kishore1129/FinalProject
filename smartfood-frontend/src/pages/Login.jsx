import React, { useState } from "react";
import { useUser } from "../context/UserContext";
import { getCurrentLocation, userAPI, authAPI } from "../services/api";
import "../styles/glass.css";

function Login({ defaultRole, isSignup, onNavigate }) {
  const { login } = useUser();
  const [role, setRole] = useState(defaultRole || "donor");
  const [locationError, setLocationError] = useState(null);
  const [capturingLocation, setCapturingLocation] = useState(false);
  const [organizationName, setOrganizationName] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Validate required fields
    if (!email || !password) {
      alert('Email and password are required');
      return;
    }
    
    try {
      // Call login API
      const response = await authAPI.login({ email, password });
      
      if (response.success) {
        const user = response.user;
        
        // For receivers, capture location at login
        if (role === "receiver") {
          setCapturingLocation(true);
          setLocationError(null);
          
          try {
            const location = await getCurrentLocation();
            
            // Persist receiver location to backend
            await userAPI.updateLocation(user.id, location.latitude, location.longitude);
            
            login(role, { 
              ...user,
              location, 
              organizationName: user.organizationName || organizationName 
            });
            
            // Navigate to dashboard after successful login
            if (onNavigate) {
              onNavigate("dashboard");
            }
          } catch (locError) {
            console.error("Location error:", locError);
            let errorMsg = "Location is required for receivers. ";
            if (locError.code === 1) {
              errorMsg += "Location permission was denied. Please allow location access in your browser settings and refresh the page.";
            } else if (locError.code === 2) {
              errorMsg += "Location is unavailable. Please check your device's location settings.";
            } else if (locError.code === 3) {
              errorMsg += "Location request timed out. Please try again.";
            } else {
              errorMsg += "Please enable location permissions in your browser settings and try again.";
            }
            setLocationError(errorMsg);
            setCapturingLocation(false);
            return; // Block login if location is not available
          } finally {
            setCapturingLocation(false);
          }
        } else {
          // For donor or admin
          login(role, { 
            ...user,
            organizationName: user.organizationName || null 
          });
          
          // Navigate to dashboard after successful login
          if (onNavigate) {
            onNavigate("dashboard");
          }
        }
      } else {
        alert(response.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed: " + error.message);
    }
  };
  
  const handleSignup = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Validate required fields
    if (!email || !password) {
      alert('Email and password are required');
      return;
    }
    
    const name = formData.get('name') || 'User'; // Use email prefix as name if not provided
    
    try {
      // Prepare user data for signup
      const userData = {
        name,
        email,
        password,
        role: role === 'admin' ? 'ADMIN' : role.toUpperCase(),
        organizationName: role === 'receiver' ? organizationName : null
      };
      
      // Call register API
      const response = await authAPI.register(userData);
      
      if (response.success) {
        const user = response.user;
        
        // For receivers, capture location at signup
        if (role === "receiver") {
          setCapturingLocation(true);
          setLocationError(null);
          
          try {
            const location = await getCurrentLocation();
            
            // Persist receiver location to backend
            await userAPI.updateLocation(user.id, location.latitude, location.longitude);
            
            login(role, { 
              ...user,
              location, 
              organizationName: user.organizationName || organizationName 
            });
            
            // Navigate to dashboard after successful signup
            if (onNavigate) {
              onNavigate("dashboard");
            }
          } catch (locError) {
            console.error("Location error:", locError);
            let errorMsg = "Location is required for receivers. ";
            if (locError.code === 1) {
              errorMsg += "Location permission was denied. Please allow location access in your browser settings and refresh the page.";
            } else if (locError.code === 2) {
              errorMsg += "Location is unavailable. Please check your device's location settings.";
            } else if (locError.code === 3) {
              errorMsg += "Location request timed out. Please try again.";
            } else {
              errorMsg += "Please enable location permissions in your browser settings and try again.";
            }
            setLocationError(errorMsg);
            setCapturingLocation(false);
            return; // Block signup if location is not available
          } finally {
            setCapturingLocation(false);
          }
        } else {
          // For donor or admin
          login(role, { 
            ...user,
            organizationName: user.organizationName || null 
          });
          
          // Navigate to dashboard after successful signup
          if (onNavigate) {
            onNavigate("dashboard");
          }
        }
      } else {
        alert(response.message || "Signup failed");
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Signup failed: " + error.message);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 200px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div className="glass-dark p-4" style={{ width: "380px" }}>
        <h2 className="text-center text-light-soft mb-3">
          {isSignup ? "Signup for AidBite" : "Login to AidBite"}
        </h2>

        <form onSubmit={isSignup ? handleSignup : handleLogin}>
          {isSignup && (
            <input
              type="text"
              name="name"
              className="glass-input w-100 mb-3"
              placeholder="Full Name (optional)"
            />
          )}
          
          <input
            type="email"
            name="email"
            className="glass-input w-100 mb-3"
            placeholder="Email"
            required
          />

          <input
            type="password"
            name="password"
            className="glass-input w-100 mb-3"
            placeholder="Password"
            required
          />

          {role === "receiver" && (
            <input
              type="text"
              className="glass-input w-100 mb-3"
              placeholder="Organization Name (e.g., ABC Orphanage, XYZ NGO)"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              required={role === "receiver"}
            />
          )}

          <div className="d-flex justify-content-between mb-3">
            {["donor", "receiver", "admin"].map((r) => (
              <div
                key={r}
                className="role-pill text-light-soft"
                onClick={() => setRole(r)}
                style={{
                  background:
                    role === r
                      ? "rgba(255,255,255,0.5)"
                      : undefined,
                }}
              >
                {r.toUpperCase()}
              </div>
            ))}
          </div>

          {locationError && (
            <div className="mb-3" style={{ color: "#e74c3c", fontSize: "14px" }}>
              {locationError}
            </div>
          )}

          <button 
            className="glass-button w-100" 
            disabled={capturingLocation}
          >
            {capturingLocation 
              ? "Capturing location..." 
              : isSignup 
              ? `Signup as ${role}` 
              : `Login as ${role}`}
          </button>
        </form>

        <div className="text-center mt-3" style={{ fontSize: "14px", color: "rgba(255,255,255,0.8)" }}>
          {isSignup ? (
            <>
              Already have an account?{" "}
              <button
                onClick={() => onNavigate && onNavigate("login")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#2ecc71",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Login here
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => onNavigate && onNavigate("signup")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#2ecc71",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Signup here
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
