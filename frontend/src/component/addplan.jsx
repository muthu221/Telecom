import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../style/EditPlan.css';
import logo from "../assets/logo.png";
import name from "../assets/name.png";

const AddPlan = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    planName: "", // ADDED: Plan name is required for the user-facing component
    planType: "prepaid",
    price: "",
    dataLimit: "", // Changed to empty string to allow "Unlimited"
    callLimit: "", // Changed to empty string to allow "Unlimited"
    smsLimit: "", // ADDED: SMS limit for completeness
    validity: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Minor validation/cleanup for limits before sending
    const payload = {
      ...formData,
      // Convert 'Unlimited' inputs to string or keep as numbers/strings
      dataLimit: isNaN(formData.dataLimit) ? formData.dataLimit : parseInt(formData.dataLimit, 10),
      callLimit: isNaN(formData.callLimit) ? formData.callLimit : parseInt(formData.callLimit, 10),
      smsLimit: parseInt(formData.smsLimit, 10),
      price: parseFloat(formData.price)
    };

    try {
      const res = await fetch(`http://localhost:5000/plans`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Plan added successfully");
        navigate('/admin/plan');
      } else {
        // Attempt to get a detailed error message from the backend
        const errorData = await res.json().catch(() => ({ message: "Failed to add plan" }));
        alert(`Failed to add plan: ${errorData.message || res.statusText}`);
      }
    } catch (error) {
      console.error("Error adding plan:", error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="edit-plan-container">
      <div className="header">
        <div>
          <img id="logo" src={logo} alt="logo" />
          <img id="name1" src={name} alt="name" />
        </div>
      </div>

      <div className="plan-details">
        <form className="edit-form" onSubmit={handleSubmit}>
        
          <label>Plan Name</label>
          <input
            type="text"
            name="planName"
            value={formData.planName}
            onChange={handleChange}
            placeholder="e.g., Premium Monthly, Basic Recharge"
            required
          />

          <label>Plan Type</label>
          <select
            name="planType"
            value={formData.planType}
            onChange={handleChange}
            required
          >
            <option value="prepaid">Prepaid</option>
            <option value="postpaid">Postpaid</option>
          </select>

          <label>Price (₹)</label>
          <input
            type="number"
            step="0.01" // Allows decimal points for pricing
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <label>Data Limit (GB or "Unlimited")</label>
          <input
            type="text" // Changed to text to allow "Unlimited" string
            name="dataLimit"
            value={formData.dataLimit}
            onChange={handleChange}
            required
          />

          <label>Call Limit (Minutes or "Unlimited")</label>
          <input
            type="text" // Changed to text to allow "Unlimited" string
            name="callLimit"
            value={formData.callLimit}
            onChange={handleChange}
            required
          />
          
          <label>SMS Limit (Messages)</label>
          <input
            type="number"
            name="smsLimit"
            value={formData.smsLimit}
            onChange={handleChange}
            required
          />

          <label>Validity (Days)</label>
          <input
            type="number"
            name="validity"
            value={formData.validity}
            onChange={handleChange}
            required
          />

          <button id="plan-button" type="submit">Add Plan</button>
        </form>
      </div>
    </div>
  );
};

export default AddPlan;