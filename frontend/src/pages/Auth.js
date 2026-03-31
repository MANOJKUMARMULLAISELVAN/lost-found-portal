import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import "./Auth.css";

const Auth = () => {
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  
  // Login State
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  
  // Register State
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "", phone: "", gender: "male" });
  
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await login(loginForm);
      loginUser(data);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await register(registerForm);
      loginUser(data);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className={`auth-box ${isRightPanelActive ? "right-panel-active" : ""}`}>
        
        {/* Left Side Forms (Slides right) */}
        <div className="auth-forms-container">
          
          {/* Sign In Form */}
          <form className="auth-form sign-in-container" onSubmit={handleLoginSubmit}>
            <h2>Sign In to Portal</h2>
            <input 
              type="email" 
              className="neu-input" 
              placeholder="Email" 
              required 
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} 
            />
            <input 
              type="password" 
              className="neu-input" 
              placeholder="Password" 
              required 
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} 
            />
            <button type="submit" className="neu-btn primary">Login</button>
          </form>

          {/* Sign Up Form */}
          <form className="auth-form sign-up-container" onSubmit={handleRegisterSubmit}>
            <h2>Create Account</h2>
            <input 
              type="text" 
              className="neu-input" 
              placeholder="Full Name" 
              required 
              value={registerForm.name}
              onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} 
            />
            <input 
              type="email" 
              className="neu-input" 
              placeholder="Email" 
              required 
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} 
            />
            <input 
              type="tel" 
              className="neu-input" 
              placeholder="Phone Number (Optional)" 
              value={registerForm.phone}
              onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })} 
            />
            <select 
              className="neu-input" 
              value={registerForm.gender} 
              onChange={(e) => setRegisterForm({ ...registerForm, gender: e.target.value })}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <input 
              type="password" 
              className="neu-input" 
              placeholder="Password (Min 6)" 
              required 
              minLength={6}
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} 
            />
            <button type="submit" className="neu-btn primary">Sign Up</button>
          </form>

        </div>

        {/* Sliding Overlay Panel */}
        <div className="auth-overlay-container">
          <div className="auth-overlay">
            
            {/* Overlay Panel Left (Visible when Right Panel Active) */}
            <div className="overlay-panel overlay-left">
              <h1>Welcome Back!</h1>
              <p>To keep connected with us please login with your personal info.</p>
              <button 
                type="button" 
                className="ghost-btn" 
                onClick={() => setIsRightPanelActive(false)}
              >
                Sign In
              </button>
            </div>
            
            {/* Overlay Panel Right (Visible when Right Panel Inactive) */}
            <div className="overlay-panel overlay-right">
              <h1>Hello, Friend!</h1>
              <p>Enter your personal details and start your journey with the Lost & Found Portal.</p>
              <button 
                type="button" 
                className="ghost-btn" 
                onClick={() => setIsRightPanelActive(true)}
              >
                Sign Up
              </button>
            </div>

          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Auth;
