import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Save,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";

import API from "../utils/api";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await API.get("/super-admin/me");

      if (response.data.success) {
        const admin = response.data.user || response.data.admin;

        setProfile({
          name: admin?.name || "",
          email: admin?.email || "",
        });
      }
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to load Super Admin profile.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage({ type: "", text: "" });

    if (!profile.name.trim() || !profile.email.trim()) {
      setProfileMessage({
        type: "error",
        text: "Name and email are required.",
      });
      return;
    }

    try {
      setProfileLoading(true);

      const response = await API.put("/super-admin/profile", {
        name: profile.name.trim(),
        email: profile.email.trim(),
      });

      const updatedUser = response.data.user;

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email,
      });

      setProfileMessage({
        type: "success",
        text: response.data.message || "Profile updated successfully.",
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update profile.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage({ type: "", text: "" });

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordMessage({
        type: "error",
        text: "Please fill all password fields.",
      });
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await API.patch(
        "/super-admin/change-password",
        passwords
      );

      setPasswordMessage({
        type: "success",
        text: response.data.message || "Password changed successfully.",
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to change password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <RefreshCw className="settings-spinner" size={25} />
        <p>Loading Settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your Super Admin profile and password.</p>
        </div>

        <button
          className="settings-back-button"
          onClick={() => navigate("/super-admin-dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="settings-content">
        {/* PROFILE SETTINGS */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <User size={22} />
            </div>

            <div>
              <h2>Profile Settings</h2>
              <p>Update your Super Admin account details.</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit}>
            <div className="settings-form-group">
              <label htmlFor="admin-name">Full Name</label>

              <div className="settings-input-wrap">
                <User size={18} />
                <input
                  id="admin-name"
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your name"
                  required
                />
              </div>
            </div>

            <div className="settings-form-group">
              <label htmlFor="admin-email">Email Address</label>

              <div className="settings-input-wrap">
                <Mail size={18} />
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {profileMessage.text && (
              <div className={`settings-message ${profileMessage.type}`}>
                {profileMessage.text}
              </div>
            )}

            <button
              type="submit"
              className="settings-submit-button"
              disabled={profileLoading}
            >
              <Save size={17} />
              {profileLoading ? "Updating..." : "Update Profile"}
            </button>
          </form>
        </section>

        {/* CHANGE PASSWORD */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Lock size={22} />
            </div>

            <div>
              <h2>Change Password</h2>
              <p>Choose a strong password for your account.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit}>
            <div className="settings-form-group">
              <label htmlFor="current-password">Current Password</label>

              <div className="settings-input-wrap">
                <Lock size={18} />
                <input
                  id="current-password"
                  type={showPasswords.current ? "text" : "password"}
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="settings-eye-button"
                  onClick={() => togglePassword("current")}
                  aria-label="Toggle current password visibility"
                >
                  {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="settings-form-group">
              <label htmlFor="new-password">New Password</label>

              <div className="settings-input-wrap">
                <Lock size={18} />
                <input
                  id="new-password"
                  type={showPasswords.new ? "text" : "password"}
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="settings-eye-button"
                  onClick={() => togglePassword("new")}
                  aria-label="Toggle new password visibility"
                >
                  {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="settings-form-group">
              <label htmlFor="confirm-password">Confirm New Password</label>

              <div className="settings-input-wrap">
                <Lock size={18} />
                <input
                  id="confirm-password"
                  type={showPasswords.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="settings-eye-button"
                  onClick={() => togglePassword("confirm")}
                  aria-label="Toggle confirm password visibility"
                >
                  {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <p className="settings-password-hint">
              Password must contain at least 8 characters.
            </p>

            {passwordMessage.text && (
              <div className={`settings-message ${passwordMessage.type}`}>
                {passwordMessage.text}
              </div>
            )}

            <button
              type="submit"
              className="settings-submit-button"
              disabled={passwordLoading}
            >
              <Lock size={17} />
              {passwordLoading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Settings;