import React, { useState, useEffect } from "react";
import '../style/plan.css';
import logo from "../assets/logo.png";
import name from "../assets/name.png";
import { useNavigate } from 'react-router-dom';

function Plan() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [planType, setPlanType] = useState("prepaid");

  // Helper function to safely extract the ID, handling both string IDs and MongoDB $oid objects
  const getPlanId = (plan) => {
    if (plan && plan._id) {
      return typeof plan._id === 'object' && plan._id.$oid ? plan._id.$oid : plan._id;
    }
    return null;
  };

  // Helper function to correctly format Data and Call limits, especially for "Unlimited"
  const formatLimit = (limit, unit) => {
    const limitString = String(limit);
    if (limitString.toLowerCase() === 'unlimited') {
      return 'Unlimited';
    }
    // Handle 0 and other numerical limits
    return `${limitString} ${unit}`;
  };

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch(`http://localhost:5000/plans/${planType}`);
        const data = await response.json();
        setPlans(data);
      } catch (error) {
        console.error("Failed to fetch plans:", error);
      }
    };

    fetchPlans();
  }, [planType]);

  const handleDelete = async (plan) => {
    const id = getPlanId(plan); // Get the string ID
    if (!id) {
      alert("Invalid plan ID.");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/plans/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert("Plan deleted successfully");
        // Remove the deleted plan from UI state by filtering using the extracted ID
        setPlans(plans.filter(p => getPlanId(p) !== id));
      } else {
        alert("Failed to delete plan");
      }
    } catch (error) {
      console.error("Error deleting plan:", error);
      alert("Something went wrong while deleting");
    }
  };

  const handleEdit = (e, plan) => {
    e.preventDefault();
    navigate('/admin/editplan', { state: { plan } });
  };
  
  const handleAddPlan = (e) => {
    e.preventDefault();
    navigate('/admin/addplan');  
  };

  return (
    
    <div className="plan">
      <div className="header">
        <div>
          <img id="logo" src={logo} alt="logo" />
          <img id="name1" src={name} alt="name" />
        </div>
        <button id="add" onClick={(e) => handleAddPlan(e)}>ADD PLAN</button>
      </div>

      <div className="select-container">
        <select value={planType} onChange={(e) => setPlanType(e.target.value)}>
          <option value="prepaid">Prepaid</option>
          <option value="postpaid">Postpaid</option>
        </select>
      </div>

      <div className="card-container">
        {plans.map(plan => (
          <div key={getPlanId(plan)} className="card">
            <div className="card1">
              {/* Display Plan Name if available, otherwise default to Plan Type */}
              <p className="plan-name">{plan.planName || `${plan.planType.toUpperCase()} Plan`}</p> 
              <p>Cost: ₹{plan.price}</p>
              {/* Use formatLimit to correctly display "Unlimited" or numerical limits with units */}
              <p>Data: {formatLimit(plan.dataLimit, 'GB')}</p> 
              <p>Calls: {formatLimit(plan.callLimit, 'Mins')}</p> {/* ADDED: Call Limit */}
              
              <p>Validity: {plan.validity} Days</p>
              <div className="buttons">
                <button id="delete" onClick={() => handleDelete(plan)}>Delete</button> {/* Pass full plan object */}
                <button id="edit" onClick={(e) => handleEdit(e, plan)}>Edit</button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Plan;