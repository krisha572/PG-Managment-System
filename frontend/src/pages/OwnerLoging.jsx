import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../api";
import "./UserLoging.css";

function OwnerLoging() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const data = response.data;

      if (data.user.role !== "Owner") {
        setError("Access denied! Owner account required.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/owner-dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-login-page">
      <PublicNavbar />

      <section className="user-login-section">
        <div className="user-login-card">
          <div className="user-login-icon">⌂</div>

          <span className="login-tag">OWNER PORTAL</span>
          <h1>Owner Login</h1>

          <p className="login-description">
            Login to manage your PG Hostel.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter owner email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter owner password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Login as Owner →"}
            </button>
          </form>

          <Link to="/" className="login-back-link">
            ← Back to Home
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default OwnerLoging;