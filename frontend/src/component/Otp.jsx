import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../style/Login.css";
import logo from "../assets/logo.png";
import name from "../assets/name.png";
import login from "../assets/login.webp";

const Otp = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const phone = location.state?.phone;
  const email = location.state?.email;

  // Verify OTP
  const handleVerify = async (e) => {
    e.preventDefault();

    if (!email) {
      alert("Email missing. Please login again.");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        alert("Server error. Try again.");
        return;
      }

      if (response.ok && data.token) {
        // Store JWT & user info
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", data.user?.email || email);
        localStorage.setItem("phone", data.user?.phoneNumber || phone);
        localStorage.setItem("tokenExpiry", Date.now() + 60 * 60 * 1000); // 1 hour

        alert("OTP verified successfully!");
        navigate("/home");
      } else {
        alert(data.message || "Invalid OTP");
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
      alert("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="login-container1">
      <div className="login-container">
        <div id="form1">
          <div className="logo">
            <img id="logo" src={logo} alt="Skywave Telecom Logo" />
            <img id="name" src={name} alt="Skywave Telecom Name" />
          </div>
          <form id="hi" onSubmit={handleVerify}>
            <div id="at">
              <input
                id="username"
                type="text"
                placeholder="Enter your OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button type="submit" id="hello">
              Verify
            </button>
          </form>
        </div>
        <div id="img">
          <img id="bg" src={login} alt="Background" />
        </div>
      </div>
    </div>
  );
};

export default Otp;
