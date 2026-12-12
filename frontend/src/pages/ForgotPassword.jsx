import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import API from "../api";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // STEP 1: SEND OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await API.post("/auth/forgot-password", {
        email,
      });

      setMessage(response.data.message);
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to generate OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await API.post("/auth/verify-reset-otp", {
        email,
        otp,
      });

      setMessage(response.data.message);
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await API.post("/auth/reset-password", {
        email,
        newPassword,
      });

      setMessage(response.data.message);
      setStep(4);
    } catch (err) {
      setError(
        err.response?.data?.message || "Password reset failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <PublicNavbar />

      <section className="forgot-section">
        <div className="forgot-card">

          <div className="forgot-icon">
            {step === 1 && <Mail size={35} />}
            {step === 2 && <ShieldCheck size={35} />}
            {step === 3 && <KeyRound size={35} />}
            {step === 4 && <CheckCircle size={35} />}
          </div>

          <span className="forgot-tag">ACCOUNT RECOVERY</span>

          {step === 1 && (
            <>
              <h1>Forgot Password?</h1>
              <p>
                Enter your registered email address to generate
                your password reset OTP.
              </p>

              <form onSubmit={handleSendOTP}>
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Generating OTP..." : "Generate OTP →"}
                </button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <h1>Verify OTP</h1>
              <p>
                Enter the 6-digit OTP shown in your backend terminal.
                It is valid for 5 minutes.
              </p>

              <form onSubmit={handleVerifyOTP}>
                <label>6-Digit OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength="6"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, ""))
                  }
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Verifying..." : "Verify OTP →"}
                </button>
              </form>

              <button
                type="button"
                className="forgot-back-link"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setError("");
                  setMessage("");
                }}
              >
                <ArrowLeft size={15} /> Back
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <h1>Set New Password</h1>
              <p>Create a new password for your account.</p>

              <form onSubmit={handleResetPassword}>
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength="6"
                  required
                />

                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  minLength="6"
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Updating..." : "Reset Password →"}
                </button>
              </form>
            </>
          )}

          {step === 4 && (
            <>
              <h1>Password Reset!</h1>
              <p>
                Your password has been changed successfully.
                You can now login using your new password.
              </p>

              <Link to="/login" className="forgot-success-link">
                Go to Login →
              </Link>
            </>
          )}

          {error && (
            <div className="forgot-error">{error}</div>
          )}

          {message && step !== 4 && (
            <div className="forgot-message">{message}</div>
          )}

          {step !== 4 && (
            <Link to="/login" className="forgot-back-link">
              <ArrowLeft size={15} /> Back to Login
            </Link>
          )}

        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default ForgotPassword;