import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import '../style/EditPlan.css';
import logo from "../assets/logo.png";
import name from "../assets/name.png";

const EditPlan = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const plan = state?.plan;

  // Redirect to plans page if no plan data is passed
  useEffect(() => {
    if (!plan) {
      navigate('/admin/plan');
    }
  }, [plan, navigate]);

  const [formData, setFormData] = useState({
    planName: "", // ADDED: For admin consistency
    planType: "prepaid", // ADDED: Allow changing plan type
    price: "",
    dataLimit: "",
    callLimit: "",
    smsLimit: "", // ADDED: For admin consistency
    validity: ""
  });

  // Initialize form data when plan is loaded
  useEffect(() => {
    if (plan) {
      setFormData({
        planName: plan.planName || "", // Initialize with existing or empty string
        planType: plan.planType || "prepaid",
        price: plan.price || "",
        dataLimit: plan.dataLimit || "",
        callLimit: plan.callLimit || "",
        smsLimit: plan.smsLimit || "", // Initialize with existing or empty string
        validity: plan.validity || ""
      });
    }
  }, [plan]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Helper function to handle number or "Unlimited" string
    const parseLimit = (limit) => {
      const value = String(limit).trim();
      // Keep "Unlimited" as a string, otherwise try to parse as an integer
      if (value.toLowerCase() === 'unlimited') {
        return 'Unlimited';
      }
      return isNaN(value) ? value : parseInt(value, 10);
    };

    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      dataLimit: parseLimit(formData.dataLimit),
      callLimit: parseLimit(formData.callLimit),
      smsLimit: parseInt(formData.smsLimit, 10),
      validity: parseInt(formData.validity, 10)
    };

    try {
      const res = await fetch(`http://localhost:5000/plans/${plan._id.$oid || plan._id}`, { // Handle both $oid and simple string IDs
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Plan updated successfully");
        navigate('/admin/plan');
      } else {
        const errorData = await res.json().catch(() => ({ message: "Failed to update plan" }));
        alert(`Failed to update plan: ${errorData.message || res.statusText}`);
      }
    } catch (error) {
      console.error("Error updating plan:", error);
      alert("Something went wrong");
    }
  };

  if (!plan) {
    return null; // Don't render anything while redirecting
  }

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
            placeholder="e.g., Premium Monthly"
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
            step="0.01"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <label>Data Limit (GB or "Unlimited")</label>
          <input
            type="text" // FIXED: Allows "Unlimited" string
            name="dataLimit"
            value={formData.dataLimit}
            onChange={handleChange}
            required
          />

          <label>Call Limit (Minutes or "Unlimited")</label>
          <input
            type="text" // FIXED: Allows "Unlimited" string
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

          <button id="plan-button" type="submit">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

export default EditPlan;