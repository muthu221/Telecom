import React, { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle, Copy } from "lucide-react";
import { useNavigate } from "react-router-dom";

// ---------- BACKEND URL ----------
const API_URL = "http://localhost:5000"; // Update if deployed

// ---------- STYLES ----------
const styles = {
  wrapper: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,51,234,0.1))",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
    fontFamily: "Inter, sans-serif",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "1rem",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
    padding: "2.5rem",
    textAlign: "center",
    width: "100%",
    maxWidth: "400px",
    transition: "all 0.3s ease",
  },
  cardHover: {
    transform: "scale(1.03)",
  },
  input: {
    width: "100%",
    padding: "0.75rem",
    borderRadius: "0.5rem",
    border: "1px solid #d1d5db",
    marginBottom: "1rem",
    fontSize: "1rem",
    transition: "all 0.3s ease",
  },
  btnGradient: {
    background: "linear-gradient(to right, #2563eb, #9333ea)",
    color: "white",
    padding: "0.75rem 2rem",
    borderRadius: "0.5rem",
    fontWeight: "600",
    fontSize: "1rem",
    transition: "all 0.3s ease",
    border: "none",
    width: "100%",
    cursor: "pointer",
  },
  btnHover: {
    opacity: "0.9",
    transform: "scale(1.02)",
  },
  grayText: { color: "#6b7280" },
  primaryBlue: "#2563eb",
  primaryPurple: "#9333ea",
  successEmerald: "#10b981",
};

// ---------- MAIN COMPONENT ----------
export default function Signup() {
  const [step, setStep] = useState("signup");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [user, setUser] = useState(null);

  // Save name in localStorage (for create-user later)
  useEffect(() => {
    if (name) localStorage.setItem("signupName", name);
  }, [name]);

  // ---------- SIGNUP ----------
  const handleSignup = async () => {
    if (!email || !name) return alert("Please enter your name and email");
    try {
      await axios.post(`${API_URL}/signup`, { email });
      alert("OTP sent successfully to your email!");
      setStep("otp");
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  // ---------- VERIFY OTP ----------
  const handleVerifyOtp = async () => {
    if (!otp) return alert("Enter the OTP");
    try {
      const res = await axios.post(`${API_URL}/auth/verify-otp`, { email, otp });
      alert(res.data.message || "OTP Verified Successfully!");
      setUser(res.data.user);
      setStep("success");
    } catch (err) {
      alert(err.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <div style={styles.wrapper}>
      {step === "signup" && (
        <div style={styles.card}>
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: "700",
              color: styles.primaryBlue,
              marginBottom: "1rem",
            }}
          >
            Skywave Signup
          </h2>
          <input
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />
          <input
            placeholder="Enter your email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
          <button
            style={styles.btnGradient}
            onMouseEnter={(e) =>
              Object.assign(e.target.style, styles.btnHover)
            }
            onMouseLeave={(e) =>
              Object.assign(e.target.style, styles.btnGradient)
            }
            onClick={handleSignup}
          >
            Send OTP
          </button>
        </div>
      )}

      {step === "otp" && (
        <div style={styles.card}>
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: "700",
              color: styles.primaryPurple,
              marginBottom: "1rem",
            }}
          >
            Verify OTP
          </h2>
          <p style={{ ...styles.grayText, marginBottom: "1.5rem" }}>
            We’ve sent a 6-digit OTP to <b>{email}</b>
          </p>
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            style={styles.input}
            maxLength="6"
          />
          <button
            style={styles.btnGradient}
            onMouseEnter={(e) =>
              Object.assign(e.target.style, styles.btnHover)
            }
            onMouseLeave={(e) =>
              Object.assign(e.target.style, styles.btnGradient)
            }
            onClick={handleVerifyOtp}
          >
            Verify OTP
          </button>
        </div>
      )}

      {step === "success" && <SuccessScreen user={user} email={email} />}
    </div>
  );
}

// ---------- SUCCESS SCREEN ----------
function SuccessScreen({ user, email }) {
  const [copyMessage, setCopyMessage] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const createUser = async () => {
      try {
        const name = localStorage.getItem("signupName");
        const res = await axios.post(`${API_URL}/auth/create-user`, {
          name,
          email,
        });
        setCreatedUser(res.data.user);
        localStorage.setItem("authToken", res.data.token);
      } catch (err) {
        console.error("User creation error:", err);
      }
    };
    createUser();
  }, [email]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(createdUser?.phoneNumber || "N/A");
    setCopyMessage("Number copied!");
    setTimeout(() => setCopyMessage(null), 2000);
  };

  const cardStyle = { ...styles.card, ...(isHovered ? styles.cardHover : {}) };

  return (
    <div
      style={cardStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CheckCircle
        style={{
          margin: "0 auto 1.5rem",
          height: "4rem",
          width: "4rem",
          color: styles.successEmerald,
        }}
      />
      <h2
        style={{
          fontSize: "1.875rem",
          fontWeight: "700",
          marginBottom: "0.5rem",
          color: "#1f2937",
        }}
      >
        Welcome to Skywave!
      </h2>
      <p style={{ ...styles.grayText, marginBottom: "1.5rem" }}>
        Your account is now active,{" "}
        <b style={{ color: styles.primaryBlue }}>
          {createdUser?.name || user?.name || email}
        </b>
        .
      </p>

      {createdUser ? (
        <div
          style={{
            padding: "1rem",
            backgroundColor: "#f0f9ff",
            border: "1px solid #bae6fd",
            borderRadius: "0.75rem",
            marginBottom: "1.5rem",
          }}
        >
          <p style={{ color: "#0369a1", fontWeight: "500" }}>
            Your Skywave Number:
          </p>
          <div
            onClick={copyToClipboard}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                fontFamily: "monospace",
                color: styles.primaryBlue,
              }}
            >
              {createdUser.phoneNumber}
            </span>
            <Copy
              style={{
                height: "1.25rem",
                width: "1.25rem",
                color: "#9ca3af",
              }}
            />
          </div>
          {copyMessage && (
            <p
              style={{
                marginTop: "0.5rem",
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#059669",
              }}
            >
              {copyMessage}
            </p>
          )}
        </div>
      ) : (
        <p>Creating your account...</p>
      )}

      
      <button
        style={{
          ...styles.btnGradient,
          marginTop: "1rem",
        }}
        onClick={() => navigate("/")}
      >
        ← Back to Home
      </button>
    </div>
  );
}
