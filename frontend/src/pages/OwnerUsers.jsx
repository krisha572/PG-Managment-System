import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Users,
} from "lucide-react";
import API from "../api";
import "./OwnerUsers.css";

const emptyForm = {
  name: "",
  phone: "",
};

function OwnerUsers() {
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [usersResult, roomsResult] = await Promise.allSettled([
        API.get("/users"),
        API.get("/rooms"),
      ]);

      if (usersResult.status !== "fulfilled") {
        throw usersResult.reason;
      }

      const userData = usersResult.value.data;
      const userList = Array.isArray(userData)
        ? userData
        : userData.users || userData.data || [];

      setUsers(userList.filter((user) => user.role === "User"));

      if (roomsResult.status === "fulfilled") {
        const roomData = roomsResult.value.data;
        setRooms(
          Array.isArray(roomData)
            ? roomData
            : roomData.rooms || roomData.data || []
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Students load nahi ho paaye."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openEdit = (user) => {
    setEditingId(user._id);

    setForm({
      name: user.name || "",
      phone: user.phone || "",
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.put(`/users/${editingId}`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
      });

      setShowModal(false);
      setMessage("Student details successfully updated.");
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Student update nahi hua."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (userId) => {
    const confirmed = window.confirm(
      "Kya aap is student ko delete karna chahte hain?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/users/${userId}`);

      setMessage("Student successfully deleted.");
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Student delete nahi hua. Backend DELETE route check karein."
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const text = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(text) ||
      user.email?.toLowerCase().includes(text) ||
      user.phone?.toLowerCase().includes(text)
    );
  });

  const activeUsers = users.filter(
    (user) => user.isActive !== false
  ).length;

  const getRoomName = (user) => {
    if (!user.assignedRoom) return "Not Assigned";

    if (typeof user.assignedRoom === "object") {
      return user.assignedRoom.roomNumber || "Assigned";
    }

    const room = rooms.find(
      (item) => item._id === user.assignedRoom
    );

    return room?.roomNumber || "Assigned";
  };

  return (
    <div className="owner-users">
      <div className="users-header">
        <div>
          <h2>Students Management</h2>
          <p>View and manage students registered in all your PGs.</p>
        </div>

        <button
          className="users-refresh-btn"
          onClick={fetchUsers}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {message && <div className="users-success">{message}</div>}
      {error && <div className="users-error">{error}</div>}

      <div className="users-summary">
        <div className="users-summary-card">
          <span>Total Students</span>
          <h3>{users.length}</h3>
        </div>

        <div className="users-summary-card">
          <span>Active Students</span>
          <h3>{activeUsers}</h3>
        </div>

        <div className="users-summary-card">
          <span>Inactive Students</span>
          <h3>{users.length - activeUsers}</h3>
        </div>
      </div>

      <div className="users-list-card">
        <div className="users-list-header">
          <h3>Registered Students</h3>

          <div className="users-search">
            <Search size={17} />
            <input
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="users-empty">Loading students...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty">
            <Users size={40} />
            <h3>No Students Found</h3>
            <p>Registered students will appear here.</p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Room</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <strong>{user.name}</strong>
                    </td>

                    <td>{user.email}</td>

                    <td>{user.phone || "—"}</td>

                    <td>{getRoomName(user)}</td>

                    <td>
                      <span
                        className={`users-status ${
                          user.isActive === false
                            ? "inactive"
                            : "active"
                        }`}
                      >
                        {user.isActive === false
                          ? "Inactive"
                          : "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="users-actions">
                        <button
                          className="users-edit-btn"
                          title="Edit"
                          onClick={() => openEdit(user)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="users-delete-btn"
                          title="Delete"
                          onClick={() => handleDelete(user._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="users-modal-overlay">
          <div className="users-modal">
            <div className="users-modal-header">
              <h3>Edit Student</h3>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="users-form-group">
                <label>Student Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="users-form-group">
                <label>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="users-form-actions">
                <button
                  type="button"
                  className="users-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="users-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Update Student"}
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