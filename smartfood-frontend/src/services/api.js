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
  createDonation: (donationData, donorId) => {
    const url = donorId ? `/donor/donations?donorId=${donorId}` : '/donor/donations';
    return apiCall(url, {
      method: "POST",
      body: JSON.stringify(donationData),
    });
  },

  // Get my donations
  getMyDonations: (donorId) => {
    const params = new URLSearchParams({ donorId });
    return apiCall(`/donor/donations?${params.toString()}`);
  },

  // Get public receiver requests
  getReceiverRequests: () => apiCall("/receiver/requests/public"),
};

// ===================== RECEIVER APIs =====================

export const receiverAPI = {
  // Get available donations
  getAvailableDonations: (receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/donations/available?${params.toString()}`);
  },

  // Get active donation
  getActiveDonation: (receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/donations/active?${params.toString()}`);
  },

  // Get history
  getHistory: (receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/donations/history?${params.toString()}`);
  },

  // Accept donation (receiver location is stored from login)
  acceptDonation: (donationId, receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(
      `/receiver/donations/${donationId}/accept?${params.toString()}`,
      { method: "PUT" }
    );
  },

  // Collect donation
  collectDonation: (donationId, receiverId) => {
    const params = new URLSearchParams({ receiverId });
    return apiCall(`/receiver/donations/${donationId}/collect?${params.toString()}`, { method: "PUT" });
  },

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

  // Update request status
  updateRequestStatus: (requestId, status) => {
    const params = new URLSearchParams({ status });
    return apiCall(`/receiver/requests/${requestId}/status?${params.toString()}`, {
      method: "PUT",
    });
  },
  
  // Fulfill request with donor details
  fulfillRequestWithDonor: (requestId, donorName, donorPhone, status) => {
    const params = new URLSearchParams({ donorName, donorPhone, status });
    return apiCall(`/receiver/requests/${requestId}/fulfill?${params.toString()}`, {
      method: "PUT",
    });
  },
};

// ===================== ADMIN APIs =====================

export const adminAPI = {
  // Get stats
  getStats: () => apiCall("/admin/stats"),

  // Get activity
  getActivity: () => apiCall("/admin/activity"),
  
  // Get receiver requests
  getReceiverRequests: () => apiCall("/admin/requests"),
};

// ===================== AUTHENTICATION APIs =====================

export const authAPI = {
  // Register new user
  register: (userData) => 
    apiCall('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  
  // Login user
  login: (credentials) => 
    apiCall('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
};

// ===================== NOTIFICATION APIs =====================

export const notificationAPI = {
  // Get notifications by role
  getNotifications: (role, userId) => {
    const params = new URLSearchParams({ userId });
    return apiCall(`/notifications/${role.toLowerCase()}?${params.toString()}`);
  },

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


