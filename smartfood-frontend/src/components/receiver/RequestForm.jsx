import React, { useState } from "react";
import { receiverAPI } from "../../services/api";
import { useUser } from "../../context/UserContext";
import "../../styles/glass.css";

export default function RequestForm({ onSuccess }) {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

      const requestData = {
        foodType: foodTypeWithQuantity,
        quantity: quantity, // Backend still receives numeric value
      };

      await receiverAPI.createRequest(requestData, user.id);
      e.target.reset();
      if (onSuccess) onSuccess();
      alert("Request created successfully!");
    } catch (err) {
      setError(err.message || "Failed to create request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-4">
      <h4 className="mb-3" style={{ color: "#2c3e50", fontWeight: "700", fontSize: "20px" }}>Create Food Request</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            name="foodType"
            className="glass-input w-100"
            placeholder="Food Type Needed (e.g., Rice, Bread, Vegetables)"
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
            Quantity Needed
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
            Specify how much food you need (e.g., "For 50 people" or "5 kg food").
          </div>
        </div>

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
          {loading ? "Creating..." : "Create Request"}
        </button>
      </form>
    </div>
  );
}





