import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function StudentsPage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = (user.role || "student").toLowerCase();
  const isAdmin = role === "admin";
  const isStaff = role === "staff";

  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    room_no: "",
    phone: "",
    password: "",
    role: "student",
  });

  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      const allUsers = res.data || [];

      if (isAdmin) {
        setStudents(allUsers);
      } else if (isStaff) {
        setStudents(
          allUsers.filter((item) => (item.role || "").toLowerCase() === "student")
        );
      } else {
        setStudents([]);
      }
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load users");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      room_no: "",
      phone: "",
      password: "",
      role: "student",
    });
    setEditingStudent(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (student) => {
    if (!isAdmin) return;

    setEditingStudent(student);
    setForm({
      name: student.name || "",
      email: student.email || "",
      room_no: student.room_no || "",
      phone: student.phone || "",
      password: "",
      role: (student.role || "student").toLowerCase(),
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Enter full name");
      return;
    }

    if (!form.email.trim()) {
      alert("Enter email");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        room_no: form.room_no.trim(),
        phone: form.phone.trim(),
        role: isStaff ? "student" : form.role,
      };

      if (form.password.trim()) {
        payload.password = form.password.trim();
      }

      if (editingStudent && isAdmin) {
        await api.put(`/students/${editingStudent.id}`, payload);
        alert("User updated successfully");
      } else {
        await api.post("/students", payload);
        alert("User added successfully");
      }

      setShowModal(false);
      resetForm();
      fetchStudents();
    } catch (error) {
      console.log("SAVE USER ERROR:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (studentId) => {
    if (!isAdmin) return;

    const ok = window.confirm("Delete this user?");
    if (!ok) return;

    try {
      await api.delete(`/students/${studentId}`);
      alert("User deleted successfully");
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete user");
    }
  };

  const handleExcelUpload = async () => {
    if (!excelFile) {
      alert("Select Excel file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", excelFile);

    try {
      const res = await api.post("/students/import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert(res.data.message || "Excel imported successfully");
      setExcelFile(null);
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.detail || "Excel import failed");
    }
  };

  const groupedUsers = useMemo(() => {
    if (!isAdmin) {
      return {
        students: students.filter(
          (item) => (item.role || "").toLowerCase() === "student"
        ),
      };
    }

    return {
      admins: students.filter((item) => (item.role || "").toLowerCase() === "admin"),
      staff: students.filter((item) => (item.role || "").toLowerCase() === "staff"),
      students: students.filter((item) => (item.role || "").toLowerCase() === "student"),
    };
  }, [students, isAdmin]);

  const renderTable = (title, users, showRole = true) => (
    <div className="table-card students-list-card" style={{ marginBottom: "24px" }}>
      <div className="premium-form-top" style={{ padding: "18px 20px 0 20px" }}>
        <div>
          <h3>{title}</h3>
          <p>{users.length} record(s)</p>
        </div>
        <div className="premium-form-badge">{title}</div>
      </div>

      <table className="modern-table students-list-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Room No</th>
            <th>Phone</th>
            {showRole && <th>Role</th>}
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {users.length > 0 ? (
            users.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.room_no || "-"}</td>
                <td>{student.phone || "-"}</td>

                {showRole && (
                  <td>
                    <span className={`role-pill ${(student.role || "student").toLowerCase()}`}>
                      {student.role || "student"}
                    </span>
                  </td>
                )}

                {isAdmin && (
                  <td>
                    <div className="table-action-buttons">
                      <button
                        type="button"
                        className="small-btn edit-btn"
                        onClick={() => openEditModal(student)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="small-btn delete-btn"
                        onClick={() => handleDelete(student.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={isAdmin ? (showRole ? 7 : 6) : (showRole ? 6 : 5)}
                style={{ textAlign: "center", padding: "24px" }}
              >
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>{isAdmin ? "User Management" : "Students"}</h1>
          <p>
            {isAdmin
              ? "Manage admins, staff and students in separate sections."
              : isStaff
              ? "View only students and add new students."
              : "View students"}
          </p>
        </div>
      </div>

      {(isAdmin || isStaff) && (
        <div className="students-top-actions">
          <button className="add-user-btn" onClick={openAddModal}>
            {isAdmin ? "Add User" : "Add Student"}
          </button>

          {isAdmin && (
            <div className="excel-import-box">
              <input
                type="file"
                accept=".xlsx"
                onChange={(e) => setExcelFile(e.target.files[0])}
              />
              <button type="button" className="import-btn" onClick={handleExcelUpload}>
                Import Excel
              </button>
            </div>
          )}
        </div>
      )}

      {isAdmin ? (
        <>
          {renderTable("Admins", groupedUsers.admins)}
          {renderTable("Staff", groupedUsers.staff)}
          {renderTable("Students", groupedUsers.students)}
        </>
      ) : (
        <>
          {renderTable("Students", groupedUsers.students, false)}
        </>
      )}

      {(isAdmin || isStaff) && showModal && (
        <div className="modal-overlay">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <div>
                <h2>{editingStudent ? "Edit User" : isAdmin ? "Add User" : "Add Student"}</h2>
                <p>
                  {editingStudent
                    ? "Update user details"
                    : isAdmin
                    ? "Create a new admin, staff, or student account"
                    : "Create a new student account"}
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
              >
                Close
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSave}>
              <div className="admin-modal-grid">
                <div className="input-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Room No</label>
                  <input
                    type="text"
                    value={form.room_no}
                    onChange={(e) => setForm({ ...form, room_no: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label>Password</label>
                  <input
                    type="text"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Default 123456 if empty"
                  />
                </div>

                <div className="input-group">
                  <label>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    disabled={isStaff}
                  >
                    <option value="student">Student</option>
                    {isAdmin && <option value="staff">Staff</option>}
                    {isAdmin && <option value="admin">Admin</option>}
                  </select>
                </div>
              </div>

              <div className="admin-modal-actions">
                <button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingStudent
                    ? "Update User"
                    : isAdmin
                    ? "Add User"
                    : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}