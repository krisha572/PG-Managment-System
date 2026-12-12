import { Link, NavLink } from "react-router-dom";
import "./PublicNavbar.css";

function PublicNavbar() {
  return (
    <nav className="public-navbar">
      <Link to="/" className="public-logo">
        <span className="public-logo-icon">⌂</span>
        StayManager
      </Link>

      <div className="public-nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/rooms">Rooms</NavLink>
        <NavLink to="/facilities">Facilities</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </div>

      <div className="public-nav-actions">
        <Link to="/login" className="public-login-btn">
          User Login
        </Link>

        <Link to="/register" className="public-register-btn">
          Create Account
        </Link>
      </div>
    </nav>
  );
}

export default PublicNavbar;
