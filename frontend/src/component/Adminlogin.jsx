import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Login.css";
import logo from "../assets/logo.png";
import name from "../assets/name.png";
import login from "../assets/login.webp";

function Adminlogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("adminToken", data.token);
      alert("Login successful");
      navigate("/admin");
    } catch (err) {
      console.error("Login error:", err);
      alert("Server error. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container1">
      <div className="login-container">
        <div id="form1">
          <div className="logo">
            <img id="logo" src={logo} alt="Logo" />
            <img id="name" src={name} alt="Name" />
          </div>

          <form id="hi" onSubmit={handleSubmit}>
            <div id="at">
              <input
                id="username"
                type="text"
                placeholder="Enter Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <input
                id="password"
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" id="hello" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>

        <div id="img">
          <img id="bg" src={login} alt="Background" />
        </div>
      </div>
    </div>
  );
}

export default Adminlogin;
