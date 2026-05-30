import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function HelpCenterPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [form, setForm] = useState({
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const supportPhone = "+918780742484";
  const supportEmail = "takshbarot248@gmail.com";
  const whatsappNumber = "918780742484";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.subject.trim() || !form.message.trim()) {
      alert("Please enter subject and message");
      return;
    }

    setLoading(true);

    try {
      await api.post("/complaints", {
        student_id: Number(user.id),
        title: `Help: ${form.subject}`,
        description: form.message,
      });

      alert("Help request submitted successfully");
      setForm({
        subject: "",
        message: "",
      });
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to submit help request");
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Support, I need help in Mess Management System.\nName: ${user.name || ""}\nEmail: ${user.email || ""}`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, "_blank");
  };

  const cardStyle = { cursor: "pointer" };

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Help Centre</h1>
          <p>
            Get support for payments, menu, attendance, complaints, and account issues.
          </p>
        </div>
        <div className="menu-header-chip">🆘 Support</div>
      </div>

      <div className="user-card-grid">
        <div className="user-management-card">
          <div className="user-card-top">
            <div className="user-avatar-big">📞</div>
            <div className="user-card-head">
              <h3>Contact Support</h3>
              <p>Direct help from mess management team</p>
            </div>
          </div>

          <div className="user-info-list">
            <div className="user-info-row">
              <span>Mess Office</span>
              <a href={`tel:${supportPhone}`}>+91 87807 42484</a>
            </div>

            <div className="user-info-row">
              <span>Email</span>
              <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
            </div>

            <div className="user-info-row">
              <span>Support Hours</span>
              <strong>9:00 AM - 6:00 PM</strong>
            </div>
          </div>

          <div className="menu-form-actions" style={{ marginTop: "14px" }}>
            <button type="button" onClick={() => window.location.href = `tel:${supportPhone}`}>
              Call Support
            </button>
            <button type="button" onClick={openWhatsApp}>
              WhatsApp
            </button>
          </div>
        </div>

        <div className="user-management-card" style={cardStyle} onClick={() => navigate("/payments")}>
          <div className="user-card-top">
            <div className="user-avatar-big">💳</div>
            <div className="user-card-head">
              <h3>Payment Help</h3>
              <p>For QR, UPI, or bill issues</p>
            </div>
          </div>

          <div className="user-info-list">
            <div className="user-info-row">
              <span>UPI Not Working</span>
              <strong>Open Payments Page</strong>
            </div>
            <div className="user-info-row">
              <span>Bill Not Updated</span>
              <strong>Upload screenshot</strong>
            </div>
            <div className="user-info-row">
              <span>Verification Delay</span>
              <strong>Contact admin</strong>
            </div>
          </div>

          <div className="menu-form-actions" style={{ marginTop: "14px" }}>
            <button type="button" onClick={() => navigate("/payments")}>
              Open Payments
            </button>
          </div>
        </div>

        <div className="user-management-card" style={cardStyle} onClick={() => navigate("/menu")}>
          <div className="user-card-top">
            <div className="user-avatar-big">🍽</div>
            <div className="user-card-head">
              <h3>Mess Help</h3>
              <p>Menu, timing, and attendance support</p>
            </div>
          </div>

          <div className="user-info-list">
            <div className="user-info-row">
              <span>Menu Update Issue</span>
              <strong>Open Menu Page</strong>
            </div>
            <div className="user-info-row">
              <span>Attendance Missing</span>
              <strong>Open Attendance Page</strong>
            </div>
            <div className="user-info-row">
              <span>Meal Timing Problem</span>
              <strong>See dashboard timing</strong>
            </div>
          </div>

          <div className="menu-form-actions" style={{ marginTop: "14px" }}>
            <button type="button" onClick={() => navigate("/menu")}>
              Open Menu
            </button>
            <button type="button" onClick={() => navigate("/attendance")}>
              Open Attendance
            </button>
          </div>
        </div>

        <div className="user-management-card" style={cardStyle} onClick={() => navigate("/profile")}>
          <div className="user-card-top">
            <div className="user-avatar-big">🔐</div>
            <div className="user-card-head">
              <h3>Account Help</h3>
              <p>Login, OTP, and password support</p>
            </div>
          </div>

          <div className="user-info-list">
            <div className="user-info-row">
              <span>OTP Not Received</span>
              <strong>Check spam folder</strong>
            </div>
            <div className="user-info-row">
              <span>Login Issue</span>
              <strong>Verify OTP first</strong>
            </div>
            <div className="user-info-row">
              <span>Password Change</span>
              <strong>Open Profile Page</strong>
            </div>
          </div>

          <div className="menu-form-actions" style={{ marginTop: "14px" }}>
            <button type="button" onClick={() => navigate("/profile")}>
              Open Profile
            </button>
          </div>
        </div>
      </div>

      <form className="premium-menu-form" onSubmit={handleSubmit}>
        <div className="premium-form-top">
          <div>
            <h3>Raise Help Request</h3>
            <p>Send your issue to support team</p>
          </div>
          <div className="premium-form-badge">Support Form</div>
        </div>

        <div className="premium-form-grid">
          <div className="input-group">
            <label>Name</label>
            <input type="text" value={user.name || ""} disabled />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input type="email" value={user.email || ""} disabled />
          </div>

          <div className="input-group">
            <label>Subject</label>
            <input
              type="text"
              placeholder="Enter help subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>Message</label>
            <textarea
              placeholder="Describe your problem"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows="5"
              required
            />
          </div>
        </div>

        <div className="menu-form-actions">
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Help Request"}
          </button>
        </div>
      </form>

      <div className="premium-menu-form">
        <div className="premium-form-top">
          <div>
            <h3>Frequently Asked Questions</h3>
            <p>Quick answers for common problems</p>
          </div>
          <div className="premium-form-badge">FAQ</div>
        </div>

        <div className="user-info-list">
          <div className="user-info-row" style={cardStyle} onClick={() => navigate("/payments")}>
            <span>How to pay bill?</span>
            <strong>Open Payments Page</strong>
          </div>

          <div className="user-info-row" style={cardStyle} onClick={() => navigate("/complaints")}>
            <span>How to raise complaint?</span>
            <strong>Open Complaints Page</strong>
          </div>

          <div className="user-info-row" style={cardStyle} onClick={() => navigate("/profile")}>
            <span>How to change password?</span>
            <strong>Open Profile Page</strong>
          </div>

          <div className="user-info-row" style={cardStyle} onClick={() => navigate("/menu")}>
            <span>Where to see today's menu?</span>
            <strong>Open Menu Page</strong>
          </div>
        </div>
      </div>
    </div>
  );
}