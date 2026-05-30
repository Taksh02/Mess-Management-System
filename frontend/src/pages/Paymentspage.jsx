import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import api from "../api/axios";

export default function Paymentspage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    student_id: "",
    month: "",
    total_amount: "",
    paid_amount: "",
  });
  const [verifyAmounts, setVerifyAmounts] = useState({});
  const [receiptFiles, setReceiptFiles] = useState({});
  const [billMonth, setBillMonth] = useState("");
  const [qrImage, setQrImage] = useState("");

  const fetchPayments = async () => {
    try {
      const res = await api.get("/payments");
      if (isAdmin) {
        setPayments(res.data || []);
      } else {
        const mine = (res.data || []).filter(
          (item) => String(item.student_id) === String(user.id)
        );
        setPayments(mine);
      }
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load payments");
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      setStudents((res.data || []).filter((s) => s.role === "student"));
    } catch (error) {
      console.log("Failed to load students", error);
    }
  };

  useEffect(() => {
    fetchPayments();
    if (isAdmin) fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/payments", {
        student_id: Number(form.student_id),
        month: form.month,
        total_amount: Number(form.total_amount),
        paid_amount: Number(form.paid_amount),
      });

      setForm({
        student_id: "",
        month: "",
        total_amount: "",
        paid_amount: "",
      });

      fetchPayments();
      alert("Payment added successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to add payment");
    }
  };

  const handleGenerateBills = async () => {
    if (!billMonth) {
      alert("Select month first");
      return;
    }

    try {
      const res = await api.post("/payments/generate-monthly-bills-from-attendance", {
        month: billMonth,
      });
      alert(res.data.message);
      setBillMonth("");
      fetchPayments();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to generate bills");
    }
  };

  const handleSendBill = async (paymentId) => {
    try {
      const res = await api.post(`/payments/send-bill/${paymentId}`);
      alert(res.data.message);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to send bill");
    }
  };

  const handleVerifyPayment = async (paymentId) => {
    const paidAmount = Number(verifyAmounts[paymentId] || 0);

    if (paidAmount < 0) {
      alert("Enter valid paid amount");
      return;
    }

    try {
      const res = await api.put(`/payments/verify/${paymentId}`, {
        paid_amount: paidAmount,
      });
      alert(res.data.message || "Payment verified");
      fetchPayments();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to verify payment");
    }
  };

  const handleReceiptUpload = async (paymentId) => {
    const file = receiptFiles[paymentId];
    if (!file) {
      alert("Please choose a screenshot first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post(`/payments/upload-receipt/${paymentId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      alert(res.data.message);
      fetchPayments();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to upload screenshot");
    }
  };

  const getStudentName = (studentId) => {
    const student = students.find((s) => String(s.id) === String(studentId));
    return student ? `${student.name} (${student.email})` : `Student ID: ${studentId}`;
  };

  const getUpiUrl = (item) => {
    return `upi://pay?pa=takshbarot248@okicici&pn=${encodeURIComponent(
      "Taksh Barot"
    )}&am=${Number(item.due_amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(
      `Mess Bill ${item.month}`
    )}&mc=0000`;
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      alert(`${label} copied`);
    } catch (error) {
      alert(`Failed to copy ${label}`);
    }
  };

  const sortedStudentPayments = useMemo(() => {
    if (isAdmin) return [];
    return [...payments].sort((a, b) => String(b.month).localeCompare(String(a.month)));
  }, [payments, isAdmin]);

  const latestUnpaidBill = useMemo(() => {
    if (isAdmin) return null;
    return (
      sortedStudentPayments.find(
        (item) =>
          Number(item.due_amount) > 0 ||
          item.status === "Unpaid" ||
          item.status === "Partial" ||
          item.status === "Pending"
      ) || sortedStudentPayments[0] || null
    );
  }, [sortedStudentPayments, isAdmin]);

  useEffect(() => {
    const buildQr = async () => {
      if (!latestUnpaidBill) {
        setQrImage("");
        return;
      }

      try {
        const url = getUpiUrl(latestUnpaidBill);
        const image = await QRCode.toDataURL(url, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
        setQrImage(image);
      } catch (error) {
        console.log("QR generation failed", error);
      }
    };

    if (!isAdmin) {
      buildQr();
    }
  }, [latestUnpaidBill, isAdmin]);

  const adminPayments = isAdmin ? payments : [];

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Payments & Bills</h1>
          <p>
            {isAdmin
              ? "Manage payments, generate bills, verify screenshots, and send bills."
              : "View your latest bill, pay with QR or UPI, and upload payment proof."}
          </p>
        </div>
        <div className="menu-header-chip">💳 Bill Management</div>
      </div>

      {isAdmin && (
        <>
          <form className="premium-menu-form" onSubmit={handleSubmit}>
            <div className="premium-form-top">
              <div>
                <h3>Add Payment Record</h3>
                <p>Create a manual payment entry for a student.</p>
              </div>
              <div className="premium-form-badge">Manual Payment</div>
            </div>

            <div className="premium-form-grid">
              <div className="input-group">
                <label>Student</label>
                <select
                  value={form.student_id}
                  onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                  required
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Month</label>
                <input
                  type="text"
                  placeholder="e.g. 2025-04 or April 2025"
                  value={form.month}
                  onChange={(e) => setForm({ ...form, month: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Total Amount</label>
                <input
                  type="number"
                  placeholder="Enter total amount"
                  value={form.total_amount}
                  onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Paid Amount</label>
                <input
                  type="number"
                  placeholder="Enter paid amount"
                  value={form.paid_amount}
                  onChange={(e) => setForm({ ...form, paid_amount: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="menu-form-actions">
              <button type="submit">Add Payment</button>
            </div>
          </form>

          <div className="premium-menu-form">
            <div className="premium-form-top">
              <div>
                <h3>Generate Monthly Bills From Attendance</h3>
                <p>Auto-calculate each student's bill using attendance and menu prices.</p>
              </div>
              <div className="premium-form-badge">Auto Bill</div>
            </div>

            <div className="premium-form-grid">
              <div className="input-group">
                <label>Month</label>
                <input
                  type="month"
                  value={billMonth}
                  onChange={(e) => setBillMonth(e.target.value)}
                />
              </div>
            </div>

            <div className="menu-form-actions">
              <button type="button" onClick={handleGenerateBills}>
                Generate Bills From Attendance
              </button>
            </div>
          </div>
        </>
      )}

      {isAdmin ? (
        <div className="premium-weekly-section">
          <div className="section-head-row">
            <h2>Payment Cards</h2>
            <span className="menu-count-badge">{adminPayments.length} Records</span>
          </div>

          <div className="user-card-grid">
            {adminPayments.map((item) => (
              <div key={item.id} className="user-management-card">
                <div className="user-card-top">
                  <div className="user-avatar-big">₹</div>
                  <div className="user-card-head">
                    <h3>{item.month}</h3>
                    <p>{getStudentName(item.student_id)}</p>
                  </div>
                </div>

                <div className="user-info-list">
                  <div className="user-info-row">
                    <span>Total Amount</span>
                    <strong>₹{item.total_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Paid Amount</span>
                    <strong>₹{item.paid_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Due Amount</span>
                    <strong>₹{item.due_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Status</span>
                    <span
                      className={`role-pill ${
                        item.status?.toLowerCase().replace(/\s/g, "-") || "student"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="user-info-row">
                    <span>Verified</span>
                    <strong>{item.verified ? "Yes" : "No"}</strong>
                  </div>

                  {item.receipt_image && (
                    <div className="user-info-row">
                      <span>Receipt</span>
                      <a
                        href={`http://127.0.0.1:8000${item.receipt_image}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View Screenshot
                      </a>
                    </div>
                  )}
                </div>

                <div className="admin-verify-box">
                  <input
                    type="number"
                    placeholder="Enter paid amount"
                    value={verifyAmounts[item.id] || ""}
                    onChange={(e) =>
                      setVerifyAmounts({
                        ...verifyAmounts,
                        [item.id]: e.target.value,
                      })
                    }
                  />

                  <div className="admin-payment-actions">
                    <button
                      type="button"
                      className="small-btn edit-btn"
                      onClick={() => handleVerifyPayment(item.id)}
                    >
                      Mark as Paid
                    </button>

                    <button
                      type="button"
                      className="small-btn"
                      onClick={() => handleSendBill(item.id)}
                    >
                      Send Bill
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="premium-weekly-section">
          <div className="section-head-row">
            <h2>My Latest Bill</h2>
            <span className="menu-count-badge">
              {latestUnpaidBill ? "1 Active Bill" : "No Bills"}
            </span>
          </div>

          {latestUnpaidBill ? (
            <div className="user-card-grid">
              <div className="user-management-card">
                <div className="user-card-top">
                  <div className="user-avatar-big">₹</div>
                  <div className="user-card-head">
                    <h3>{latestUnpaidBill.month}</h3>
                    <p>{user.name}</p>
                  </div>
                </div>

                <div className="user-info-list">
                  <div className="user-info-row">
                    <span>Total Amount</span>
                    <strong>₹{latestUnpaidBill.total_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Paid Amount</span>
                    <strong>₹{latestUnpaidBill.paid_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Due Amount</span>
                    <strong>₹{latestUnpaidBill.due_amount}</strong>
                  </div>
                  <div className="user-info-row">
                    <span>Status</span>
                    <span
                      className={`role-pill ${
                        latestUnpaidBill.status?.toLowerCase().replace(/\s/g, "-") ||
                        "student"
                      }`}
                    >
                      {latestUnpaidBill.status}
                    </span>
                  </div>
                  <div className="user-info-row">
                    <span>Verified</span>
                    <strong>{latestUnpaidBill.verified ? "Yes" : "No"}</strong>
                  </div>

                  {latestUnpaidBill.receipt_image && (
                    <div className="user-info-row">
                      <span>Receipt</span>
                      <a
                        href={`http://127.0.0.1:8000${latestUnpaidBill.receipt_image}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View Screenshot
                      </a>
                    </div>
                  )}
                </div>

                {Number(latestUnpaidBill.due_amount) > 0 && (
                  <div className="student-payment-box">
                    <h4>Pay Now</h4>

                    <div
                      style={{
                        background: "#ffffff",
                        padding: "20px",
                        borderRadius: "18px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "14px",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                      }}
                    >
                      {qrImage ? (
                        <img
                          src={qrImage}
                          alt="UPI QR"
                          style={{
                            width: "280px",
                            height: "280px",
                            objectFit: "contain",
                            display: "block",
                          }}
                        />
                      ) : (
                        <p>Generating QR...</p>
                      )}
                    </div>

                    <p className="upi-note">
                      Scan QR and pay ₹{latestUnpaidBill.due_amount}
                    </p>

                    <p className="upi-note">
                      <strong>UPI ID:</strong> takshbarot248@okicici
                    </p>

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        marginBottom: "14px",
                      }}
                    >
                      <button
                        type="button"
                        className="small-btn"
                        onClick={() => copyText("takshbarot248@okicici", "UPI ID")}
                      >
                        Copy UPI ID
                      </button>

                      <button
                        type="button"
                        className="small-btn"
                        onClick={() =>
                          copyText(String(latestUnpaidBill.due_amount), "Amount")
                        }
                      >
                        Copy Amount
                      </button>
                    </div>

                    <a
                      className="pay-now-btn"
                      href={getUpiUrl(latestUnpaidBill)}
                      target="_self"
                      rel="noreferrer"
                    >
                      Pay with UPI
                    </a>

                    <div className="receipt-upload-box">
                      <label>Upload Payment Screenshot</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setReceiptFiles({
                            ...receiptFiles,
                            [latestUnpaidBill.id]: e.target.files[0],
                          })
                        }
                      />
                      <button
                        type="button"
                        className="small-btn edit-btn"
                        onClick={() => handleReceiptUpload(latestUnpaidBill.id)}
                      >
                        Upload Screenshot
                      </button>
                    </div>

                    <p className="upi-note">
                      Best way: open this page on phone and tap <strong>Pay with UPI</strong>.
                    </p>

                    <p className="upi-note">
                      If QR still does not work, copy the UPI ID and amount into GPay or PhonePe manually.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="premium-menu-form">
              <div className="premium-form-top">
                <div>
                  <h3>No Payment Record Found</h3>
                  <p>Your latest bill is not available yet.</p>
                </div>
                <div className="premium-form-badge">No Bill</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}