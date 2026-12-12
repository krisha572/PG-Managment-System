import { useState, useEffect } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Building2,
  MapPin,
  Pencil,
  LockKeyhole,
  Save,
  X,
} from "lucide-react";

import API from "../api";
import "./OwnerProfile.css";

function OwnerProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    pgName: "",
    address: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // GET OWNER PROFILE
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await API.get("/users/profile");

      // Backend response profile mein hai, user mein nahi
      const user = response.data.profile;

      if (!user) {
        throw new Error("Owner profile not found");
      }

      const profileData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        pgName: user.pgName || "StayEase PG",
        address: user.address || "",
      };

      setProfile(profileData);
      setOriginalProfile(profileData);

      // Update localStorage
      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          name: user.name,
          email: user.email,
          phone: user.phone || "",
          pgName: user.pgName || "",
          address: user.address || "",
        })
      );
    } catch (error) {
      console.error("Profile Load Error:", error);

      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // UPDATE OWNER PROFILE
  const handleProfileSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const response = await API.put("/users/profile", profile);

      // Backend response profile mein hai
      const updatedUser = response.data.profile;

      const updatedProfile = {
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        pgName: updatedUser.pgName || "StayEase PG",
        address: updatedUser.address || "",
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          ...updatedProfile,
        })
      );

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (error) {
      console.error("Profile Update Error:", error);

      setMessage(
        error.response?.data?.message ||
          "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // CANCEL EDIT
  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setEditing(false);
    setMessage("");
  };

  // CHANGE OWNER PASSWORD
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (password.newPassword !== password.confirm) {
      setMessage("New password and confirm password do not match.");
      return;
    }

    if (password.newPassword.length < 6) {
      setMessage("New password must be at least 6 characters.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await API.put("/users/change-password", {
        currentPassword: password.current,
        newPassword: password.newPassword,
      });

      setMessage(response.data.message);

      setPassword({
        current: "",
        newPassword: "",
        confirm: "",
      });

      setPasswordOpen(false);
    } catch (error) {
      console.error("Password Change Error:", error);

      setMessage(
        error.response?.data?.message ||
          "Password change failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // UPDATE INPUT
  const updateField = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (loading) {
    return <div className="op-page">Loading profile...</div>;
  }

  return (
    <div className="op-page">
      <div className="op-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your owner account and PG information.</p>
        </div>

        {!editing && (
          <button
            className="op-edit-btn"
            onClick={() => {
              setMessage("");
              setEditing(true);
            }}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="op-message">{message}</div>
      )}

      <div className="op-profile-layout">
        <div className="op-profile-card">
          <div className="op-cover">
            <div className="op-avatar">
              <UserRound size={42} />
            </div>
          </div>

          <div className="op-owner-info">
            <h2>{profile.name || "Owner"}</h2>
            <p>PG Owner / Administrator</p>
            <span className="op-active-status">
              Active Account
            </span>
          </div>

          <div className="op-profile-divider" />

          <div className="op-contact-info">
            <div>
              <Mail size={17} />
              <span>{profile.email || "Email not added"}</span>
            </div>

            <div>
              <Phone size={17} />
              <span>{profile.phone || "Phone not added"}</span>
            </div>

            <div>
              <Building2 size={17} />
              <span>{profile.pgName || "PG name not added"}</span>
            </div>

            <div>
              <MapPin size={17} />
              <span>{profile.address || "Address not added"}</span>
            </div>
          </div>
        </div>

        <div className="op-details-card">
          <div className="op-card-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Update your personal and PG details.</p>
            </div>
            <UserRound size={22} />
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="op-form-grid">
              <div className="op-field">
                <label>Full Name</label>
                <input
                  value={profile.name}
                  disabled={!editing}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  required
                />
              </div>

              <div className="op-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled={!editing}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  required
                />
              </div>

              <div className="op-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={profile.phone}
                  disabled={!editing}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                  required
                />
              </div>

              <div className="op-field">
                <label>PG Name</label>
                <input
                  value={profile.pgName}
                  disabled={!editing}
                  onChange={(e) =>
                    updateField("pgName", e.target.value)
                  }
                  required
                />
              </div>

              <div className="op-field op-full">
                <label>PG Address</label>
                <textarea
                  rows="3"
                  value={profile.address}
                  disabled={!editing}
                  onChange={(e) =>
                    updateField("address", e.target.value)
                  }
                  required
                />
              </div>
            </div>

            {editing && (
              <div className="op-form-actions">
                <button
                  type="button"
                  className="op-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={17} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="op-save-btn"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>

          <div className="op-password-section">
            <div>
              <h3>
                <LockKeyhole size={18} />
                Account Security
              </h3>
              <p>Change your account password.</p>
            </div>

            <button
              type="button"
              className="op-password-btn"
              onClick={() => {
                setMessage("");
                setPasswordOpen(!passwordOpen);
              }}
            >
              {passwordOpen ? "Close" : "Change Password"}
            </button>
          </div>

          {passwordOpen && (
            <form
              className="op-password-form"
              onSubmit={handlePasswordChange}
            >
              <div className="op-field">
                <label>Current Password</label>
                <input
                  type="password"
                  value={password.current}
                  onChange={(e) =>
                    setPassword({
                      ...password,
                      current: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="op-field">
                <label>New Password</label>
                <input
                  type="password"
                  value={password.newPassword}
                  onChange={(e) =>
                    setPassword({
                      ...password,
                      newPassword: e.target.value,
                    })
                  }
                  minLength="6"
                  required
                />
              </div>

              <div className="op-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={password.confirm}
                  onChange={(e) =>
                    setPassword({
                      ...password,
                      confirm: e.target.value,
                    })
                  }
                  minLength="6"
                  required
                />
              </div>

              <button
                type="submit"
                className="op-save-btn"
                disabled={saving}
              >
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default OwnerProfile;