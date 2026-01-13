import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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

const MapView = React.memo(function MapView({ donorLocation, receiverLocation }) {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [tileError, setTileError] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Lazy loading with Intersection Observer
  useEffect(() => {
    if (!isMounted || !mapRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "50px", // Start loading slightly before visible
        threshold: 0.1,
      }
    );

    observer.observe(mapRef.current);

    return () => {
      observer.disconnect();
    };
  }, [isMounted]);

  const center = useMemo(() => {
    if (donorLocation && receiverLocation) {
      // Center between both locations
      return [
        (donorLocation.latitude + receiverLocation.latitude) / 2,
        (donorLocation.longitude + receiverLocation.longitude) / 2,
      ];
    }
    return donorLocation
      ? [donorLocation.latitude, donorLocation.longitude]
      : receiverLocation
      ? [receiverLocation.latitude, receiverLocation.longitude]
      : null;
  }, [donorLocation, receiverLocation]);

  const zoom = useMemo(() => {
    if (donorLocation && receiverLocation) {
      return 12; // Zoom out to show both
    }
    return 13;
  }, [donorLocation, receiverLocation]);

  // Handle tile loading errors
  const handleTileError = useCallback(() => {
    setTileError(true);
  }, []);

  // Generate stable key to prevent unnecessary remounts
  const mapKey = useMemo(() => {
    const donorKey = donorLocation
      ? `${donorLocation.latitude?.toFixed(4)}-${donorLocation.longitude?.toFixed(4)}`
      : "none";
    const receiverKey = receiverLocation
      ? `${receiverLocation.latitude?.toFixed(4)}-${receiverLocation.longitude?.toFixed(4)}`
      : "none";
    return `map-${donorKey}-${receiverKey}`;
  }, [
    donorLocation?.latitude,
    donorLocation?.longitude,
    receiverLocation?.latitude,
    receiverLocation?.longitude,
  ]);

  if (!center) {
    return (
      <div
        style={{
          height: "300px",
          width: "100%",
          borderRadius: "12px",
          background: "rgba(255,255,255,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "rgba(255,255,255,0.9)",
          fontWeight: "500",
          textShadow: "0 2px 4px rgba(0,0,0,0.5)",
        }}
      >
        Location data not available
      </div>
    );
  }

  // Don't render map until component is mounted to avoid Leaflet errors
  if (!isMounted) {
    return (
      <div
        style={{
          height: "350px",
          width: "100%",
          borderRadius: "12px",
          background: "rgba(255,255,255,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "rgba(255,255,255,0.9)",
          fontWeight: "500",
        }}
      >
        Loading map...
      </div>
    );
  }

  // Always render wrapper div with ref for Intersection Observer
  return (
    <div ref={mapRef} style={{ marginBottom: "15px", position: "relative" }}>
      {!isVisible ? (
        // Show placeholder until map is visible (lazy loading)
        <div
          style={{
            height: "350px",
            width: "100%",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "rgba(255,255,255,0.9)",
            fontWeight: "500",
          }}
        >
          Loading map...
        </div>
      ) : tileError ? (
        // Show error fallback if tiles fail to load - non-blocking
        <div
          style={{
            height: "350px",
            width: "100%",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.1)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "rgba(255,255,255,0.9)",
            fontWeight: "500",
            padding: "20px",
            textAlign: "center",
          }}
        >
          <div style={{ marginBottom: "10px", fontSize: "24px" }}>🗺️</div>
          <div style={{ marginBottom: "5px", fontWeight: "600" }}>Map preview unavailable</div>
          <div style={{ fontSize: "14px", opacity: 0.8, marginTop: "10px" }}>
            {donorLocation && (
              <div>
                Donor: {donorLocation.latitude.toFixed(6)}, {donorLocation.longitude.toFixed(6)}
              </div>
            )}
            {receiverLocation && (
              <div>
                Receiver: {receiverLocation.latitude.toFixed(6)}, {receiverLocation.longitude.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      ) : (
        // Render actual map
        <MapContainer
          key={mapKey}
          center={center}
          zoom={zoom}
          style={{ height: "350px", width: "100%", borderRadius: "12px", zIndex: 0 }}
          scrollWheelZoom={true}
          whenReady={() => {
            // Map is ready
          }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            subdomains="abcd"
            maxZoom={19}
            eventHandlers={{
              tileerror: handleTileError,
            }}
            errorTileUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Crect fill='%23f0f0f0' width='256' height='256'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999' font-family='Arial' font-size='14'%3EMap tile unavailable%3C/text%3E%3C/svg%3E"
          />

          {donorLocation && donorLocation.latitude && donorLocation.longitude && (
            <Marker 
              key={`donor-${donorLocation.latitude}-${donorLocation.longitude}`}
              position={[donorLocation.latitude, donorLocation.longitude]}
              icon={customIcon}
            >
              <Popup>
                <div style={{ fontWeight: "600", color: "#2ecc71" }}>
                  📍 Donor Location
                </div>
                <div style={{ fontSize: "12px", marginTop: "4px", color: "#34495e" }}>
                  {donorLocation.latitude.toFixed(6)}, {donorLocation.longitude.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}

          {receiverLocation && receiverLocation.latitude && receiverLocation.longitude && (
            <Marker 
              key={`receiver-${receiverLocation.latitude}-${receiverLocation.longitude}`}
              position={[receiverLocation.latitude, receiverLocation.longitude]}
              icon={customIcon}
            >
              <Popup>
                <div style={{ fontWeight: "600", color: "#3498db" }}>
                  🏠 Receiver Location
                </div>
                <div style={{ fontSize: "12px", marginTop: "4px", color: "#34495e" }}>
                  {receiverLocation.latitude.toFixed(6)}, {receiverLocation.longitude.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      )}
    </div>
  );
});

export default MapView;
