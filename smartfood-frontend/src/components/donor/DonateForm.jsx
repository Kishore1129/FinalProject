import React, { useState, useEffect, useMemo } from "react";
import { useUser } from "../../context/UserContext";
import { donorAPI, getCurrentLocation } from "../../services/api";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../../styles/glass.css";

// Import marker images
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Create custom icon with explicit configuration to ensure visibility
const customIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle map clicks
function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} icon={customIcon}></Marker> : null;
}

export default function DonateForm({ onSuccess }) {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationMethod, setLocationMethod] = useState("gps"); // gps, manual, map
  const [locationData, setLocationData] = useState(null);
  const [mapPosition, setMapPosition] = useState(null);
  const [addressForm, setAddressForm] = useState({
    address: "",
    district: "",
    state: "",
    pincode: "",
  });
  const [geocoding, setGeocoding] = useState(false);
  const [gpsReady, setGpsReady] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState("");
  const [pickupTimeStart, setPickupTimeStart] = useState("");
  const [pickupTimeEnd, setPickupTimeEnd] = useState("");

  // Test GPS location ONLY ONCE on mount when GPS is the initial method
  useEffect(() => {
    if (locationMethod === "gps" && !gpsReady && !gpsError) {
      testGpsLocation();
    }
    // Intentionally exclude testGpsLocation to prevent loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationMethod]);

  const testGpsLocation = async () => {
    try {
      setGpsError(null);
      const location = await getCurrentLocation();
      setLocationData({
        latitude: location.latitude,
        longitude: location.longitude,
      });
      setGpsReady(true);
    } catch (err) {
      setGpsReady(false);
      setGpsError(getLocationErrorMessage(err));
    }
  };

  const getLocationErrorMessage = (err) => {
    let msg = "Location access failed. ";
    if (err.code === 1) {
      msg += "Please allow location access in your browser settings.";
    } else if (err.code === 2) {
      msg += "Location unavailable. Check your device settings.";
    } else if (err.code === 3) {
      msg += "Location request timed out. Try again.";
    } else {
      msg += "Please enable location permissions.";
    }
    return msg;
  };

  // Geocode address to coordinates using Nominatim (free OpenStreetMap service)
  const geocodeAddress = async () => {
    const { address, district, state, pincode } = addressForm;
    const fullAddress = `${address}, ${district}, ${state}, ${pincode}, India`;

    setGeocoding(true);
    setError(null);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          fullAddress
        )}&limit=1`,
        {
          headers: {
            "User-Agent": "AidBite/1.0", // Required by Nominatim
          },
        }
      );

      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setLocationData({
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
        });
        setMapPosition([parseFloat(lat), parseFloat(lon)]);
        alert(`Address found! You can adjust the pin on the map if needed.`);
      } else {
        setError(
          "Address not found. Please check your input or use the map to pin your location."
        );
      }
    } catch (err) {
      setError("Failed to geocode address. Please try using the map instead.");
    } finally {
      setGeocoding(false);
    }
  };

  const handleAddressChange = (field, value) => {
    setAddressForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const quantity = parseInt(e.target.quantity.value);
      const quantityUnit = e.target.quantityUnit.value;
      const foodType = e.target.foodType.value;

      // Create a display-friendly foodType that includes quantity info
      const quantityText =
        quantityUnit === "people"
          ? `Serves ${quantity} people`
          : `${quantity} kg`;
      const foodTypeWithQuantity = `${foodType} (${quantityText})`;

      const formData = {
        foodType: foodTypeWithQuantity,
        quantity: quantity, // Backend still receives numeric value
        deliveryMode: e.target.deliveryMode.value,
        preparedTime: e.target.preparedTime.value,
      };

      // Add pickup time window if delivery mode is Pickup
      if (e.target.deliveryMode.value === "Pickup") {
        const timeWindow = `${pickupTimeStart} to ${pickupTimeEnd}`;
        formData.pickupTimeWindow = timeWindow;
      }

      // Get location based on selected method
      let location = null;

      if (locationMethod === "gps") {
        if (!gpsReady || !locationData) {
          setError(
            "GPS location not available. Please allow location access or choose another method."
          );
          setLoading(false);
          return;
        }
        location = locationData;
      } else if (locationMethod === "manual") {
        if (!locationData) {
          setError(
            "Please geocode your address first by clicking 'Find Location'."
          );
          setLoading(false);
          return;
        }
        location = locationData;
      } else if (locationMethod === "map") {
        if (!mapPosition) {
          setError("Please pin your location on the map by clicking on it.");
          setLoading(false);
          return;
        }
        location = {
          latitude: mapPosition[0],
          longitude: mapPosition[1],
        };
      }

      if (!location) {
        setError("Location is required. Please provide your location.");
        setLoading(false);
        return;
      }

      formData.latitude = location.latitude;
      formData.longitude = location.longitude;

      await donorAPI.createDonation(formData, user?.id);
      e.target.reset();
      setLocationData(null);
      setMapPosition(null);
      setAddressForm({ address: "", district: "", state: "", pincode: "" });
      if (onSuccess) onSuccess();
      alert("Donation created successfully!");
    } catch (err) {
      setError(err.message || "Failed to create donation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-4">
      <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>Donate Food</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            name="foodType"
            className="glass-input w-100"
            placeholder="Food Type (e.g., Rice, Bread, Vegetables)"
            required
          />
        </div>

        <div className="mb-3">
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              color: "#2c3e50",
              fontWeight: "700",
              fontSize: "15px",
            }}
          >
            Quantity
          </label>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              name="quantity"
              type="number"
              min="1"
              className="glass-input"
              placeholder="Enter quantity"
              style={{ flex: 2 }}
              required
            />
            <select
              name="quantityUnit"
              className="glass-input"
              style={{ flex: 1 }}
              required
            >
              <option value="people">People</option>
              <option value="kg">Kg</option>
            </select>
          </div>
          <div
            style={{
              marginTop: "5px",
              fontSize: "13px",
              color: "#34495e",
              fontStyle: "italic",
              fontWeight: "500",
            }}
          >
            Specify how much food you're donating (e.g., "Serves 20 people" or "10 kg food").
          </div>
        </div>

        <div className="mb-3">
          <select 
            name="deliveryMode" 
            className="glass-input w-100" 
            value={deliveryMode}
            onChange={(e) => setDeliveryMode(e.target.value)}
            required
          >
            <option value="">Select Delivery Mode</option>
            <option value="Pickup">Pickup</option>
            <option value="Donor Delivery">Donor Delivery</option>
          </select>
        </div>

        {/* Pickup Time Window - only shown when Pickup is selected */}
        {deliveryMode === "Pickup" && (
          <div className="mb-3">
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                color: "#2c3e50",
                fontWeight: "700",
                fontSize: "15px",
              }}
            >
              Preferred Pickup Time Window
            </label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input
                type="time"
                className="glass-input"
                style={{ flex: 1 }}
                placeholder="From"
                value={pickupTimeStart}
                onChange={(e) => setPickupTimeStart(e.target.value)}
                required={deliveryMode === "Pickup"}
              />
              <span style={{ color: "#34495e", fontWeight: "600" }}>to</span>
              <input
                type="time"
                className="glass-input"
                style={{ flex: 1 }}
                placeholder="To"
                value={pickupTimeEnd}
                onChange={(e) => setPickupTimeEnd(e.target.value)}
                required={deliveryMode === "Pickup"}
              />
            </div>
            <div
              style={{
                marginTop: "5px",
                fontSize: "13px",
                color: "#34495e",
                fontStyle: "italic",
                fontWeight: "500",
              }}
            >
              Specify the time window when the receiver can pickup the food (e.g., 10:00 AM to 1:00 PM).
            </div>
          </div>
        )}

        <div className="mb-3">
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              color: "#2c3e50",
              fontWeight: "700",
              fontSize: "15px",
            }}
          >
            Food Prepared Time
          </label>
          <input
            name="preparedTime"
            type="datetime-local"
            className="glass-input w-100"
            required
          />
          <div
            style={{
              marginTop: "5px",
              fontSize: "13px",
              color: "#34495e",
              fontStyle: "italic",
              fontWeight: "500",
            }}
          >
            Time when the food was prepared (used to ensure freshness).
          </div>
        </div>

        {/* Location Method Selection */}
        <div className="mb-3">
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              color: "#2c3e50",
              fontWeight: "700",
              fontSize: "15px",
            }}
          >
            📍 Location Method
          </label>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setLocationMethod("gps")}
              style={{
                padding: "10px 15px",
                background:
                  locationMethod === "gps"
                    ? "rgba(46, 204, 113, 0.4)"
                    : "rgba(255, 255, 255, 0.1)",
                border:
                  locationMethod === "gps"
                    ? "2px solid #2ecc71"
                    : "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: locationMethod === "gps" ? "600" : "400",
              }}
            >
              🛰️ Use GPS
            </button>
            <button
              type="button"
              onClick={() => setLocationMethod("manual")}
              style={{
                padding: "10px 15px",
                background:
                  locationMethod === "manual"
                    ? "rgba(46, 204, 113, 0.4)"
                    : "rgba(255, 255, 255, 0.1)",
                border:
                  locationMethod === "manual"
                    ? "2px solid #2ecc71"
                    : "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: locationMethod === "manual" ? "600" : "400",
              }}
            >
              ✍️ Enter Address
            </button>
            <button
              type="button"
              onClick={() => {
                setLocationMethod("map");
                // Set default map center to India if no position yet
                if (!mapPosition) {
                  setMapPosition([20.5937, 78.9629]); // Center of India
                }
              }}
              style={{
                padding: "10px 15px",
                background:
                  locationMethod === "map"
                    ? "rgba(46, 204, 113, 0.4)"
                    : "rgba(255, 255, 255, 0.1)",
                border:
                  locationMethod === "map"
                    ? "2px solid #2ecc71"
                    : "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: locationMethod === "map" ? "600" : "400",
              }}
            >
              🗺️ Pin on Map
            </button>
          </div>
        </div>

        {/* GPS Location */}
        {locationMethod === "gps" && (
          <div
            className="mb-3"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            {gpsReady && locationData ? (
              <div style={{ color: "#2ecc71", fontSize: "14px" }}>
                ✅ GPS location captured: {locationData.latitude.toFixed(6)},{" "}
                {locationData.longitude.toFixed(6)}
              </div>
            ) : gpsError ? (
              <div>
                <div style={{ color: "#e74c3c", fontSize: "14px", marginBottom: "10px" }}>
                  ⚠️ {gpsError}
                </div>
                <button
                  type="button"
                  className="glass-button"
                  onClick={testGpsLocation}
                  style={{ fontSize: "12px", padding: "6px 12px" }}
                >
                  Retry GPS
                </button>
              </div>
            ) : (
              <div style={{ color: "#3498db", fontSize: "14px" }}>
                🔍 Checking GPS access...
              </div>
            )}
          </div>
        )}

        {/* Manual Address Entry */}
        {locationMethod === "manual" && (
          <div
            className="mb-3"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            <div className="mb-2">
              <input
                className="glass-input w-100"
                placeholder="Address (Street, Landmark)"
                value={addressForm.address}
                onChange={(e) => handleAddressChange("address", e.target.value)}
              />
            </div>
            <div className="mb-2">
              <input
                className="glass-input w-100"
                placeholder="District"
                value={addressForm.district}
                onChange={(e) => handleAddressChange("district", e.target.value)}
              />
            </div>
            <div className="mb-2">
              <input
                className="glass-input w-100"
                placeholder="State"
                value={addressForm.state}
                onChange={(e) => handleAddressChange("state", e.target.value)}
              />
            </div>
            <div className="mb-2">
              <input
                className="glass-input w-100"
                placeholder="Pincode"
                value={addressForm.pincode}
                onChange={(e) => handleAddressChange("pincode", e.target.value)}
              />
            </div>
            <button
              type="button"
              className="glass-button"
              onClick={geocodeAddress}
              disabled={geocoding || !addressForm.address || !addressForm.pincode}
              style={{ fontSize: "14px", padding: "8px 15px" }}
            >
              {geocoding ? "Finding Location..." : "Find Location"}
            </button>
            {locationData && (
              <div style={{ color: "#2ecc71", fontSize: "14px", marginTop: "10px" }}>
                ✅ Location found: {locationData.latitude.toFixed(6)},{" "}
                {locationData.longitude.toFixed(6)}
              </div>
            )}
          </div>
        )}

        {/* Map Pin Location */}
        {locationMethod === "map" && (
          <div
            className="mb-3"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.9)",
                fontSize: "14px",
                marginBottom: "10px",
              }}
            >
              Click on the map to pin your location:
            </div>
            <MapContainer
              center={mapPosition || [20.5937, 78.9629]}
              zoom={mapPosition ? 13 : 5}
              style={{ height: "300px", width: "100%", borderRadius: "8px" }}
              scrollWheelZoom={true}
              key={"donation-map"}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <LocationMarker position={mapPosition} setPosition={setMapPosition} />
            </MapContainer>
            {mapPosition && (
              <div style={{ color: "#2ecc71", fontSize: "14px", marginTop: "10px" }}>
                ✅ Location pinned: {mapPosition[0].toFixed(6)}, {mapPosition[1].toFixed(6)}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mb-3" style={{ color: "#e74c3c", fontSize: "14px" }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="glass-button w-100"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Donation"}
        </button>
      </form>
    </div>
  );
}

