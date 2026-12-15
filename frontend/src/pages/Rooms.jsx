import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";

import API from "../api";
import "./Settings.css";

function Settings() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/super-admin/me");

      const admin =
        response.data.user ||
        response.data.admin;

      if (!response.data.success || !admin) {
        throw new Error("Unable to load Super Admin profile.");
      }

      setProfile({
        name: admin.name || "",
        email: admin.email || "",
      });

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...admin,
        })
      );

    } catch (err) {
      console.error("SETTINGS PROFILE ERROR:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      setSavingProfile(true);
      setMessage("");
      setError("");

      const response = await API.put(
        "/super-admin/profile",
        {
          name: profile.name.trim(),
          email: profile.email.trim(),
        }
      );

      if (response.data.success) {
        const updatedAdmin = response.data.user;

        setProfile({
          name: updatedAdmin.name,
          email: updatedAdmin.email,
        });

        const storedUser = JSON.parse(
          localStorage.getItem("user") || "{}"
        );

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            ...updatedAdmin,
          })
        );

        setMessage("Profile updated successfully.");
      }

    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Profile update failed."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (passwords.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setSavingPassword(true);

      const response = await API.patch(
        "/super-admin/change-password",
        passwords
      );

      if (response.data.success) {
        setMessage("Password changed successfully.");

        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }

    } catch (err) {
      console.error("PASSWORD CHANGE ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Password change failed."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <RefreshCw className="settings-spin" size={26} />
        <p>Loading Settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">

      <header className="settings-header">
        <div>
          <h1>Super Admin Settings</h1>
          <p>Manage your account information and security.</p>
        </div>

        <button
          className="settings-back-button"
          onClick={() => navigate("/super-admin-dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </header>

      {message && (
        <div className="settings-success">
          {message}
        </div>
      )}

      {error && (
        <div className="settings-error">
          {error}
        </div>
      )}

      {/* PROFILE SETTINGS */}

      <section className="settings-card">

        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <User size={23} />
          </div>

          <div>
            <h2>Profile Settings</h2>
            <p>Update your Super Admin account details.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>

          <div className="settings-form-group">
            <label>Full Name</label>

            <div className="settings-input-wrap">
              <User size={18} />

              <input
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
            <label>Email Address</label>

            <div className="settings-input-wrap">
              <Mail size={18} />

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

          <div className="settings-account-role">
            <ShieldCheck size={19} />
            Account Role: Super Admin
          </div>

          <button
            type="submit"
            className="settings-primary-button"
            disabled={savingProfile}
          >
            <Save size={18} />
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>

        </form>
      </section>

      {/* CHANGE PASSWORD */}

      <section className="settings-card">

        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <LockKeyhole size={23} />
          </div>

          <div>
            <h2>Change Password</h2>
            <p>Update your account password securely.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>

          {[
            {
              name: "currentPassword",
              label: "Current Password",
              placeholder: "Enter current password",
            },
            {
              name: "newPassword",
              label: "New Password",
              placeholder: "Enter new password",
            },
            {
              name: "confirmPassword",
              label: "Confirm New Password",
              placeholder: "Confirm new password",
            },
          ].map((field) => (
            <div className="settings-form-group" key={field.name}>
              <label>{field.label}</label>

              <div className="settings-input-wrap">
                <LockKeyhole size={18} />

                <input
                  type={showPasswords ? "text" : "password"}
                  name={field.name}
                  value={passwords[field.name]}
                  onChange={handlePasswordChange}
                  placeholder={field.placeholder}
                  required
                  minLength={field.name === "currentPassword" ? undefined : 8}
                />

                <button
                  type="button"
                  className="settings-eye-button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  aria-label="Show or hide passwords"
                >
                  {showPasswords ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          ))}

          <p className="settings-password-note">
            Your new password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            className="settings-primary-button"
            disabled={savingPassword}
          >
            <LockKeyhole size={18} />
            {savingPassword ? "Updating..." : "Change Password"}
          </button>

        </form>
      </section>

    </div>
  );
}

export default Settings;