import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

  const [otpForm, setOtpForm] = useState({
    email: "",
    otp: "",
  });

  const [showOtpBox, setShowOtpBox] = useState(false);
  const [tempMessage, setTempMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (e) => {
    setOtpForm({ ...otpForm, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        ...form,
        role: "student",
      });

      setTempMessage(
        res.data.message ||
          "Registration successful. Check email for OTP and temporary password."
      );

      setOtpForm({
        email: res.data.email || form.email,
        otp: "",
      });

      setShowOtpBox(true);
      alert("Registration successful. Check email for OTP and temporary password.");
    } catch (error) {
      console.log("REGISTER ERROR:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpLoading(true);

    try {
      const res = await api.post("/auth/verify-otp", otpForm);
      alert(res.data.message || "OTP verified successfully");
      navigate("/");
    } catch (error) {
      console.log("OTP ERROR:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "OTP verification failed");
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="login-page-center">
      <div className="login-card glass-card register-card">
        <div className="login-logo">🍽</div>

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

          <button type="submit" className="split-login-btn" disabled={loading}>
            {loading ? (
              <span className="btn-loader-wrap">
                <span className="btn-loader"></span>
                Registering...
              </span>
            ) : (
              "Register"
            )}
          </button>
        </form>

        {showOtpBox && (
          <div className="otp-box">
            <h3>OTP Verification</h3>
            <p className="otp-subtitle">
              Enter the OTP sent to your email address.
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={otpForm.email}
                  onChange={handleOtpChange}
                  required
                />
              </div>

              <div className="input-group">
                <label>Enter OTP</label>
                <input
                  type="text"
                  name="otp"
                  value={otpForm.otp}
                  onChange={handleOtpChange}
                  placeholder="Enter OTP"
                  required
                />
              </div>

              <button
                type="submit"
                className="split-login-btn"
                disabled={otpLoading}
              >
                {otpLoading ? (
                  <span className="btn-loader-wrap">
                    <span className="btn-loader"></span>
                    Verifying...
                  </span>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </form>
          </div>
        )}

        <div className="login-footer-info">
          {tempMessage && <p>{tempMessage}</p>}
          <p>
            Already have an account? <Link to="/">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}