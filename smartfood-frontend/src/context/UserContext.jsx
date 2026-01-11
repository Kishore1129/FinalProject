import React, { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    id: null,
    role: null,
    name: null,
    email: null,
    organizationName: null,
    location: null,
  });

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error parsing saved user:", e);
      }
    }
  }, []);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user.role) {
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.role);
    }
  }, [user]);

  const login = (role, userData = {}) => {
    const newUser = {
      id: userData.id || (role === "donor" ? 1 : role === "receiver" ? 1 : null),
      role: role,
      name: userData.name || null,
      email: userData.email || null,
      organizationName: userData.organizationName || null,
      location: userData.location || null,
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser({ id: null, role: null, name: null, email: null, organizationName: null, location: null });
    localStorage.removeItem("user");
    localStorage.removeItem("role");
  };

  const updateLocation = (location) => {
    setUser((prev) => ({ ...prev, location }));
  };

  return (
    <UserContext.Provider value={{ user, login, logout, updateLocation }}>
      {children}
    </UserContext.Provider>
  );
};








