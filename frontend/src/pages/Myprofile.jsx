import "./Myprofile.css";
import { useState, useEffect } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  BedDouble,
  CalendarDays,
  Edit3,
  Save,
  X,
} from "lucide-react";
import API from "../api";

function MyProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    room: "",
    roomType: "",
    joiningDate: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  // Load logged-in user's profile
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/users/my-profile");
      const user = response.data.profile;

      const room = user.assignedRoom;

      const profileData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        room: room?.roomNumber
          ? String(room.roomNumber)
          : "Not Assigned",
        roomType: room?.roomType || "Not Assigned",
        joiningDate: user.admissionDate
          ? new Date(user.admissionDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Not Available",
      };

      setProfile(profileData);
      setOriginalProfile(profileData);

      // Keep updated details in localStorage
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
        })
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Profile load nahi ho payi. Please login again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Save profile to MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await API.put("/users/my-profile", {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
      });

      const updatedUser = response.data.profile;

      const updatedProfile = {
        ...profile,
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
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
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone || "",
        })
      );

      setIsEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Profile update nahi ho payi."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  if (loading) {
    return (
      <div className="my-profile-page">
        <h2>Loading your profile...</h2>
      </div>
    );
  }

  return (
    <div className="my-profile-page">
      <div className="profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>View and manage your personal information.</p>
        </div>

        {!isEditing && (
          <button
            className="edit-profile-btn"
            onClick={() => {
              setIsEditing(true);
              setError("");
              setSuccess("");
            }}
          >
            <Edit3 size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div style={{ color: "#dc2626", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ color: "#16a34a", marginBottom: "15px" }}>
          {success}
        </div>
      )}

      <div className="profile-main-card">
        <div className="profile-banner">
          <div className="profile-avatar">
            <UserRound size={42} />
          </div>

          <div>
            <h2>{profile.name || "User"}</h2>
            <p>StayManager Tenant</p>
            <span className="profile-active">Active Member</span>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="profile-information">
            <h3>Personal Information</h3>

            <div className="profile-fields">
              <div className="profile-field">
                <label>Full Name</label>
                <div className="profile-input-wrap">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <div className="profile-input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <div className="profile-input-wrap">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={profile.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Address</label>
                <div className="profile-input-wrap">
                  <MapPin size={18} />
                  <input
                    type="text"
                    name="address"
                    placeholder="Enter your address"
                    value={profile.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="profile-information">
            <h3>Accommodation Information</h3>

            <div className="profile-fields">
              <div className="profile-field">
                <label>Room Number</label>
                <div className="profile-input-wrap">
                  <BedDouble size={18} />
                  <input
                    value={profile.room}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Room Type</label>
                <div className="profile-input-wrap">
                  <BedDouble size={18} />
                  <input
                    value={profile.roomType}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Joining Date</label>
                <div className="profile-input-wrap">
                  <CalendarDays size={18} />
                  <input
                    value={profile.joiningDate}
                    disabled
                    readOnly
                  />
                </div>
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="profile-actions">
              <button
                type="submit"
                className="save-profile-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="cancel-profile-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={17} />
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default MyProfile;