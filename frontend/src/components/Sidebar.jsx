import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const role = (user.role || "student").toLowerCase();
  const isAdmin = role === "admin";
  const isStaff = role === "staff";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const mainItems = [
    { to: "/dashboard", label: "Dashboard", icon: "🏠" },
    { to: "/menu", label: "Menu", icon: "📅" },
    { to: "/attendance", label: "Attendance", icon: "✅" },
    { to: "/complaints", label: "Complaints", icon: "📝" },
    { to: "/payments", label: "Payments", icon: "💳" },
    { to: "/extras", label: "Extras", icon: "➕" },
    { to: "/notices", label: "Notices", icon: "📢" },
    { to: "/profile", label: "Profile", icon: "👤" },
    { to: "/help-center", label: "Help Centre", icon: "🆘" },
  ];

  const adminItems = [
    { to: "/meals", label: "Meals", icon: "🍛" },
    { to: "/students", label: "Students", icon: "👥" },
    { to: "/inventory", label: "Inventory", icon: "📦" },
  ];

  const staffItems = [
    { to: "/students", label: "Students", icon: "👥" },
    { to: "/attendance", label: "Attendance", icon: "✅" },
  ];

  return (
    <aside className="premium-sidebar">
      <div>
        <div className="sidebar-brand-card">
          <div className="sidebar-logo">🍽</div>
          <div>
            <h2>Mess Manager</h2>
            <p>Smart Hostel System</p>
          </div>
        </div>

        <div className="sidebar-user-card">
          <div className="sidebar-user-avatar">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <h3>{user.name || "User"}</h3>
            <span className={`sidebar-role-badge ${role}`}>
              {role}
            </span>
          </div>
        </div>

        <nav className="premium-sidebar-nav">
          <p className="sidebar-section-title">Main</p>

          {mainItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`premium-nav-link ${location.pathname === item.to ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          {isAdmin && (
            <>
              <p className="sidebar-section-title admin-space">Admin</p>
              {adminItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`premium-nav-link ${location.pathname === item.to ? "active" : ""}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </>
          )}

          {isStaff && (
            <>
              <p className="sidebar-section-title admin-space">Staff</p>
              {staffItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`premium-nav-link ${location.pathname === item.to ? "active" : ""}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </>
          )}
        </nav>
      </div>

      <button className="premium-logout-btn" onClick={handleLogout}>
        <span>🚪</span>
        <span>Logout</span>
      </button>
    </aside>
  );
}