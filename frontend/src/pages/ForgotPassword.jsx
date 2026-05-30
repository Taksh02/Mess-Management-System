import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./login.css";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    email: "",
    otp: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleSendReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/forgot-password", {
        email: form.email,
      });

      alert(res.data.message || "OTP and temporary password sent to email");
      setStep(2);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpLoading(true);

    try {
      const res = await api.post("/auth/verify-otp", {
        email: form.email,
        otp: form.otp,
      });

      alert(res.data.message || "OTP verified successfully");
      setStep(3);
    } catch (error) {
      alert(error.response?.data?.detail || "OTP verification failed");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (form.new_password !== form.confirm_password) {
      alert("Passwords do not match");
      return;
    }

    setPasswordLoading(true);

    try {
      const res = await api.post("/auth/reset-password", {
        email: form.email,
        new_password: form.new_password,
      });

      alert(res.data.message || "Password changed successfully");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.detail || "Password reset failed");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="login-page-center">
      <div className="login-card glass-card register-card">
        <div className="login-logo">🔑</div>

        <h2>Forgot Password</h2>
        <p className="split-subtitle">
          Recover your account in 3 simple steps
        </p>

        {step === 1 && (
          <form onSubmit={handleSendReset}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                required
              />
            </div>

            <button type="submit" className="split-login-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loader-wrap">
                  <span className="btn-loader"></span>
                  Sending OTP...
                </span>
              ) : (
                "Send OTP"
              )}
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="otp-box">
            <h3>OTP Verification</h3>
            <p className="otp-subtitle">
              Enter the OTP sent to your email.
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="input-group">
                <label>Enter OTP</label>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={form.otp}
                  onChange={(e) =>
                    setForm({ ...form, otp: e.target.value })
                  }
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

        {step === 3 && (
          <div className="otp-box">
            <h3>Set New Password</h3>
            <p className="otp-subtitle">
              Create a strong new password for your account.
            </p>

            <form onSubmit={handleChangePassword}>
              <div className="input-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={form.new_password}
                  onChange={(e) =>
                    setForm({ ...form, new_password: e.target.value })
                  }
                  required
                />
              </div>

              <div className="input-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={form.confirm_password}
                  onChange={(e) =>
                    setForm({ ...form, confirm_password: e.target.value })
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="split-login-btn"
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <span className="btn-loader-wrap">
                    <span className="btn-loader"></span>
                    Changing...
                  </span>
                ) : (
                  "Change Password"
                )}
              </button>
            </form>
          </div>
        )}

        <div className="login-footer-info">
          <p>
            Back to <Link to="/">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}