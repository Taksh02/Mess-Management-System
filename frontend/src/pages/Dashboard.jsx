import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const isAdmin = user.role === "admin";
  const isStaff = user.role === "staff";
  const isStudent = user.role === "student";

  const [students, setStudents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [payments, setPayments] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [todayMenu, setTodayMenu] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);

  const [messTimings, setMessTimings] = useState({
    breakfast_start: "7:30 AM",
    breakfast_end: "9:30 AM",
    lunch_start: "12:30 PM",
    lunch_end: "2:30 PM",
    dinner_start: "7:30 PM",
    dinner_end: "9:30 PM",
  });

  const todayDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchMessTimings();

    if (isAdmin) {
      fetchAdminDashboardData();
    } else if (isStaff) {
      fetchStaffDashboardData();
    } else {
      fetchStudentDashboardData();
    }
  }, []);

  const fetchMessTimings = async () => {
    try {
      const res = await api.get("/mess-timings");
      setMessTimings(res.data);
    } catch (error) {
      console.log("Mess timings load error:", error);
    }
  };

  const fetchAdminDashboardData = async () => {
    try {
      const [studentsRes, complaintsRes, paymentsRes, inventoryRes, attendanceRes] =
        await Promise.all([
          api.get("/students"),
          api.get("/complaints"),
          api.get("/payments"),
          api.get("/inventory"),
          api.get("/attendance"),
        ]);

      setStudents(studentsRes.data || []);
      setComplaints(complaintsRes.data || []);
      setPayments(paymentsRes.data || []);
      setInventory(inventoryRes.data || []);
      setAttendance(attendanceRes.data || []);
    } catch (error) {
      console.log("Admin dashboard load error:", error);
    }
  };

  const fetchStaffDashboardData = async () => {
    try {
      const [studentsRes, complaintsRes, paymentsRes, attendanceRes] =
        await Promise.all([
          api.get("/students"),
          api.get("/complaints"),
          api.get("/payments"),
          api.get("/attendance"),
        ]);

      setStudents(studentsRes.data || []);
      setComplaints(complaintsRes.data || []);
      setPayments(paymentsRes.data || []);
      setAttendance(attendanceRes.data || []);
    } catch (error) {
      console.log("Staff dashboard load error:", error);
    }
  };

  const fetchStudentDashboardData = async () => {
    try {
      const [menuRes, attendanceRes, paymentsRes, complaintsRes] =
        await Promise.allSettled([
          api.get("/menu/today"),
          api.get("/attendance"),
          api.get("/payments"),
          api.get("/complaints"),
        ]);

      if (menuRes.status === "fulfilled") {
        setTodayMenu(menuRes.value.data);
      }

      if (attendanceRes.status === "fulfilled") {
        const allAttendance = attendanceRes.value.data || [];
        setAttendance(allAttendance);

        const myTodayAttendance = allAttendance.find(
          (item) =>
            String(item.student_id) === String(user.id) &&
            item.attendance_date === todayDate
        );
        setTodayAttendance(myTodayAttendance || null);
      }

      if (paymentsRes.status === "fulfilled") {
        setPayments(
          (paymentsRes.value.data || []).filter(
            (item) => String(item.student_id) === String(user.id)
          )
        );
      }

      if (complaintsRes.status === "fulfilled") {
        setComplaints(
          (complaintsRes.value.data || []).filter(
            (item) => String(item.student_id) === String(user.id)
          )
        );
      }
    } catch (error) {
      console.log("Student dashboard load error:", error);
    }
  };

  const handleTimingChange = (e) => {
    setMessTimings({ ...messTimings, [e.target.name]: e.target.value });
  };

  const handleSaveTimings = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/mess-timings", messTimings);
      alert(res.data.message || "Mess timings updated");
      fetchMessTimings();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to save mess timings");
    }
  };

  const totalUsers = students.length;
  const totalStudents = students.filter((s) => s.role === "student").length;

  const pendingComplaints = complaints.filter(
    (c) => c.status === "Pending" || c.status === "In Progress"
  ).length;

  const unpaidPayments = payments.filter(
    (p) =>
      p.status === "Unpaid" ||
      p.status === "Partial" ||
      p.status === "Pending"
  ).length;

  const lowStockItems = inventory.filter(
    (item) => Number(item.quantity) <= Number(item.low_stock_limit)
  ).length;

  const todayAttendanceCount = attendance.filter(
    (item) => item.attendance_date === todayDate
  ).length;

  const myPendingPayments = payments.filter(
    (p) =>
      p.status === "Unpaid" ||
      p.status === "Partial" ||
      p.status === "Pending"
  ).length;

  const myOpenComplaints = complaints.filter(
    (c) => c.status === "Pending" || c.status === "In Progress"
  ).length;

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const adminCards = [
    {
      title: "Total Users",
      subtitle: "All admins, staff and students",
      value: totalUsers,
      icon: "👥",
      path: "/students",
      accent: "blue",
    },
    {
      title: "Open Complaints",
      subtitle: "Pending and in-progress issues",
      value: pendingComplaints,
      icon: "📝",
      path: "/complaints",
      accent: "orange",
    },
    {
      title: "Pending Payments",
      subtitle: "Unpaid, partial or pending verification",
      value: unpaidPayments,
      icon: "💳",
      path: "/payments",
      accent: "green",
    },
    {
      title: "Low Stock Items",
      subtitle: "Inventory items needing refill",
      value: lowStockItems,
      icon: "📦",
      path: "/inventory",
      accent: "red",
    },
  ];

  const staffCards = [
    {
      title: "Total Students",
      subtitle: "View and add students",
      value: totalStudents,
      icon: "👨‍🎓",
      path: "/students",
      accent: "blue",
    },
    {
      title: "Today's Attendance",
      subtitle: "Marked records for today",
      value: todayAttendanceCount,
      icon: "✅",
      path: "/attendance",
      accent: "green",
    },
    {
      title: "Open Complaints",
      subtitle: "Pending and in-progress issues",
      value: pendingComplaints,
      icon: "📝",
      path: "/complaints",
      accent: "orange",
    },
    {
      title: "Pending Payments",
      subtitle: "Unpaid and partial payments",
      value: unpaidPayments,
      icon: "💳",
      path: "/payments",
      accent: "purple",
    },
  ];

  const studentCards = [
    {
      title: "Today's Menu",
      subtitle: todayMenu ? formatDate(todayMenu.menu_date) : "No menu found",
      icon: "🍽",
      path: "/menu",
      accent: "blue",
      rows: todayMenu
        ? [
            { label: "Breakfast", value: todayMenu.breakfast },
            { label: "Lunch", value: todayMenu.lunch },
            { label: "Dinner", value: todayMenu.dinner },
          ]
        : [{ label: "Status", value: "No menu available" }],
    },
    {
      title: "Today's Attendance",
      subtitle: formatDate(todayDate),
      icon: "✅",
      path: "/attendance",
      accent: "green",
      rows: todayAttendance
        ? [
            {
              label: "Breakfast",
              value: todayAttendance.breakfast_present ? "Present" : "Absent",
            },
            {
              label: "Lunch",
              value: todayAttendance.lunch_present ? "Present" : "Absent",
            },
            {
              label: "Dinner",
              value: todayAttendance.dinner_present ? "Present" : "Absent",
            },
          ]
        : [{ label: "Status", value: "Attendance not marked yet" }],
    },
    {
      title: "Mess Timings",
      subtitle: "Today's meal timings",
      icon: "⏰",
      path: "/menu",
      accent: "purple",
      rows: [
        {
          label: "Breakfast",
          value: `${messTimings.breakfast_start} - ${messTimings.breakfast_end}`,
        },
        {
          label: "Lunch",
          value: `${messTimings.lunch_start} - ${messTimings.lunch_end}`,
        },
        {
          label: "Dinner",
          value: `${messTimings.dinner_start} - ${messTimings.dinner_end}`,
        },
      ],
    },
    {
      title: "Quick Summary",
      subtitle: "Your current status",
      icon: "📌",
      path: "/payments",
      accent: "orange",
      rows: [
        { label: "Pending Payments", value: myPendingPayments },
        { label: "Open Complaints", value: myOpenComplaints },
      ],
    },
  ];

  const adminQuickActions = [
    { label: "Users", icon: "👥", path: "/students" },
    { label: "Complaints", icon: "📝", path: "/complaints" },
    { label: "Payments", icon: "💳", path: "/payments" },
    { label: "Inventory", icon: "📦", path: "/inventory" },
    { label: "Meals", icon: "🍛", path: "/meals" },
    { label: "Help Centre", icon: "🆘", path: "/help-center" },
  ];

  const staffQuickActions = [
    { label: "Students", icon: "👨‍🎓", path: "/students" },
    { label: "Attendance", icon: "✅", path: "/attendance" },
    { label: "Complaints", icon: "📝", path: "/complaints" },
    { label: "Payments", icon: "💳", path: "/payments" },
    { label: "Notices", icon: "📢", path: "/notices" },
    { label: "Help Centre", icon: "🆘", path: "/help-center" },
  ];

  const studentQuickActions = [
    { label: "Menu", icon: "🍽", path: "/menu" },
    { label: "Attendance", icon: "✅", path: "/attendance" },
    { label: "Payments", icon: "💳", path: "/payments" },
    { label: "Complaints", icon: "📝", path: "/complaints" },
    { label: "Profile", icon: "👤", path: "/profile" },
    { label: "Help Centre", icon: "🆘", path: "/help-center" },
  ];

  return (
    <div className="premium-dashboard-page">
      <div className="dashboard-hero">
        <div>
          <span className="dashboard-hero-tag">
            {isAdmin
              ? "Admin Dashboard"
              : isStaff
              ? "Staff Dashboard"
              : "Student Dashboard"}
          </span>
          <h1>Welcome back, {user.name || "User"}</h1>
          <p>
            {isAdmin
              ? "Manage users, complaints, payments, stock and mess operations from one place."
              : isStaff
              ? "Manage students, attendance, complaints and daily mess support."
              : "Check today's menu, attendance, mess timings, payments and support in one place."}
          </p>
        </div>

        <div className="dashboard-hero-badge">
          {isAdmin
            ? "⚡ Control Center"
            : isStaff
            ? "👨‍💼 Staff Panel"
            : "✨ Daily Overview"}
        </div>
      </div>

      {isAdmin && (
        <>
          <div className="dashboard-card-grid">
            {adminCards.map((card, index) => (
              <div
                key={index}
                className={`premium-dashboard-card accent-${card.accent}`}
                onClick={() => navigate(card.path)}
              >
                <div className="dashboard-card-head">
                  <div className="dashboard-card-icon">{card.icon}</div>
                  <span className="dashboard-card-arrow">↗️</span>
                </div>

                <div className="dashboard-card-content">
                  <h3>{card.title}</h3>
                  <p>{card.subtitle}</p>
                  <strong>{card.value}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="dashboard-two-column">
            <form className="premium-dashboard-panel" onSubmit={handleSaveTimings}>
              <div className="dashboard-panel-head">
                <div>
                  <h2>Manage Mess Timings</h2>
                  <p>Update daily breakfast, lunch and dinner timings.</p>
                </div>
                <span className="dashboard-panel-chip">Timings</span>
              </div>

              <div className="premium-form-grid">
                <div className="input-group">
                  <label>Breakfast Start</label>
                  <input
                    type="text"
                    name="breakfast_start"
                    value={messTimings.breakfast_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Breakfast End</label>
                  <input
                    type="text"
                    name="breakfast_end"
                    value={messTimings.breakfast_end}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Lunch Start</label>
                  <input
                    type="text"
                    name="lunch_start"
                    value={messTimings.lunch_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Lunch End</label>
                  <input
                    type="text"
                    name="lunch_end"
                    value={messTimings.lunch_end}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Dinner Start</label>
                  <input
                    type="text"
                    name="dinner_start"
                    value={messTimings.dinner_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Dinner End</label>
                  <input
                    type="text"
                    name="dinner_end"
                    value={messTimings.dinner_end}
                    onChange={handleTimingChange}
                  />
                </div>
              </div>

              <div className="menu-form-actions">
                <button type="submit">Save Mess Timings</button>
              </div>
            </form>

            <div className="premium-dashboard-panel">
              <div className="dashboard-panel-head">
                <div>
                  <h2>Quick Access</h2>
                  <p>Jump to major sections instantly.</p>
                </div>
                <span className="dashboard-panel-chip">Shortcuts</span>
              </div>

              <div className="dashboard-quick-grid">
                {adminQuickActions.map((action, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => navigate(action.path)}
                  >
                    {action.icon} {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {isStaff && (
        <>
          <div className="dashboard-card-grid">
            {staffCards.map((card, index) => (
              <div
                key={index}
                className={`premium-dashboard-card accent-${card.accent}`}
                onClick={() => navigate(card.path)}
              >
                <div className="dashboard-card-head">
                  <div className="dashboard-card-icon">{card.icon}</div>
                  <span className="dashboard-card-arrow">↗️</span>
                </div>

                <div className="dashboard-card-content">
                  <h3>{card.title}</h3>
                  <p>{card.subtitle}</p>
                  <strong>{card.value}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="dashboard-two-column">
            <form className="premium-dashboard-panel" onSubmit={handleSaveTimings}>
              <div className="dashboard-panel-head">
                <div>
                  <h2>Manage Mess Timings</h2>
                  <p>Update daily breakfast, lunch and dinner timings.</p>
                </div>
                <span className="dashboard-panel-chip">Timings</span>
              </div>

              <div className="premium-form-grid">
                <div className="input-group">
                  <label>Breakfast Start</label>
                  <input
                    type="text"
                    name="breakfast_start"
                    value={messTimings.breakfast_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Breakfast End</label>
                  <input
                    type="text"
                    name="breakfast_end"
                    value={messTimings.breakfast_end}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Lunch Start</label>
                  <input
                    type="text"
                    name="lunch_start"
                    value={messTimings.lunch_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Lunch End</label>
                  <input
                    type="text"
                    name="lunch_end"
                    value={messTimings.lunch_end}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Dinner Start</label>
                  <input
                    type="text"
                    name="dinner_start"
                    value={messTimings.dinner_start}
                    onChange={handleTimingChange}
                  />
                </div>

                <div className="input-group">
                  <label>Dinner End</label>
                  <input
                    type="text"
                    name="dinner_end"
                    value={messTimings.dinner_end}
                    onChange={handleTimingChange}
                  />
                </div>
              </div>

              <div className="menu-form-actions">
                <button type="submit">Save Mess Timings</button>
              </div>
            </form>

            <div className="premium-dashboard-panel">
              <div className="dashboard-panel-head">
                <div>
                  <h2>Quick Access</h2>
                  <p>Use the most important staff sections quickly.</p>
                </div>
                <span className="dashboard-panel-chip">Shortcuts</span>
              </div>

              <div className="dashboard-quick-grid">
                {staffQuickActions.map((action, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => navigate(action.path)}
                  >
                    {action.icon} {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {isStudent && (
        <>
          <div className="dashboard-card-grid">
            {studentCards.map((card, index) => (
              <div
                key={index}
                className={`premium-dashboard-card large-card accent-${card.accent}`}
                onClick={() => navigate(card.path)}
              >
                <div className="dashboard-card-head">
                  <div className="dashboard-card-icon">{card.icon}</div>
                  <span className="dashboard-card-arrow">↗️</span>
                </div>

                <div className="dashboard-card-content">
                  <h3>{card.title}</h3>
                  <p>{card.subtitle}</p>
                </div>

                <div className="dashboard-info-list">
                  {card.rows.map((row, rowIndex) => (
                    <div className="dashboard-info-row" key={rowIndex}>
                      <span>{row.label}</span>
                      <strong>{row.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="dashboard-two-column student-layout">
            <div className="premium-dashboard-panel">
              <div className="dashboard-panel-head">
                <div>
                  <h2>Today's Mess Timings</h2>
                  <p>Meal timings for breakfast, lunch and dinner.</p>
                </div>
                <span className="dashboard-panel-chip">Today</span>
              </div>

              <div className="timings-grid">
                <div className="timing-box">
                  <h4>Breakfast</h4>
                  <p>
                    {messTimings.breakfast_start} - {messTimings.breakfast_end}
                  </p>
                </div>

                <div className="timing-box">
                  <h4>Lunch</h4>
                  <p>
                    {messTimings.lunch_start} - {messTimings.lunch_end}
                  </p>
                </div>

                <div className="timing-box">
                  <h4>Dinner</h4>
                  <p>
                    {messTimings.dinner_start} - {messTimings.dinner_end}
                  </p>
                </div>
              </div>
            </div>

            <div className="premium-dashboard-panel">
              <div className="dashboard-panel-head">
                <div>
                  <h2>Quick Access</h2>
                  <p>Use the most important sections quickly.</p>
                </div>
                <span className="dashboard-panel-chip">Shortcuts</span>
              </div>

              <div className="dashboard-quick-grid">
                {studentQuickActions.map((action, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => navigate(action.path)}
                  >
                    {action.icon} {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}