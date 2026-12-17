import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "./OwnerProfile.css";

const OwnerProfile = () => {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    pgName: "",
    address: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/users/profile");
      const data = res.data.owner || res.data.user || res.data;

      setProfile({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        pgName: data.pgName || "",
        address: data.address || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Profile load nahi ho payi."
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
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const res = await API.put("/users/profile", profile);
      const updated = res.data.owner || res.data.user || res.data;

      setProfile((prev) => ({
        ...prev,
        name: updated.name ?? prev.name,
        email: updated.email ?? prev.email,
        phone: updated.phone ?? prev.phone,
        pgName: updated.pgName ?? prev.pgName,
        address: updated.address ?? prev.address,
      }));

      setMessage("Profile successfully update ho gayi.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Profile update nahi ho payi."
      );
    } finally {
      setSaving(false);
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

    if (passwords.newPassword.length < 6) {
      setError("New password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password aur confirm password match nahi karte.");
      return;
    }

    try {
      setSaving(true);

      const res = await API.put("/users/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setMessage(
        res.data.message || "Password successfully change ho gaya."
      );

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Password change nahi ho paya."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="owner-profile-loading">Loading profile...</div>;
  }

  return (
    <div className="owner-profile-page">
      <div className="owner-profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>Manage your account information and security.</p>
        </div>
      </div>

      {message && <div className="owner-profile-success">{message}</div>}
      {error && <div className="owner-profile-error">{error}</div>}

      <div className="owner-profile-grid">
        <form className="owner-profile-card" onSubmit={handleProfileSubmit}>
          <div className="owner-profile-card-heading">
            <div className="owner-profile-icon">👤</div>
            <div>
              <h3>Personal Information</h3>
              <p>Update your owner account details.</p>
            </div>
          </div>

          <div className="owner-profile-form-grid">
            <div className="owner-profile-field">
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

            <div className="owner-profile-field">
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

            <div className="owner-profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="owner-profile-field">
              <label>PG Name</label>
              <input
                type="text"
                name="pgName"
                value={profile.pgName}
                onChange={handleProfileChange}
                placeholder="Enter PG name"
              />
            </div>

            <div className="owner-profile-field owner-profile-full">
              <label>Address</label>
              <textarea
                name="address"
                value={profile.address}
                onChange={handleProfileChange}
                placeholder="Enter your address"
                rows="3"
              />
            </div>
          </div>

          <button
            type="submit"
            className="owner-profile-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <form className="owner-profile-card" onSubmit={handlePasswordSubmit}>
          <div className="owner-profile-card-heading">
            <div className="owner-profile-icon">🔒</div>
            <div>
              <h3>Change Password</h3>
              <p>Keep your account secure.</p>
            </div>
          </div>

          <div className="owner-profile-field">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              required
            />
          </div>

          <div className="owner-profile-field">
            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              minLength="6"
              required
            />
          </div>

          <div className="owner-profile-field">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              required
            />
          </div>

          <button
            type="submit"
            className="owner-profile-btn"
            disabled={saving}
          >
            {saving ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OwnerProfile;