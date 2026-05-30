import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import "./login.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    room_no: "",
    phone: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/register", {
        ...form,
        role: "student",
      });

      alert(
        res.data.message ||
          "Registration successful. Check email for OTP and temporary password."
      );

      navigate("/verify-otp", {
        state: { email: form.email },
      });
    } catch (error) {
      console.log("REGISTER ERROR:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <div className="split-login-page">
      <div className="split-login-left">
        <div className="brand-content">
          <div className="brand-badge">🍽 Mess Manager</div>
          <h1>Create Your Mess Account</h1>
          <p>
            Register and start using the mess portal for menu, attendance,
            complaints, payments and notices.
          </p>

          <div className="brand-features">
            <div className="brand-feature-card">
              <span>👨‍🎓</span>
              <div>
                <h3>Student Access</h3>
                <p>Track attendance, raise complaints, and view notices quickly.</p>
              </div>
            </div>

            <div className="brand-feature-card">
              <span>📧</span>
              <div>
                <h3>Email Verification</h3>
                <p>OTP and temporary password will be sent to your email.</p>
              </div>
            </div>

            <div className="brand-feature-card">
              <span>🔐</span>
              <div>
                <h3>Secure Login</h3>
                <p>Verify OTP first, then login and change password later.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="split-login-right">
        <div className="split-login-card">
          <h2>Create Account</h2>
          <p className="split-subtitle">
            Register for your mess management portal
          </p>

          <form onSubmit={handleRegister}>
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Room Number</label>
              <input
                type="text"
                name="room_no"
                placeholder="Enter room number"
                value={form.room_no}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="split-login-btn">
              Register
            </button>
          </form>

          <div className="login-footer-info">
            <p>
              After registration, check your email for OTP and temporary password.
            </p>
            <p>
              Already have an account? <Link to="/">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}