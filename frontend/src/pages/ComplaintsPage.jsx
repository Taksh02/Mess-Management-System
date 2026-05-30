import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function ComplaintsPage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
  });
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/complaints");

      if (isAdmin) {
        setComplaints(res.data);
      } else {
        const myComplaints = res.data.filter(
          (item) => String(item.student_id) === String(user.id)
        );
        setComplaints(myComplaints);
      }
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load complaints");
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      setStudents(res.data);
    } catch (error) {
      console.log("Failed to load students", error);
    }
  };

  useEffect(() => {
    fetchComplaints();
    if (isAdmin) {
      fetchStudents();
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/complaints", {
        student_id: user.id,
        title: form.title,
        description: form.description,
      });

      setForm({
        title: "",
        description: "",
      });

      fetchComplaints();
      alert("Complaint submitted successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to submit complaint");
    }
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      await api.put(`/complaints/${complaintId}?status=${encodeURIComponent(newStatus)}`);
      fetchComplaints();
      alert("Complaint status updated");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update complaint");
    }
  };

  const handleDelete = async (complaintId) => {
    const ok = window.confirm("Are you sure you want to delete this complaint?");
    if (!ok) return;

    try {
      await api.delete(`/complaints/${complaintId}`);
      fetchComplaints();
      alert("Complaint deleted successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete complaint");
    }
  };

  const getStudentName = (studentId) => {
    const found = students.find((s) => String(s.id) === String(studentId));
    return found ? `${found.name} (${found.email})` : `Student ID: ${studentId}`;
  };

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const matchesStatus = statusFilter ? item.status === statusFilter : true;

      if (!isAdmin) {
        const text = `${item.title} ${item.description}`.toLowerCase();
        const matchesSearch = searchText
          ? text.includes(searchText.toLowerCase())
          : true;
        return matchesStatus && matchesSearch;
      }

      const studentName = getStudentName(item.student_id).toLowerCase();
      const text = `${item.title} ${item.description} ${studentName}`.toLowerCase();
      const matchesSearch = searchText
        ? text.includes(searchText.toLowerCase())
        : true;

      return matchesStatus && matchesSearch;
    });
  }, [complaints, searchText, statusFilter, students, isAdmin]);

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Complaints</h1>
          <p>
            {isAdmin
              ? "View and manage all student complaints."
              : "Submit complaints and track their current status."}
          </p>
        </div>
        <div className="menu-header-chip">
          {isAdmin ? "🛠 Admin Complaints" : "📝 My Complaints"}
        </div>
      </div>

      {!isAdmin && (
        <form className="premium-menu-form" onSubmit={handleSubmit}>
          <div className="premium-form-top">
            <div>
              <h3>Raise Complaint</h3>
              <p>Submit a new complaint to the mess admin.</p>
            </div>
            <div className="premium-form-badge">New Complaint</div>
          </div>

          <div className="premium-form-grid">
            <div className="input-group">
              <label>Complaint Title</label>
              <input
                type="text"
                placeholder="Complaint Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="input-group">
              <label>Description</label>
              <textarea
                placeholder="Write your complaint"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={5}
                required
              />
            </div>
          </div>

          <div className="menu-form-actions">
            <button type="submit">Submit Complaint</button>
          </div>
        </form>
      )}

      <div className="premium-menu-form">
        <div className="premium-form-top">
          <div>
            <h3>{isAdmin ? "Filter Complaints" : "Search Complaints"}</h3>
            <p>
              {isAdmin
                ? "Search by student, title, or description and filter by status."
                : "Search your complaints and filter by status."}
            </p>
          </div>
          <div className="premium-form-badge">Filters</div>
        </div>

        <div className="premium-form-grid">
          <div className="input-group">
            <label>Search</label>
            <input
              type="text"
              placeholder={isAdmin ? "Search by student, title, description" : "Search complaints"}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="menu-form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setSearchText("");
              setStatusFilter("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="premium-weekly-section">
        <div className="section-head-row">
          <h2>{isAdmin ? "All Complaints" : "My Complaints"}</h2>
          <span className="menu-count-badge">{filteredComplaints.length} Records</span>
        </div>

        <div className="user-card-grid">
          {filteredComplaints.map((item) => (
            <div key={item.id} className="user-management-card">
              <div className="user-card-top">
                <div className="user-avatar-big">📝</div>
                <div className="user-card-head">
                  <h3>{item.title}</h3>
                  <p>{isAdmin ? getStudentName(item.student_id) : user.name}</p>
                </div>
              </div>

              <div className="user-info-list">
                <div className="user-info-row">
                  <span>Description</span>
                  <strong style={{ maxWidth: "60%", textAlign: "right" }}>
                    {item.description}
                  </strong>
                </div>

                <div className="user-info-row">
                  <span>Status</span>
                  <span className={`role-pill ${item.status?.toLowerCase().replace(/\s/g, "-") || "student"}`}>
                    {item.status}
                  </span>
                </div>
              </div>

              {isAdmin && (
                <div className="admin-verify-box">
                  <div className="admin-payment-actions">
                    <button
                      type="button"
                      className="small-btn"
                      onClick={() => handleStatusChange(item.id, "Pending")}
                    >
                      Pending
                    </button>

                    <button
                      type="button"
                      className="small-btn edit-btn"
                      onClick={() => handleStatusChange(item.id, "In Progress")}
                    >
                      In Progress
                    </button>

                    <button
                      type="button"
                      className="small-btn"
                      onClick={() => handleStatusChange(item.id, "Resolved")}
                    >
                      Resolved
                    </button>

                    <button
                      type="button"
                      className="small-btn admin-delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}