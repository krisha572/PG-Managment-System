import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  Pencil,
  X,
  Phone,
  Mail,
  RefreshCw,
} from "lucide-react";
import API from "../api";
import "./OwnerUsers.css";

function OwnerUsers({ selectedPG = "" }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const emptyForm = {
    name: "",
    phone: "",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchUsers = useCallback(async () => {
    if (!selectedPG) {
      setUsers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/users?pgId=${encodeURIComponent(selectedPG)}`
      );

      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Students Fetch Error:", err.response?.data || err);
      setUsers([]);
      setError(
        err.response?.data?.message || "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedPG]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((user) => {
    const roomNumber = user.assignedRoom?.roomNumber || "";

    const text = [
      user.name,
      user.email,
      user.phone,
      roomNumber,
    ]
      .join(" ")
      .toLowerCase();

    return text.includes(search.toLowerCase());
  });

  const handleEdit = (user) => {
    setEditId(user._id);
    setForm({
      name: user.name || "",
      phone: user.phone || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPG || !editId) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await API.put(
        `/users/${editId}?pgId=${encodeURIComponent(selectedPG)}`,
        {
          name: form.name.trim(),
          phone: form.phone.trim(),
        }
      );

      setSuccess("Student details updated successfully!");
      setShowForm(false);
      setEditId(null);
      setForm(emptyForm);

      await fetchUsers();
    } catch (err) {
      console.error("Student Update Error:", err.response?.data || err);
      setError(
        err.response?.data?.message || "Unable to update student details."
      );
    } finally {
      setSaving(false);
    }
  };

  const activeUsers = users.filter(
    (user) => user.isActive !== false
  ).length;

  const assignedUsers = users.filter(
    (user) => user.assignedRoom
  ).length;

  return (
    <div className="owner-users-page">
      <div className="owner-users-heading">
        <div>
          <h1>Students Management</h1>
          <p>View and manage students registered with this PG.</p>
        </div>

        <button
          type="button"
          className="owner-user-add-btn"
          onClick={fetchUsers}
          disabled={loading || !selectedPG}
        >
          <RefreshCw size={17} />
          Refresh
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

      {!selectedPG ? (
        <div className="owner-users-table-card">
          <p className="owner-users-empty">
            Please select a PG first.
          </p>
        </div>
      ) : (
        <>
          <div className="owner-users-stats">
            <div className="owner-users-stat-card">
              <div className="owner-users-icon purple">
                <Users />
              </div>
              <div>
                <p>Total Students</p>
                <h2>{users.length}</h2>
              </div>
            </div>

            <div className="owner-users-stat-card">
              <div className="owner-users-icon green">
                <Users />
              </div>
              <div>
                <p>Active Students</p>
                <h2>{activeUsers}</h2>
              </div>
            </div>

            <div className="owner-users-stat-card">
              <div className="owner-users-icon purple">
                <Users />
              </div>
              <div>
                <p>Room Assigned</p>
                <h2>{assignedUsers}</h2>
              </div>
            </div>
          </div>

          <div className="owner-users-table-card">
            <div className="owner-users-table-heading">
              <div>
                <h2>Registered Students</h2>
                <p>Only students associated with the selected PG are shown.</p>
              </div>

              <div className="owner-users-search">
                <Search size={18} />
                <input
                  placeholder="Search student..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="owner-users-table-wrap">
              <table className="owner-users-table">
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
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="owner-users-empty">
                        Loading students...
                      </td>
                    </tr>
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <strong>{user.name}</strong>
                        </td>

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
                              user.isActive !== false
                                ? "owner-user-active"
                                : "owner-user-inactive"
                            }
                          >
                            {user.isActive !== false ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <div className="owner-user-actions">
                            <button
                              type="button"
                              title="Edit student"
                              onClick={() => handleEdit(user)}
                            >
                              <Pencil size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="owner-users-empty">
                        No students found for this PG.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showForm && (
        <div className="owner-users-modal-overlay">
          <div className="owner-users-modal">
            <div className="owner-users-modal-heading">
              <div>
                <h2>Edit Student</h2>
                <p>Update the student's basic contact details.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditId(null);
                  setError("");
                }}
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

              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />

              <div className="owner-users-form-buttons">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditId(null);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? "Please wait..." : "Update Student"}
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