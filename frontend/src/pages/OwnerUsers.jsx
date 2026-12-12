import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  X,
  Phone,
  Mail,
} from "lucide-react";
import API from "../api";
import "./OwnerUsers.css";

function OwnerUsers() {
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    room: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, roomResponse] = await Promise.all([
        API.get("/users"),
        API.get("/rooms"),
      ]);

      setUsers(userResponse.data.users || []);

      const roomData = roomResponse.data;

      setRooms(
        Array.isArray(roomData)
          ? roomData
          : roomData.rooms || []
      );
    } catch (err) {
      console.error("Fetch Error:", err);
      setError(
        err.response?.data?.message || "Unable to load users and rooms."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredUsers = users.filter((user) => {
    const roomNumber = user.assignedRoom?.roomNumber || "";

    return `${user.name} ${user.email} ${roomNumber}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        assignedRoom: form.room || null,
      };

      if (!editId) {
        if (!form.password || form.password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }

        payload.password = form.password;
      }

      if (editId) {
        await API.put(`/users/${editId}`, payload);
        setSuccess("User and room assignment updated successfully!");
      } else {
        await API.post("/users", payload);
        setSuccess("User added successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);

      await fetchData();
    } catch (err) {
      console.error("Save Error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message || "Unable to save user."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user) => {
    setEditId(user._id);

    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "",
      room: user.assignedRoom?._id || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setError("");
      await API.delete(`/users/${id}`);
      setSuccess("User deleted successfully!");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete user."
      );
    }
  };

  const activeUsers = users.filter((user) => user.isActive).length;

  const activeRooms = rooms.filter(
    (room) => room.isActive !== false
  );

  return (
    <div className="owner-users-page">

      <div className="owner-users-heading">
        <div>
          <h1>User Management</h1>
          <p>Manage your registered PG tenants.</p>
        </div>

        <button
          className="owner-user-add-btn"
          onClick={() => {
            setEditId(null);
            setForm(emptyForm);
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
        >
          <UserPlus size={18} /> Add User
        </button>
      </div>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: 12 }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ color: "#16a34a", marginBottom: 12 }}>
          {success}
        </p>
      )}

      <div className="owner-users-stats">
        <div className="owner-users-stat-card">
          <div className="owner-users-icon purple">
            <Users />
          </div>
          <div>
            <p>Total Users</p>
            <h2>{users.length}</h2>
          </div>
        </div>

        <div className="owner-users-stat-card">
          <div className="owner-users-icon green">
            <UserPlus />
          </div>
          <div>
            <p>Active Users</p>
            <h2>{activeUsers}</h2>
          </div>
        </div>
      </div>

      <div className="owner-users-table-card">
        <div className="owner-users-table-heading">
          <div>
            <h2>All Registered Users</h2>
            <p>View and manage tenant information.</p>
          </div>

          <div className="owner-users-search">
            <Search size={18} />
            <input
              placeholder="Search user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="owner-users-table-wrap">
          <table className="owner-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Room</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="owner-users-empty">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td><strong>{user.name}</strong></td>

                    <td>
                      <Mail size={14} /> {user.email}
                    </td>

                    <td>
                      <Phone size={14} /> {user.phone || "-"}
                    </td>

                    <td>
                      {user.assignedRoom?.roomNumber || "Not Assigned"}
                    </td>

                    <td>
                      <span
                        className={
                          user.isActive
                            ? "owner-user-active"
                            : "owner-user-inactive"
                        }
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="owner-user-actions">
                        <button onClick={() => handleEdit(user)}>
                          <Pencil size={16} />
                        </button>

                        <button onClick={() => handleDelete(user._id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="owner-users-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="owner-users-modal-overlay">
          <div className="owner-users-modal">

            <div className="owner-users-modal-heading">
              <div>
                <h2>{editId ? "Edit User" : "Add New User"}</h2>
                <p>Enter tenant details and assign a room.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />

              <label>Email Address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
              />

              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                required
              />

              {!editId && (
                <>
                  <label>User Password</label>
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    required
                  />
                </>
              )}

              <label>Assign Room</label>

              <select
                name="room"
                value={form.room}
                onChange={handleChange}
              >
                <option value="">No Room Assigned</option>

                {activeRooms.map((room) => {
                  const available =
                    Number(room.totalBeds || 0) -
                    Number(room.occupiedBeds || 0);

                  return (
                    <option key={room._id} value={room._id}>
                      Room {room.roomNumber} | {room.roomType} |
                      Floor: {room.floor} | Rent: ₹{room.rentPerBed} |
                      {available > 0
                        ? `${available} beds available`
                        : "FULL"}
                    </option>
                  );
                })}
              </select>

              <div className="owner-users-form-buttons">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving
                    ? "Please wait..."
                    : editId
                      ? "Update User"
                      : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerUsers;