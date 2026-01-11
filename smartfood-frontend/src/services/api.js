const API_BASE_URL = "http://localhost:8080/api";

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `HTTP error! status: ${response.status}`);
    }

    // Handle empty responses
    const text = await response.text();
    if (!text) return null;

    return JSON.parse(text);
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// ===================== DONOR APIs =====================

export const donorAPI = {
  // Create donation
  createDonation: (donationData) =>
    apiCall("/donor/donations", {
      method: "POST",
      body: JSON.stringify(donationData),
    }),

  // Get my donations
  getMyDonations: () => apiCall("/donor/donations"),

  // Get public receiver requests
  getReceiverRequests: () => apiCall("/receiver/requests/public"),
};

// ===================== RECEIVER APIs =====================

export const receiverAPI = {
  // Get available donations
  getAvailableDonations: () => apiCall("/receiver/donations/available"),

  // Get active donation
  getActiveDonation: () => apiCall("/receiver/donations/active"),

  // Get history
  getHistory: () => apiCall("/receiver/donations/history"),

  // Accept donation (receiver location is stored from login)
  acceptDonation: (donationId) => {
    return apiCall(
      `/receiver/donations/${donationId}/accept`,
      { method: "PUT" }
    );
  },

  // Collect donation
  collectDonation: (donationId) =>
    apiCall(`/receiver/donations/${donationId}/collect`, { method: "PUT" }),

  // Create request
  createRequest: (requestData, receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/requests?${params.toString()}`, {
      method: "POST",
      body: JSON.stringify(requestData),
    });
  },

  // Get my requests
  getMyRequests: (receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/requests?${params.toString()}`);
  },
};

// ===================== ADMIN APIs =====================

export const adminAPI = {
  // Get stats
  getStats: () => apiCall("/admin/stats"),

  // Get activity
  getActivity: () => apiCall("/admin/activity"),
};

// ===================== NOTIFICATION APIs =====================

export const notificationAPI = {
  // Get notifications by role
  getNotifications: (role) => apiCall(`/notifications/${role.toLowerCase()}`),

  // Mark as read
  markAsRead: (notificationId) =>
    apiCall(`/notifications/${notificationId}/read`, { method: "PUT" }),
};

// ===================== USER APIs =====================

export const userAPI = {
  // Update location
  updateLocation: (userId, latitude, longitude) => {
    const params = new URLSearchParams({ latitude, longitude });
    return apiCall(`/users/${userId}/location?${params.toString()}`, {
      method: "PUT",
    });
  },

  // Get user
  getUser: (userId) => apiCall(`/users/${userId}`),
};

// ===================== UTILITY =====================

// Get current user location
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        // Create a more detailed error object
        const errorObj = new Error(error.message || "Failed to get location");
        errorObj.code = error.code;
        errorObj.message = error.message;
        reject(errorObj);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000, // Increased timeout to 15 seconds
        maximumAge: 60000, // Allow cached location up to 1 minute old
      }
    );
  });
};


