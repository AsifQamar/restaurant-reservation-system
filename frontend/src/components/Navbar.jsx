import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          Maison <span>Doré</span>
        </Link>

        <nav className="nav-links">
          {!user && (
            <>
              <Link to="/login">Sign In</Link>
              <Link to="/register" className="btn btn-outline btn-sm">
                Reserve a Table
              </Link>
            </>
          )}

          {user && user.role === "customer" && (
            <>
              <Link to="/dashboard">My Reservations</Link>
              <Link to="/new-reservation" className="btn btn-outline btn-sm">
                New Reservation
              </Link>
            </>
          )}

          {user && user.role === "admin" && (
            <>
              <Link to="/admin">Reservations</Link>
              <Link to="/admin/tables">Tables</Link>
            </>
          )}

          {user && (
            <button className="btn btn-primary btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
