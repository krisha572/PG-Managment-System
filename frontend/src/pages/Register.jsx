import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState("User");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAccountType = (type) => {
    setAccountType(type);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (accountType === "SuperAdmin") {
      setError(
        "Super Admin accounts can only be created by an existing Super Admin."
      );
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password and Confirm Password do not match!");
      return;
    }

    setLoading(true);

    try {
      const endpoint =
        accountType === "Owner"
          ? "/auth/owner-register"
          : "/auth/register";

      const response = await API.post(endpoint, {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
      });

      const data = response.data;

      if (!data.token || !data.user) {
        throw new Error("Registration response is incomplete.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "Owner") {
        navigate("/owner-dashboard", { replace: true });
      } else {
        navigate("/user-dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <PublicNavbar />

      <section className="register-section">
        <div className="register-card">
          <div className="register-icon">⌂</div>

          <span className="register-tag">JOIN STAYEASE PG</span>
          <h1>Create Account</h1>

          <p className="register-description">
            Select your account type to get started.
          </p>

          {/* ACCOUNT TYPE SELECTION */}

          <div className="account-type-selection">
            <button
              type="button"
              className={`account-type-card ${
                accountType === "User" ? "active" : ""
              }`}
              onClick={() => handleAccountType("User")}
            >
              <span className="account-type-icon">🎓</span>
              <strong>Student Account</strong>
              <small>Find and manage your PG stay</small>
            </button>

            <button
              type="button"
              className={`account-type-card ${
                accountType === "Owner" ? "active" : ""
              }`}
              onClick={() => handleAccountType("Owner")}
            >
              <span className="account-type-icon">🏢</span>
              <strong>Owner Account</strong>
              <small>Register and manage your PG</small>
            </button>

            <button
              type="button"
              className={`account-type-card ${
                accountType === "SuperAdmin" ? "active" : ""
              }`}
              onClick={() => handleAccountType("SuperAdmin")}
            >
              <span className="account-type-icon">🛡️</span>
              <strong>Super Admin</strong>
              <small>Platform administration</small>
            </button>
          </div>

          {/* SUPER ADMIN MESSAGE */}

          {accountType === "SuperAdmin" ? (
            <div className="superadmin-notice">
              <h3>Super Admin Account</h3>

              <p>
                Public Super Admin registration is not available.
                Only an existing authorized Super Admin can create
                another Super Admin account.
              </p>

              <Link to="/super-admin-login">
                Go to Super Admin Login →
              </Link>
            </div>
          ) : (
            <>
              <h3 className="selected-account-heading">
                {accountType === "Owner"
                  ? "Owner Registration"
                  : "Student Registration"}
              </h3>

              <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />

                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                {error && (
                  <p className="register-error">{error}</p>
                )}

                <button type="submit" disabled={loading}>
                  {loading
                    ? "Creating Account..."
                    : accountType === "Owner"
                    ? "Create Owner Account →"
                    : "Create Student Account →"}
                </button>
              </form>
            </>
          )}

          <p className="register-login-text">
            Already have an account?{" "}
            <Link to="/login">Login Here</Link>
          </p>

          <Link to="/" className="register-back-link">
            ← Back to Home
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Register;