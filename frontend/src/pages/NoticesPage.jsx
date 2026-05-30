import { useEffect, useState } from "react";
import api from "../api/axios";

export default function NoticesPage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({
    title: "",
    message: "",
    date: "",
  });

  const fetchNotices = async () => {
    const res = await api.get("/notices");
    setNotices(res.data);
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/notices", form);
      setForm({ title: "", message: "", date: "" });
      fetchNotices();
      alert("Notice posted");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to post notice");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Notices</h1>
        <p>Read and publish important announcements for all mess users.</p>
      </div>

      {user.role === "admin" && (
        <form className="form-card" onSubmit={handleSubmit}>
          <h3>Post Notice</h3>
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Notice message"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            required
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <button type="submit">Post Notice</button>
        </form>
      )}

      <div className="cards-grid">
        {notices.map((item) => (
          <div className="info-card" key={item.id}>
            <h3>{item.title}</h3>
            <p>{item.message}</p>
            <div className="info-meta">
              <span>Date: {item.date}</span>
              <span className="badge">Notice</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}