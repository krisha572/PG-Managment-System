import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./SuperAdminLogin.css";

function SuperAdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "/auth/super-admin-login",
        {
          email: email.trim().toLowerCase(),
          password,
        }
      );

      const { token, user } = response.data;

      if (!token || user?.role !== "SuperAdmin") {
        setError("Invalid Super Admin account.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/super-admin-dashboard", {
        replace: true,
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="super-admin-login-page">
      <div className="super-admin-login-card">

        <div className="super-admin-login-icon">
          <span>SA</span>
        </div>

        <h2>Super Admin Login</h2>
        <p>Sign in to manage StayEase PG.</p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter Super Admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="super-admin-login-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Login"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default SuperAdminLogin;