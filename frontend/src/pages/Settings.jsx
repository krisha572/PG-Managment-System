import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  ShieldCheck,
  RefreshCw,
  LockKeyhole,
  Save,
  Pencil,
  Eye,
  EyeOff,
} from "lucide-react";

import API from "../api";
import "./Settings.css";

function Settings() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await API.get("/super-admin/me");

      const admin = response.data.user;

      setUser(admin);
      setProfile({
        name: admin.name || "",
        email: admin.email || "",
      });
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message ||
          "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // EDIT PROFILE
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!profile.name.trim() || !profile.email.trim()) {
      showMessage("error", "Name and email are required.");
      return;
    }

    try {
      setProfileLoading(true);
      setMessage({ type: "", text: "" });

      const response = await API.put("/super-admin/profile", {
        name: profile.name.trim(),
        email: profile.email.trim().toLowerCase(),
      });

      setUser(response.data.user);

      setProfile({
        name: response.data.user.name,
        email: response.data.user.email,
      });

      setEditMode(false);

      showMessage(
        "success",
        response.data.message || "Profile updated successfully."
      );
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      showMessage("error", "Please fill all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      showMessage(
        "error",
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      showMessage(
        "error",
        "New password and confirm password do not match."
      );
      return;
    }

    try {
      setMessage({ type: "", text: "" });

      const response = await API.patch(
        "/super-admin/change-password",
        password
      );

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showMessage(
        "success",
        response.data.message || "Password changed successfully."
      );
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message ||
          "Failed to change password."
      );
    }
  };

  const togglePassword = (field) => {
    setShowPassword({
      ...showPassword,
      [field]: !showPassword[field],
    });
  };

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-loading">
          Loading Settings...
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-tag">ACCOUNT SETTINGS</span>
          <h1>Settings</h1>
          <p>Manage your Super Admin account and security.</p>
        </div>

        <button
          className="settings-back-button"
          onClick={() => navigate("/super-admin-dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      {message.text && (
        <div className={`settings-message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* PROFILE CARD */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <div>
            <h2>Profile Information</h2>
            <p>View and update your personal details.</p>
          </div>

          {!editMode && (
            <button
              className="settings-edit-button"
              onClick={() => {
                setProfile({
                  name: user?.name || "",
                  email: user?.email || "",
                });
                setMessage({ type: "", text: "" });
                setEditMode(true);
              }}
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          )}
        </div>

        <div className="settings-profile-top">
          <div className="settings-avatar">
            <User size={32} />
          </div>

          <div>
            <h2>{user?.name}</h2>
            <span className="settings-role">Super Admin</span>
          </div>
        </div>

        {editMode ? (
          <form onSubmit={handleProfileSubmit}>
            <div className="settings-form-grid">
              <div className="settings-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="settings-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div className="settings-form-actions">
              <button
                type="button"
                className="settings-cancel-button"
                onClick={() => {
                  setEditMode(false);
                  setProfile({
                    name: user?.name || "",
                    email: user?.email || "",
                  });
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="settings-save-button"
                disabled={profileLoading}
              >
                <Save size={17} />
                {profileLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="settings-details-grid">
            <div className="settings-detail">
              <span><User size={17} /> Full Name</span>
              <h3>{user?.name || "Not Available"}</h3>
            </div>

            <div className="settings-detail">
              <span><Mail size={17} /> Email Address</span>
              <h3>{user?.email || "Not Available"}</h3>
            </div>

            <div className="settings-detail">
              <span><ShieldCheck size={17} /> Account Role</span>
              <h3>Super Admin</h3>
            </div>
          </div>
        )}
      </div>

      {/* CHANGE PASSWORD CARD */}
      <div className="settings-card password-card">
        <div className="settings-card-heading">
          <div>
            <h2>Change Password</h2>
            <p>Update your account password securely.</p>
          </div>

          <div className="settings-password-icon">
            <LockKeyhole size={23} />
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>
          <div className="settings-password-grid">
            <div className="settings-field">
              <label>Current Password</label>
              <div className="settings-password-input">
                <input
                  type={showPassword.current ? "text" : "password"}
                  name="currentPassword"
                  value={password.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => togglePassword("current")}
                  aria-label="Toggle current password visibility"
                >
                  {showPassword.current ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="settings-field">
              <label>New Password</label>
              <div className="settings-password-input">
                <input
                  type={showPassword.new ? "text" : "password"}
                  name="newPassword"
                  value={password.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => togglePassword("new")}
                  aria-label="Toggle new password visibility"
                >
                  {showPassword.new ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="settings-field">
              <label>Confirm New Password</label>
              <div className="settings-password-input">
                <input
                  type={showPassword.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={password.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => togglePassword("confirm")}
                  aria-label="Toggle confirm password visibility"
                >
                  {showPassword.confirm ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
          </div>

          <p className="settings-password-note">
            Your new password must be at least 8 characters long.
          </p>

          <div className="settings-form-actions">
            <button
              type="submit"
              className="settings-save-button"
            >
              <LockKeyhole size={17} />
              Change Password
            </button>
          </div>
        </form>
      </div>

      {/* SECURITY CARD */}
      <div className="settings-security-card">
        <ShieldCheck size={27} />

        <div>
          <h3>Account Security</h3>
          <p>
            Only your authenticated Super Admin account can
            update these profile details and change its password.
          </p>
        </div>
      </div>

      <div className="settings-refresh-area">
        <button
          className="settings-refresh-button"
          onClick={fetchProfile}
        >
          <RefreshCw size={16} />
          Refresh Profile
        </button>
      </div>
    </div>
  );
}

export default Settings;