import { Link } from "react-router-dom";
import "./PublicFooter.css";

function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="footer-main">

        <div className="footer-brand">
          <h2>⌂ StayManager</h2>
          <p>
            Smart PG & Hostel Management System.
            Making your living experience comfortable,
            simple and organized.
          </p>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/rooms">Rooms</Link>
          <Link to="/facilities">Facilities</Link>
        </div>

        <div className="footer-column">
          <h3>Account</h3>
          <Link to="/login">User Login</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Contact</h3>
          <p>PG & Hostel Management</p>
          <p>Support available for our users</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 StayManager. All rights reserved.</p>
        <p>Designed for Smart Living.</p>
      </div>
    </footer>
  );
}

export default PublicFooter;