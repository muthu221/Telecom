import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Login.css"; 
import logo from "../assets/logo.png";
import name from "../assets/name.png";
import loginImage from "../assets/login.webp"; 


const Login = () => {
    // CRITICAL CHANGE: Reverting state back to holding the phone number
    const [phone, setPhone] = useState("");
    const [errorMessage, setErrorMessage] = useState(""); 
    const [loading, setLoading] = useState(false); 
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage(""); 

        // Phone Number Validation
        if (!/^\d{10}$/.test(phone)) {
            setErrorMessage("Please enter a valid 10-digit phone number.");
            return;
        }

        setLoading(true);

        try {
            // API call sends the phone number
           const response = await fetch("http://localhost:5000/auth/send-otp", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone })
            });

            const data = await response.json();

            if (response.ok) {
                // SUCCESS: Server MUST return the user's email address and message
                if (data.email) {
                    setErrorMessage("");
                    // Navigate to OTP, passing both phone (for reference) and email (for verification)
                    navigate("/otp", { 
                        state: { 
                            phone: phone, 
                            email: data.email, 
                            message: data.message 
                        } 
                    });
                } else {
                    setErrorMessage(data.message || "OTP request succeeded, but email was not returned for verification.");
                }
            } else {
                // FAILURE: Display error message from the server
                setErrorMessage(data.message || "Login failed. Check your phone number.");
            }
        } catch (err) {
            setErrorMessage("Network error. Could not connect to the server.");
            console.error(err);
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

                    <form id='hi' onSubmit={handleSubmit}>

                        <div id="at">

                            <input

                                id='username'

                                type="tel"

                                placeholder="Enter your Phone No"

                                value={phone}

                                onChange={(e) => setPhone(e.target.value)}

                            />

                           
                    
                        </div>

                        <button type="submit" id="hello">Login</button>

                    </form>

                </div>

                <div id="img">

                    <img id="bg" src={loginImage} alt="Background" />

                </div>

            </div>

        </div>

    );
};


export default Login;