import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function AttendancePage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";
  const isStaff = user.role === "staff";
  const canManageAttendance = isAdmin || isStaff;

  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [searchName, setSearchName] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const [form, setForm] = useState({
    student_id: "",
    attendance_date: "",
    breakfast_present: false,
    lunch_present: false,
    dinner_present: false,
  });

  const fetchAttendance = async () => {
    try {
      const res = await api.get("/attendance");

      if (canManageAttendance) {
        setAttendance(res.data || []);
      } else {
        const myAttendance = (res.data || []).filter(
          (item) => String(item.student_id) === String(user.id)
        );
        setAttendance(myAttendance);
      }
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load attendance");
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
    fetchAttendance();
    fetchStudents();
  }, []);

  const resetForm = () => {
    setForm({
      student_id: "",
      attendance_date: "",
      breakfast_present: false,
      lunch_present: false,
      dinner_present: false,
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/attendance/${editingId}`, {
          breakfast_present: form.breakfast_present,
          lunch_present: form.lunch_present,
          dinner_present: form.dinner_present,
        });
        alert("Attendance updated successfully");
      } else {
        await api.post("/attendance", {
          ...form,
          student_id: Number(form.student_id),
        });
        alert("Attendance added successfully");
      }

      resetForm();
      fetchAttendance();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to save attendance");
    }
  };

  const handleEdit = (item) => {
    if (!canManageAttendance) return;

    setEditingId(item.id);
    setForm({
      student_id: item.student_id,
      attendance_date: item.attendance_date,
      breakfast_present: item.breakfast_present,
      lunch_present: item.lunch_present,
      dinner_present: item.dinner_present,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const ok = window.confirm("Are you sure you want to delete this attendance?");
    if (!ok) return;

    try {
      await api.delete(`/attendance/${id}`);
      fetchAttendance();
      alert("Attendance deleted successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete attendance");
    }
  };

  const getStudentName = (studentId) => {
    const found = students.find((s) => String(s.id) === String(studentId));
    return found ? found.name : `Student ID: ${studentId}`;
  };

  const filteredAttendance = useMemo(() => {
    return attendance.filter((item) => {
      const matchesDate = filterDate ? item.attendance_date === filterDate : true;

      if (!canManageAttendance) {
        return matchesDate;
      }

      const studentName = getStudentName(item.student_id).toLowerCase();
      const matchesName = searchName
        ? studentName.includes(searchName.toLowerCase())
        : true;

      return matchesDate && matchesName;
    });
  }, [attendance, filterDate, searchName, students, canManageAttendance]);

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Attendance</h1>
          <p>
            {isAdmin
              ? "Mark, edit and delete attendance records."
              : isStaff
              ? "Mark and update student attendance records."
              : "View your attendance records."}
          </p>
        </div>

        <div className="menu-header-chip">
          {isAdmin
            ? "✅ Admin Attendance"
            : isStaff
            ? "👨‍💼 Staff Attendance"
            : "📋 My Attendance"}
        </div>
      </div>

      {canManageAttendance && (
        <form className="premium-menu-form" onSubmit={handleSubmit}>
          <div className="premium-form-top">
            <div>
              <h3>{editingId ? "Edit Attendance" : "Mark Attendance"}</h3>
              <p>
                {editingId
                  ? "Update the meal attendance."
                  : "Select student, date and present meals."}
              </p>
            </div>
            <div className="premium-form-badge">
              {editingId ? "Editing Mode" : "New Entry"}
            </div>
          </div>

          <div className="premium-form-grid">
            <div className="input-group">
              <label>Student</label>
              <select
                value={form.student_id}
                onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                required
                disabled={!!editingId}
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
              <label>Date</label>
              <input
                type="date"
                value={form.attendance_date}
                onChange={(e) =>
                  setForm({ ...form, attendance_date: e.target.value })
                }
                required
                disabled={!!editingId}
              />
            </div>
          </div>

          <div className="premium-form-grid">
            <label className="attendance-check">
              <input
                type="checkbox"
                checked={form.breakfast_present}
                onChange={(e) =>
                  setForm({ ...form, breakfast_present: e.target.checked })
                }
              />
              Breakfast Present
            </label>

            <label className="attendance-check">
              <input
                type="checkbox"
                checked={form.lunch_present}
                onChange={(e) =>
                  setForm({ ...form, lunch_present: e.target.checked })
                }
              />
              Lunch Present
            </label>

            <label className="attendance-check">
              <input
                type="checkbox"
                checked={form.dinner_present}
                onChange={(e) =>
                  setForm({ ...form, dinner_present: e.target.checked })
                }
              />
              Dinner Present
            </label>
          </div>

          <div className="menu-form-actions">
            <button type="submit">
              {editingId ? "Update Attendance" : "Save Attendance"}
            </button>

            {editingId && (
              <button type="button" className="secondary-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="premium-menu-form">
        <div className="premium-form-top">
          <div>
            <h3>{canManageAttendance ? "Search Attendance" : "Filter Attendance"}</h3>
            <p>
              {canManageAttendance
                ? "Find records by student name and date."
                : "Filter your records by date."}
            </p>
          </div>
          <div className="premium-form-badge">Filters</div>
        </div>

        <div className="premium-form-grid">
          {canManageAttendance && (
            <div className="input-group">
              <label>Student Name</label>
              <input
                type="text"
                placeholder="Search by student name"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
          )}

          <div className="input-group">
            <label>Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>

        <div className="menu-form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setSearchName("");
              setFilterDate("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="premium-weekly-section">
        <div className="section-head-row">
          <h2>
            {canManageAttendance ? "Attendance Records" : "My Attendance Records"}
          </h2>
          <span className="menu-count-badge">{filteredAttendance.length} Records</span>
        </div>

        <div className="user-card-grid">
          {filteredAttendance.map((item) => (
            <div key={item.id} className="user-management-card">
              <div className="user-card-top">
                <div className="user-avatar-big">✅</div>
                <div className="user-card-head">
                  <h3>{item.attendance_date}</h3>
                  <p>{canManageAttendance ? getStudentName(item.student_id) : user.name}</p>
                </div>
              </div>

              <div className="user-info-list">
                <div className="user-info-row">
                  <span>Breakfast</span>
                  <strong>{item.breakfast_present ? "Present" : "Absent"}</strong>
                </div>

                <div className="user-info-row">
                  <span>Lunch</span>
                  <strong>{item.lunch_present ? "Present" : "Absent"}</strong>
                </div>

                <div className="user-info-row">
                  <span>Dinner</span>
                  <strong>{item.dinner_present ? "Present" : "Absent"}</strong>
                </div>
              </div>

              {canManageAttendance && (
                <div className="user-card-actions">
                  <button
                    type="button"
                    className="small-btn edit-btn"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      className="small-btn admin-delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}