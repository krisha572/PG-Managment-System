import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./OwnerLoging.css";

function OwnerLoging() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid server response. Please try again.");
      }

      if (user.role !== "Owner") {
        setError("Access denied. Owner account required.");
        return;
      }

      // Save Owner login information
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Open Owner Dashboard
      navigate("/owner-dashboard", { replace: true });

    } catch (err) {
      console.error("OWNER LOGIN ERROR:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PublicNavbar />

      <div className="login-container">
        <div className="login-box">
          <h2>Owner Login</h2>
          <p>Login to manage your StayEase PG website.</p>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter owner email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <input
                type="password"
                placeholder="Enter owner password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="login-footer">
            Are you a User?{" "}
            <Link to="/login">User Login</Link>
          </p>

          <p className="login-footer">
            <Link to="/">Back to Home</Link>
          </p>
        </div>
      </div>

      <PublicFooter />
    </>
  );
}

export default OwnerLoging;