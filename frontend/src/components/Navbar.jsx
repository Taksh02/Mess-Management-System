import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="nav">
      <Link to="/">Login</Link>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/menu">Menu</Link>
      <Link to="/meals">Meals</Link>
      <Link to="/complaints">Complaints</Link>
      <Link to="/payments">Payments</Link>
      <Link to="/students">Students</Link>
      <Link to="/extras">Extras</Link>
      <Link to="/notices">Notices</Link>
    </nav>
  );
}