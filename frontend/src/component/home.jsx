import React, { useState, useEffect } from 'react'; // ADDED: React hooks
import axios from 'axios'; // ADDED: axios for API calls
import { toast } from 'react-toastify'; // ADDED: toast for notifications
import { useNavigate } from 'react-router-dom'; // ADDED: useNavigate for routing
import "../style/global.css"; // ✅ keep this import

import { Button } from "./ui/button"; 
import { Card } from "./ui/card"; 
import { Badge } from "./ui/badge"; 
import { Progress } from "./ui/progress"; 
import {
  Bell,
  Settings,
  Phone,
  Wifi,
  MessageSquare,
  Calendar,
  DollarSign,
  Check,
  Smartphone,
  CreditCard,
  FileText,
  LogOut,
} from "lucide-react";

import "../style/home.css"; // Assuming this is the correct style import for the new design
// import "../styles/globals.css"; // Removed the old design's global style import

// --- REMOVED HARDCODED DATA BLOCKS (currentPlan, usage, prepaidPlans, postpaidPlans) ---

// The new component name should remain the one you want to export.
export default function home() { 
  // --- START: LOGIC FROM OLD HOME PAGE FILE ---
  const [selected, setSelected] = useState('prepaid');
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [daysLeft, setDaysLeft] = useState(null);
  const [userPhone, setUserPhone] = useState(null);
  const [userName, setUserName] = useState('User'); // Added a state for user name (was hardcoded)

  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, []);

  const fetchUserData = async (phone) => {
    try {
      const response = await axios.get(`http://localhost:5000/user/${phone}`);
      const user = response.data;
      
      // Assuming the user object has a 'name' field for the greeting
      setUserName(user.name || 'User'); 

      if (user.plan) {
        setCurrentPlan({
            ...user.plan,
            // Calculate usage percentage for the new UI's progress bars
            callsUsedPercent: (user.plan.callsUsed / user.plan.callLimit) * 100,
            dataUsedPercent: (user.plan.dataUsed / user.plan.dataLimit) * 100,
            smsUsedPercent: (user.plan.smsUsed / user.plan.smsLimit) * 100,
        });
        
        if (user.end_date) {
          const today = new Date();
          const endDate = new Date(user.end_date);
          const diffTime = endDate - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysLeft(diffDays > 0 ? diffDays : 0);
        }
      } else {
        setCurrentPlan(null);
        setDaysLeft(null);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  // Fetch user phone and data
  useEffect(() => {
    const phone = localStorage.getItem('phone');
    if (phone) {
      setUserPhone(phone);
      fetchUserData(phone);
    }
  }, []);

  // Fetch plans whenever selected type changes
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/plans/${selected}`);
        setPlans(response.data);
      } catch (error) {
        console.error('Error fetching plans:', error);
      }
    };
    fetchPlans();
  }, [selected]);
  
  // LOGIC for planStatus is not directly used in the new UI, but the currentPlan data is.
  // I will adapt the currentPlan data to fit the new UI.
  
  // Razorpay options generator, handleBuyPlan, handlePostpaidPlanClick, handlePrepaidPlanClick, handleLogout
  // (All large functions are copied directly as they contain core logic)

  // Razorpay options generator
  const generateRazorpayOptions = (order, planId, onSuccess) => ({
    key: "rzp_test_ymKjLbHkZHClda",
    amount: order.amount,
    currency: order.currency,
    name: "Telecom Recharge",
    description: "Plan Payment",
    order_id: order.id,
    handler: async function (response) {
      const verifyRes = await axios.post("http://localhost:5000/api/payment/verify", {
        response,
        planId,
        phone: userPhone,
        name: userName
      });

      if (verifyRes.data.success) {
        toast.success("Payment successful!");
        if (onSuccess) onSuccess();
        else fetchUserData(userPhone);
      } else {
        toast.error("Payment verification failed.");
      }
    },
    prefill: { contact: userPhone },
    theme: { color: "#5f6fff" },
    modal: { ondismiss: () => toast.info("Payment window closed.") }
  });

  const handleBuyPlan = async (planId) => {
    try {
      const res = await axios.post("http://localhost:5000/payment/create-order", {
        planId,
        phone: userPhone
      });

      if (res.data.success) {
        const razor = new window.Razorpay(
          generateRazorpayOptions(res.data.order, planId, async () => {
            if (currentPlan?.planType === 'postpaid' && currentPlan._id === planId) {
              try {
                const renewRes = await axios.put("http://localhost:5000/api/user/renew-postpaid", {
                  phone: userPhone,
                  planId
                });
                if (renewRes.data.success) {
                  toast.success("Postpaid plan renewed successfully!");
                  fetchUserData(userPhone);
                } else toast.error("Postpaid renewal failed.");
              } catch (err) {
                console.error(err);
                toast.error("Error renewing postpaid plan.");
              }
            } else fetchUserData(userPhone);
          })
        );
        razor.open();
      } else toast.error(res.data.message || "Order creation failed");
    } catch (error) {
      console.error(error);
      toast.error("Payment initiation error");
    }
  };

  // Postpaid plan click handler
 const handlePostpaidPlanClick = async (selectedPlan) => {
  if (!userPhone) return;

  // Case 1: Current plan is postpaid — must pay old one first
  if (currentPlan?.planType === "postpaid") {
    const confirmSwitch = window.confirm(
      "You have an active postpaid plan. You must clear your current bill before switching."
    );
    if (!confirmSwitch) return;

    try {
      // 1️⃣ Pay current postpaid bill
      const order = await axios.post("http://localhost:5000/payment/create-order", {
        planId: currentPlan._id,
        phone: userPhone,
      });

      if (order.data.success) {
        const razor = new window.Razorpay({
          ...generateRazorpayOptions(order.data.order, currentPlan._id),
          handler: async (response) => {
            const verify = await axios.post("http://localhost:5000/api/payment/verify", {
              response,
              planId: currentPlan._id,
              phone: userPhone,
              name: userName,
            });

            if (!verify.data.success) {
              toast.error("Failed to verify current postpaid bill payment.");
              return;
            }

            // 2️⃣ After payment, switch to new postpaid plan (no payment)
            const update = await axios.put("http://localhost:5000/api/user/update-plan", {
              phone: userPhone,
              planId: selectedPlan._id,
              planType: "postpaid",
            });

            if (update.data.success) {
              toast.success("Switched to new postpaid plan successfully!");
              fetchUserData(userPhone);
            } else {
              toast.error("Failed to update new postpaid plan.");
            }
          },
        });
        razor.open();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error during postpaid switch payment.");
    }

    return;
  }

  // Case 2: Current plan is prepaid — assign postpaid plan directly (no payment)
  try {
    const update = await axios.put("http://localhost:5000/api/user/update-plan", {
      phone: userPhone,
      planId: selectedPlan._id,
      planType: "postpaid",
    });

    if (update.data.success) {
      toast.success("Switched to postpaid plan successfully!");
      fetchUserData(userPhone);
    } else {
      toast.error(update.data.message || "Failed to assign postpaid plan.");
    }
  } catch (err) {
    console.error(err);
    toast.error("Error switching to postpaid plan.");
  }
};


  const handlePrepaidPlanClick = async (newPlanId) => {
  if (!userPhone) return;

  // Case 1: User currently has a postpaid plan
  if (currentPlan?.planType === "postpaid") {
    const confirmSwitch = window.confirm(
      "You currently have an active postpaid plan. You must pay the current bill first before switching to prepaid. Continue?"
    );
    if (!confirmSwitch) return;

    try {
      // 1️⃣ Pay current postpaid bill first
      const currentOrder = await axios.post("http://localhost:5000/payment/create-order", {
        planId: currentPlan._id,
        phone: userPhone,
      });

      if (currentOrder.data.success) {
        const razor1 = new window.Razorpay({
          ...generateRazorpayOptions(currentOrder.data.order, currentPlan._id),
          handler: async (response) => {
            // Verify postpaid payment
            const verifyRes = await axios.post("http://localhost:5000/api/payment/verify", {
              response,
              planId: currentPlan._id,
              phone: userPhone,
              name: userName,
            });

            if (!verifyRes.data.success) {
              toast.error("Postpaid payment verification failed.");
              return;
            }

            toast.success("Postpaid bill paid successfully!");

            // 2️⃣ Now pay for the new prepaid plan
            const newOrder = await axios.post("http://localhost:5000/payment/create-order", {
              planId: newPlanId, // ✅ Send the new plan ID
              phone: userPhone,
            });

            if (newOrder.data.success) {
              const razor2 = new window.Razorpay({
                ...generateRazorpayOptions(newOrder.data.order, newPlanId),
                handler: async (response) => {
                  const verifyNew = await axios.post("http://localhost:5000/api/payment/verify", {
                    response,
                    planId: newPlanId,
                    phone: userPhone,
                    
                  });

                  if (verifyNew.data.success) {
                    toast.success("Switched to prepaid plan successfully!");
                    fetchUserData(userPhone);
                  } else {
                    toast.error("Failed to verify prepaid plan payment.");
                  }
                },
              });
              razor2.open();
            }
          },
        });
        razor1.open();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error while processing payment switch.");
    }

    return;
  }

  // Case 2: Current plan is prepaid — directly pay for the new one
  try {
    const order = await axios.post("http://localhost:5000/payment/create-order", {
      planId: newPlanId,
      phone: userPhone,
    });

    if (order.data.success) {
      const razor = new window.Razorpay(
        generateRazorpayOptions(order.data.order, newPlanId, async () => {
          toast.success("Prepaid plan activated successfully!");
          fetchUserData(userPhone);
        })
      );
      razor.open();
    } else {
      toast.error(order.data.message || "Failed to create prepaid order.");
    }
  } catch (err) {
    console.error(err);
    toast.error("Error creating prepaid order.");
  }
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("phone");
    navigate("/login");
  };
  // --- END: LOGIC FROM OLD HOME PAGE FILE ---
  
  // Helper to safely get plan values for UI
  const planData = currentPlan || {};
  // MODIFIED: Use planName property for the active plan
  const currentPlanName = planData.planName || 'No Active Plan'; 
  const currentPlanType = planData.planType === 'postpaid' ? 'Postpaid' : (planData.planType === 'prepaid' ? 'Prepaid' : 'N/A');
  const currentPlanStatus = planData.planId ? 'Active' : 'Inactive';
  // NOTE: Assuming the backend correctly sets numeric limits. Using 0 for safety.
  const dataLimit = planData.dataLimit === 'Unlimited' ? 'Unlimited' : (planData.dataLimit || 0);
  const callsLimit = planData.callLimit === 'Unlimited' ? 'Unlimited' : (planData.callLimit || 0);
  // Assuming SMS limit is always numeric or can be defaulted to 0 if not present
  const smsLimit = planData.smsLimit || 0; 
  
  // Safely compute percentage and used/total
  const getUsageData = (type) => {
    let used = 0, total = 0, unit = '';
    if (currentPlan) {
      if (type === 'calls') {
        used = currentPlan.callsUsed || 0;
        total = callsLimit === 'Unlimited' ? Infinity : callsLimit;
        unit = 'minutes';
      } else if (type === 'data') {
        used = currentPlan.dataUsed || 0;
        total = dataLimit === 'Unlimited' ? Infinity : dataLimit;
        unit = 'GB';
      } else if (type === 'sms') {
        used = currentPlan.smsUsed || 0;
        total = smsLimit;
        unit = 'messages';
      }
    }
    
    let displayTotal = total === Infinity ? 'Unlimited' : total;
    let percent = 0;
    
    if (total === Infinity) {
        percent = 0; // Or a symbolic value if needed. Setting to 0 so the bar doesn't fill up.
    } else if (total > 0) {
        percent = (used / total) * 100;
    }
    
    return { used, total: displayTotal, unit, percent: Math.round(percent) };
  };
  
  const usageCalls = getUsageData('calls');
  const usageData = getUsageData('data');
  const usageSms = getUsageData('sms');
  
  
  // Maps fetched plans to the format required by the UI
  const displayPlans = plans.map(plan => ({
    name: plan.planName, // ✅ CORRECT: Using the new planName field
    price: `₹${plan.price}`,
    duration: plan.planType === 'postpaid' ? 'per month' : `${plan.validity} days`,
    features: [
      // Check for Unlimited and format the string accordingly
      `${plan.callLimit === 'Unlimited' ? 'Unlimited' : plan.callLimit} min calls`,
      `${plan.dataLimit === 'Unlimited' ? 'Unlimited' : plan.dataLimit} GB data`,
      `${plan.smsLimit || 0} SMS`, // Defaulting SMS limit to 0 if not present
      ...(plan.features || []), // Include any extra features from the DB
    ],
    popular: plan.popular, // Assuming the backend returns a 'popular' field
    // NOTE: MongoDB IDs are complex objects, checking equality on the whole object might fail. 
    // We assume the stored ID on the user object is the string representation or the plan ID in the plans array is the string.
    // For safety, assuming the plan._id can be compared as a string here.
    current: currentPlan && currentPlan._id === plan._id, 
    planType: plan.planType,
    _id: plan._id,
    // Add any other fields required for mapping
  }));
  
  // --- START: NEW UI (MODIFIED TO USE DYNAMIC DATA) ---
  return (
    <div className="min-h-screen">
      {/* Gradient Background (No change, as it's UI/style) */}
      <div className="fixed inset-0 z-negative">
        <div className="absolute bg-blob bg-blob-blue animate-blob" style={{ top: '0', right: '0' }} />
        <div className="absolute bg-blob bg-blob-purple animate-blob animation-delay-2s" style={{ bottom: '0', left: '0' }} />
      </div>
      <div className="home-page">
        {/* Header */}
        <header className="home-header-bar">
          <div className="container flex items-center justify-between py-4">
            <div className="flex items-center gap-2">
              <div className="home-logo-box">
                <span>SW</span>
              </div>
              <div>
                <h1 className="text-lg">Sky Wave Telecom</h1>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="icon-md" />
                <span className="home-notification-dot" />
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="icon-md" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="text-right hidden md-block">
                  {/* DYNAMIC: User Name */}
                  <div className="text-sm">{userName}</div> 
                  {/* DYNAMIC: User Phone */}
                  <div className="text-sm text-muted" style={{ fontSize: '0.75rem' }}>{userPhone || '+1 (555) XXX-XXXX'}</div>
                </div>
                <div className="home-user-circle">
                  {/* DYNAMIC: User Initials */}
                  {(userName || 'JD').slice(0, 2).toUpperCase()} 
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout}> {/* ATTACHED: handleLogout */}
                <LogOut className="icon-md" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container py-8" style={{ marginTop: '4rem' }}>
          {/* Welcome Section */}
          <div className="mb-8">
            {/* DYNAMIC: User Name */}
            <h1 className="text-3xl mb-2">Welcome back, {userName}!</h1> 
            <p className="text-muted">
              Manage your plan, track usage, and explore new offers.
            </p>
          </div>

          {/* Current Plan Card */}
          {currentPlan ? ( // Render if there's an active plan
              <div className="home-active-plan-card">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      {/* DYNAMIC: Plan Name (Using currentPlanName derived from planData.planName) */}
                      <h2 className="text-2xl text-white">{currentPlanName}</h2> 
                      {/* DYNAMIC: Plan Type */}
                      <Badge variant="outline">{currentPlanType}</Badge>
                      {/* DYNAMIC: Plan Status */}
                      
                    </div>
                    <p style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Your current active plan</p>
                  </div>
                  <Smartphone className="icon-xl" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                </div>

                <div className="grid md-grid-cols-4 gap-6">
                  {/* Validity */}
                  <div className="home-planstat-box">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="icon-md" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Validity</span>
                    </div>
                    {/* DYNAMIC: End Date */}
                    
                    {/* DYNAMIC: Days Left */}
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>
                      {daysLeft !== null ? `${daysLeft} days left` : 'Calculating...'}
                    </p>
                  </div>

                  {/* Amount / Billing Date */}
                  <div className="home-planstat-box">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="icon-md" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Amount</span>
                    </div>
                    {/* DYNAMIC: Price */}
                    <p className="text-xl text-white">₹{planData.price}</p>
                    {/* DYNAMIC: Plan Type */}
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>
                        {currentPlanType} Billing
                    </p>
                  </div>

                  {/* Calls Usage */}
                  <div className="home-planstat-box">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="icon-md" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Calls</span>
                    </div>
                    {/* DYNAMIC: Calls Used/Total */}
                    <p className="text-xl text-white">
                      {usageCalls.used}/{usageCalls.total}
                    </p>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>{usageCalls.unit}</p>
                  </div>

                  {/* Data Usage */}
                  <div className="home-planstat-box">
                    <div className="flex items-center gap-2 mb-2">
                      <Wifi className="icon-md" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Data</span>
                    </div>
                    {/* DYNAMIC: Data Used/Total */}
                    <p className="text-xl text-white">
                      {usageData.used}/{usageData.total}
                    </p>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>{usageData.unit}</p>
                  </div>
                </div>
              </div>
          ) : (
              <div className="home-active-plan-card">
                  <h2 className="text-2xl text-white mb-2">No Active Plan</h2>
                  <p style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Please select a plan below to get started.</p>
              </div>
          )}

          {/* Usage Details */}
          <div className="grid md-grid-cols-3 gap-6 mb-8">
            {/* Calls Usage Card */}
            <Card className="p-6 opacity-80 backdrop-blur">
              <div className="flex items-center gap-3 mb-4">
                <div className="home-usage-iconbox gradient-blue-purple">
                  <Phone className="icon-md" />
                </div>
                <div>
                  <h3>Voice Calls</h3>
                  <p className="text-sm text-muted">
                    {/* DYNAMIC: Calls Used/Total */}
                    {usageCalls.used} of {usageCalls.total} {usageCalls.unit}
                  </p>
                </div>
              </div>
              {/* DYNAMIC: Calls Progress */}
              <Progress value={usageCalls.percent} className="mb-2" />
              <p className="text-sm text-muted">
                {usageCalls.percent}% used
              </p>
            </Card>

            {/* Data Usage Card */}
            <Card className="p-6 opacity-80 backdrop-blur">
              <div className="flex items-center gap-3 mb-4">
                <div className="home-usage-iconbox" style={{ background: 'linear-gradient(to bottom right, #a855f7, #9333ea)' }}>
                  <Wifi className="icon-md" />
                </div>
                <div>
                  <h3>Mobile Data</h3>
                  <p className="text-sm text-muted">
                    {/* DYNAMIC: Data Used/Total */}
                    {usageData.used} of {usageData.total} {usageData.unit}
                  </p>
                </div>
              </div>
              {/* DYNAMIC: Data Progress */}
              <Progress value={usageData.percent} className="mb-2" />
              <p className="text-sm text-muted">
                {usageData.percent}% used
              </p>
            </Card>

            {/* SMS Usage Card */}
            <Card className="p-6 opacity-80 backdrop-blur">
              <div className="flex items-center gap-3 mb-4">
                <div className="home-usage-iconbox gradient-green">
                  <MessageSquare className="icon-md" />
                </div>
                <div>
                  <h3>SMS</h3>
                  <p className="text-sm text-muted">
                    {/* DYNAMIC: SMS Used/Total */}
                    {usageSms.used} of {usageSms.total} {usageSms.unit}
                  </p>
                </div>
              </div>
              {/* DYNAMIC: SMS Progress */}
              <Progress value={usageSms.percent} className="mb-2" />
              <p className="text-sm text-muted">
                {usageSms.percent}% used
              </p>
            </Card>
          </div>
          
          {/* Toggle Buttons (Hardcode from old logic) */}
          <div className='home-toggle-buttons mb-8'>
            <button
              className={`home-toggle-btn ${selected === 'prepaid' ? 'selected' : ''}`}
              onClick={() => setSelected('prepaid')}
            >
              Prepaid Plans
            </button>
            <button
              className={`home-toggle-btn ${selected === 'postpaid' ? 'selected' : ''}`}
              onClick={() => setSelected('postpaid')}
            >
              Postpaid Plans
            </button>
          </div>


          {/* Dynamic Plans Section */}
          <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  {/* DYNAMIC: Plan Type Header */}
                  <h2 className="text-2xl mb-1">{selected === 'prepaid' ? 'Prepaid Plans' : 'Postpaid Plans'}</h2>
                  <p className="text-muted">
                      {selected === 'prepaid' ? 'Pay as you go, no commitment required' : 'Monthly billing with more benefits'}
                  </p>
                </div>
                <Badge variant={selected === 'prepaid' ? 'green' : 'gradient'}>
                  {selected === 'prepaid' ? 'No Contract' : 'Monthly Billing'}
                </Badge>
              </div>

              <div className="grid md-grid-cols-3 gap-6">
                {displayPlans.length === 0 ? (
                    <div className="text-center col-span-3 text-lg text-muted">Loading plans or no {selected} plans available.</div>
                ) : (
                  displayPlans
                    .map((plan) => (
                      <div
                        key={plan._id}
                        className={`home-plan-selector-card ${
                            plan.current
                              ? 'home-plan-active'
                              : plan.popular
                              ? 'home-plan-highlighted'
                              : ''
                        }`}
                      >
                        {(plan.current || (plan.popular && plan.planType !== 'prepaid')) && ( // Display Current/Popular badge
                          <div className="home-plan-label">
                              <Badge variant={plan.current ? 'green' : 'gradient'}>
                                  {plan.current ? 'Current Plan' : 'Popular'}
                              </Badge>
                          </div>
                        )}
  
                        <div className="text-center mb-6">
                          <h3 className="text-xl mb-2">{plan.name}</h3>
                          <div className="flex items-baseline justify-center gap-1 mb-1">
                            <span className="text-3xl font-semibold">{plan.price}</span>
                            <span className="text-muted">/{plan.duration}</span>
                          </div>
                        </div>
  
                        <div className="space-y-3 mb-6">
                          {plan.features.map((feature, fIndex) => (
                            <div key={fIndex} className="flex items-start gap-2">
                              <Check className="icon-md text-white" style={{ color: '#22c55e', marginTop: '0.125rem' }} />
                              <span className="text-sm">{feature}</span>
                            </div>
                          ))}
                        </div>
  
                        <Button
                          className="w-full"
                          variant={plan.current ? 'green' : plan.popular ? 'primary' : 'outline'}
                          disabled={plan.current}
                          onClick={() => 
                              plan.planType === 'prepaid' 
                                ? handlePrepaidPlanClick(plan._id)
                                : handlePostpaidPlanClick(plan)
                          }
                        >
                          {plan.current 
                              ? "Active Plan" 
                              : plan.planType === 'postpaid' 
                              ? (currentPlan?.planType === 'postpaid' ? 'Switch Plan' : 'Select Plan')
                              : 'Recharge Now'
                          }
                        </Button>
                      </div>
                    ))
                )}
              </div>
          </div>

          {/* Quick Actions (Left as hardcoded as requested) */}
          <div className="grid md-grid-cols-4 gap-4">
            <Card className="home-quickaction-card">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="home-quickaction-iconbox gradient-blue-purple">
                  <FileText className="icon-lg" />
                </div>
                <div>
                  <h4>View Bills</h4>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Check billing history</p>
                </div>
              </div>
            </Card>

            <Card className="home-quickaction-card">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="home-quickaction-iconbox gradient-green">
                  <CreditCard className="icon-lg" />
                </div>
                <div>
                  <h4>Recharge</h4>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Add balance now</p>
                </div>
              </div>
            </Card>

            <Card className="home-quickaction-card">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="home-quickaction-iconbox gradient-purple-pink">
                  <Phone className="icon-lg" />
                </div>
                <div>
                  <h4>Support</h4>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Get help 24/7</p>
                </div>
              </div>
            </Card>

            <Card className="home-quickaction-card">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="home-quickaction-iconbox gradient-orange">
                  <Settings className="icon-lg" />
                </div>
                <div>
                  <h4>Settings</h4>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Manage account</p>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}