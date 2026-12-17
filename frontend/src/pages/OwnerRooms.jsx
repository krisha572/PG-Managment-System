import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  BedDouble,
  X,
} from "lucide-react";
import API from "../api";
import "./OwnerRooms.css";

const initialForm = {
  roomNumber: "",
  roomType: "Single",
  floor: "",
  totalBeds: 1,
  rentPerBed: "",
};

function OwnerRooms() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/rooms");
      const data = response.data;

      setRooms(
        Array.isArray(data)
          ? data
          : data.rooms || data.data || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Rooms load nahi ho paaye."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (room) => {
    setEditingId(room._id);
    setForm({
      roomNumber: room.roomNumber || "",
      roomType: room.roomType || "Single",
      floor: room.floor || "",
      totalBeds: room.totalBeds || 1,
      rentPerBed: room.rentPerBed ?? "",
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        roomNumber: form.roomNumber.trim(),
        roomType: form.roomType,
        floor: form.floor.trim(),
        totalBeds: Number(form.totalBeds),
        rentPerBed: Number(form.rentPerBed),
      };

      if (
        !payload.roomNumber ||
        !payload.floor ||
        payload.totalBeds < 1 ||
        payload.rentPerBed < 0 ||
        !Number.isFinite(payload.rentPerBed)
      ) {
        setError("Please sabhi details sahi bharein.");
        return;
      }

      if (editingId) {
        await API.put(`/rooms/${editingId}`, payload);
        setMessage("Room successfully updated.");
      } else {
        await API.post("/rooms", payload);
        setMessage("Room successfully added.");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message || "Room save nahi ho paya."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (roomId) => {
    const confirmed = window.confirm(
      "Kya aap sach mein is room ko delete karna chahte hain?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/rooms/${roomId}`);

      setMessage("Room successfully deleted.");
      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message || "Room delete nahi ho paya."
      );
    }
  };

  const filteredRooms = rooms.filter((room) =>
    String(room.roomNumber || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(0, totalBeds - occupiedBeds);

  return (
    <div className="owner-rooms">
      <div className="rooms-header">
        <div>
          <h2>Rooms Management</h2>
          <p>Manage your PG rooms and bed availability.</p>
        </div>

        <div className="rooms-header-actions">
          <button
            className="rooms-refresh-btn"
            onClick={fetchRooms}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button className="rooms-add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Room
          </button>
        </div>
      </div>

      {message && <div className="rooms-success">{message}</div>}
      {error && <div className="rooms-error">{error}</div>}

      <div className="rooms-summary">
        <div className="rooms-summary-card">
          <span>Total Rooms</span>
          <h3>{rooms.length}</h3>
        </div>

        <div className="rooms-summary-card">
          <span>Total Beds</span>
          <h3>{totalBeds}</h3>
        </div>

        <div className="rooms-summary-card">
          <span>Occupied Beds</span>
          <h3>{occupiedBeds}</h3>
        </div>

        <div className="rooms-summary-card">
          <span>Available Beds</span>
          <h3>{availableBeds}</h3>
        </div>
      </div>

      <div className="rooms-list-card">
        <div className="rooms-list-header">
          <h3>All Rooms</h3>

          <div className="rooms-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search room number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="rooms-empty">Loading rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="rooms-empty">
            <BedDouble size={38} />
            <h3>No Rooms Found</h3>
            <p>Add your first room to get started.</p>
          </div>
        ) : (
          <div className="rooms-table-wrapper">
            <table className="rooms-table">
              <thead>
                <tr>
                  <th>Room No.</th>
                  <th>Room Type</th>
                  <th>Floor</th>
                  <th>Total Beds</th>
                  <th>Occupied</th>
                  <th>Available</th>
                  <th>Rent / Bed</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRooms.map((room) => {
                  const available = Math.max(
                    0,
                    Number(room.totalBeds || 0) -
                      Number(room.occupiedBeds || 0)
                  );

                  return (
                    <tr key={room._id}>
                      <td><strong>{room.roomNumber}</strong></td>
                      <td>{room.roomType}</td>
                      <td>{room.floor}</td>
                      <td>{room.totalBeds}</td>
                      <td>{room.occupiedBeds || 0}</td>
                      <td>
                        <span className="rooms-available-badge">
                          {available}
                        </span>
                      </td>
                      <td>₹{room.rentPerBed}</td>
                      <td>
                        <div className="rooms-actions">
                          <button
                            className="rooms-edit-btn"
                            title="Edit"
                            onClick={() => openEditForm(room)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="rooms-delete-btn"
                            title="Delete"
                            onClick={() => handleDelete(room._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="rooms-modal-overlay">
          <div className="rooms-modal">
            <div className="rooms-modal-header">
              <h3>{editingId ? "Edit Room" : "Add New Room"}</h3>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="rooms-form-grid">
                <div className="rooms-form-group">
                  <label>Room Number *</label>
                  <input
                    name="roomNumber"
                    value={form.roomNumber}
                    onChange={handleChange}
                    placeholder="e.g. 101"
                    required
                  />
                </div>

                <div className="rooms-form-group">
                  <label>Room Type *</label>
                  <select
                    name="roomType"
                    value={form.roomType}
                    onChange={handleChange}
                    required
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Triple">Triple</option>
                    <option value="Sharing">Sharing</option>
                  </select>
                </div>

                <div className="rooms-form-group">
                  <label>Floor *</label>
                  <input
                    name="floor"
                    value={form.floor}
                    onChange={handleChange}
                    placeholder="e.g. Ground Floor"
                    required
                  />
                </div>

                <div className="rooms-form-group">
                  <label>Total Beds *</label>
                  <input
                    type="number"
                    name="totalBeds"
                    min="1"
                    value={form.totalBeds}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="rooms-form-group rooms-full-width">
                  <label>Monthly Rent Per Bed (₹) *</label>
                  <input
                    type="number"
                    name="rentPerBed"
                    min="0"
                    value={form.rentPerBed}
                    onChange={handleChange}
                    placeholder="Enter rent"
                    required
                  />
                </div>
              </div>

              <div className="rooms-form-actions">
                <button
                  type="button"
                  className="rooms-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rooms-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Room"
                    : "Save Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerRooms;