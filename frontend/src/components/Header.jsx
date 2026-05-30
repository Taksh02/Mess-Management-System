import { useNavigate } from "react-router-dom";

export default function Header() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <header className="header premium-header">
      <div>
        <h2>Mess Management Dashboard</h2>
        <p className="header-sub">
          Welcome back, {user.name || "User"} — manage everything smoothly
        </p>
      </div>

      <div className="header-right">
        <div className="header-user-pill">
          <span className="header-user-avatar">
            {(user.name || "U").charAt(0).toUpperCase()}
          </span>
          <div className="header-user-text">
            <strong>{user.name || "User"}</strong>
            <span>{user.role || "student"}</span>
          </div>
        </div>

        <button className="logout-btn-top premium-top-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}