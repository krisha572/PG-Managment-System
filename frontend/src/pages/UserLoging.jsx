import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../api";
import "./UserLoging.css";

function UserLogin() {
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

      if (!data.user || !data.token) {
        throw new Error("Login response is incomplete.");
      }

      if (data.user.role !== "User") {
        setError("Please use the Owner Login.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/user-dashboard", { replace: true });

    } catch (err) {
      console.error("USER LOGIN ERROR:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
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

          <span className="login-tag">WELCOME BACK</span>
          <h1>User Login</h1>

          <p className="login-description">
            Login to your StayManager account
            and manage your stay easily.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Login to Account →"}
            </button>
          </form>

          <p className="login-register-text">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </p>

          <Link to="/" className="login-back-link">
            ← Back to Home
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default UserLogin;