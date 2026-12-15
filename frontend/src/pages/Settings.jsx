import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Mail,
  RefreshCw,
  LockKeyhole,
} from "lucide-react";

import API from "../api";
import "./Settings.css";

function Settings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/super-admin/me");
      const admin = response.data.user;

      setProfile(admin);

      // Keep the latest account details in local storage.
      const savedUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({ ...savedUser, ...admin })
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Super Admin profile load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your Super Admin account information</p>
        </div>

        <button
          className="settings-back-button"
          onClick={() =>
            navigate("/super-admin-dashboard", {
              replace: true,
            })
          }
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      {error && (
        <div className="settings-error">{error}</div>
      )}

      {loading ? (
        <div className="settings-loading">
          Loading account settings...
        </div>
      ) : profile ? (
        <>
          <div className="settings-stats">
            <div className="settings-stat-card">
              <div className="settings-stat-icon">
                <ShieldCheck size={25} />
              </div>
              <div>
                <h3>Super Admin</h3>
                <p>Account Role</p>
              </div>
            </div>

            <div className="settings-stat-card">
              <div className="settings-stat-icon">
                <LockKeyhole size={25} />
              </div>
              <div>
                <h3>Protected</h3>
                <p>Account Access</p>
              </div>
            </div>
          </div>

          <div className="settings-content">
            <div className="settings-section-heading">
              <div>
                <h2>Admin Profile</h2>
                <p>Your registered Super Admin account details</p>
              </div>

              <button
                className="settings-refresh-button"
                onClick={fetchProfile}
                disabled={loading}
              >
                <RefreshCw size={17} />
                Refresh
              </button>
            </div>

            <div className="settings-profile-card">
              <div className="settings-profile-avatar">
                <User size={30} />
              </div>

              <div>
                <h3>{profile.name || "Super Admin"}</h3>
                <span>Super Administrator</span>
              </div>
            </div>

            <div className="settings-details-grid">
              <div className="settings-detail">
                <label>
                  <User size={17} />
                  Full Name
                </label>
                <p>{profile.name || "-"}</p>
              </div>

              <div className="settings-detail">
                <label>
                  <Mail size={17} />
                  Email Address
                </label>
                <p>{profile.email || "-"}</p>
              </div>

              <div className="settings-detail">
                <label>
                  <ShieldCheck size={17} />
                  Account Role
                </label>
                <p>{profile.role || "SuperAdmin"}</p>
              </div>

              <div className="settings-detail">
                <label>
                  <LockKeyhole size={17} />
                  Account Security
                </label>
                <p>Protected Login</p>
              </div>
            </div>
          </div>

          <div className="settings-content settings-security">
            <div className="settings-security-icon">
              <LockKeyhole size={24} />
            </div>
            <div>
              <h2>Password & Security</h2>
              <p>
                Your account is protected by Super Admin
                authentication. Password changes require a
                secure backend password verification route.
              </p>
            </div>
          </div>
        </>
      ) : null}

    </div>
  );
}

export default Settings;