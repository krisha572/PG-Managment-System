import { useEffect, useState, useCallback } from "react";
import API from "../api";
import "./OwnerRooms.css";

function OwnerRooms({ selectedPG: dashboardPG = "", onPGChange }) {
  const [pgs, setPgs] = useState([]);
  const [selectedPG, setSelectedPG] = useState(dashboardPG);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    roomNumber: "",
    roomType: "Single",
    floor: "",
    totalBeds: 1,
    rentPerBed: "",
  };

  const [form, setForm] = useState(initialForm);

  // LOAD OWNER PGs
  const loadPGs = useCallback(async () => {
    try {
      const res = await API.get("/pgs/my-pgs");

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.pgs || [];

      setPgs(data);

      const validDashboardPG = data.some(
        (pg) => pg._id === dashboardPG
      );

      const nextPG = validDashboardPG
        ? dashboardPG
        : data.length > 0
        ? data[0]._id
        : "";

      setSelectedPG(nextPG);

      if (nextPG !== dashboardPG && onPGChange) {
        onPGChange(nextPG);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load PGs."
      );
    }
  }, [dashboardPG, onPGChange]);

  useEffect(() => {
    loadPGs();
  }, [loadPGs]);

  // SYNC DASHBOARD PG SELECTION
  useEffect(() => {
    if (
      dashboardPG &&
      pgs.some((pg) => pg._id === dashboardPG)
    ) {
      setSelectedPG(dashboardPG);
    }
  }, [dashboardPG, pgs]);

  // LOAD SELECTED PG ROOMS
  const loadRooms = useCallback(async (pgId) => {
    if (!pgId) {
      setRooms([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await API.get(
        `/rooms?pgId=${encodeURIComponent(pgId)}`
      );

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.rooms || [];

      setRooms(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load rooms."
      );

      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms(selectedPG);
  }, [selectedPG, loadRooms]);

  // CHANGE SELECTED PG
  const handlePGChange = (pgId) => {
    setSelectedPG(pgId);

    if (onPGChange) {
      onPGChange(pgId);
    }

    setError("");
    setSuccess("");
    setShowForm(false);
  };

  // FORM CHANGE
  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // ADD ROOM
  const openAddForm = () => {
    if (!selectedPG) {
      setError("Please select a PG first.");
      return;
    }

    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // EDIT ROOM
  const openEditForm = (room) => {
    setEditingId(room._id);

    setForm({
      roomNumber: room.roomNumber || "",
      roomType: room.roomType || "Single",
      floor: room.floor || "",
      totalBeds: room.totalBeds || 1,
      rentPerBed: room.rentPerBed ?? "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // SAVE ROOM
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPG) {
      setError("Please select a PG.");
      return;
    }

    const totalBedsValue = Number(form.totalBeds);
    const rentValue = Number(form.rentPerBed);

    if (
      !Number.isInteger(totalBedsValue) ||
      totalBedsValue < 1 ||
      !Number.isFinite(rentValue) ||
      rentValue < 0
    ) {
      setError("Please enter valid bed and rent details.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        roomNumber: form.roomNumber.trim(),
        roomType: form.roomType,
        floor: form.floor.trim(),
        totalBeds: totalBedsValue,
        rentPerBed: rentValue,
        pgId: selectedPG,
      };

      if (editingId) {
        await API.put(`/rooms/${editingId}`, payload);
        setSuccess("Room updated successfully.");
      } else {
        await API.post("/rooms", payload);
        setSuccess("Room added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await loadRooms(selectedPG);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save room."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE ROOM
  const deleteRoom = async (roomId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(
        `/rooms/${roomId}?pgId=${encodeURIComponent(selectedPG)}`
      );

      setSuccess("Room deleted successfully.");

      await loadRooms(selectedPG);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete room."
      );
    }
  };

  // STATISTICS
  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(
    0,
    totalBeds - occupiedBeds
  );

  const selectedPGDetails = pgs.find(
    (pg) => pg._id === selectedPG
  );

  return (
    <div className="owner-rooms">
      <div className="rooms-header">
        <div>
          <h2>Rooms & Beds</h2>
          <p>
            Manage rooms and bed availability for each PG.
          </p>
        </div>

        <button
          className="room-add-btn"
          onClick={openAddForm}
          disabled={!selectedPG}
        >
          + Add Room
        </button>
      </div>

      {error && (
        <div className="room-alert error">{error}</div>
      )}

      {success && (
        <div className="room-alert success">{success}</div>
      )}

      <div className="room-pg-selector">
        <label>Select PG</label>

        <select
          value={selectedPG}
          onChange={(e) => handlePGChange(e.target.value)}
        >
          <option value="">Select your PG</option>

          {pgs.map((pg) => (
            <option key={pg._id} value={pg._id}>
              {pg.pgName}
            </option>
          ))}
        </select>
      </div>

      {pgs.length === 0 ? (
        <div className="rooms-empty">
          <h3>No PG Found</h3>
          <p>Please add your PG first in PG Management.</p>
        </div>
      ) : (
        <>
          {selectedPGDetails && (
            <div className="rooms-table-card">
              <h3>{selectedPGDetails.pgName}</h3>
              <p>
                {selectedPGDetails.address},{" "}
                {selectedPGDetails.city},{" "}
                {selectedPGDetails.state}
              </p>
            </div>
          )}

          <div className="room-stats">
            <div className="room-stat-card">
              <span>Total Rooms</span>
              <strong>{rooms.length}</strong>
            </div>

            <div className="room-stat-card">
              <span>Total Beds</span>
              <strong>{totalBeds}</strong>
            </div>

            <div className="room-stat-card">
              <span>Occupied Beds</span>
              <strong>{occupiedBeds}</strong>
            </div>

            <div className="room-stat-card">
              <span>Available Beds</span>
              <strong>{availableBeds}</strong>
            </div>
          </div>

          <div className="rooms-table-card">
            <div className="rooms-table-heading">
              <h3>Room List</h3>

              <button
                onClick={() => loadRooms(selectedPG)}
                disabled={loading}
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rooms-loading">
                Loading rooms...
              </div>
            ) : rooms.length === 0 ? (
              <div className="rooms-empty">
                <h3>No Rooms Added Yet</h3>
                <p>Add your first room to this PG.</p>
              </div>
            ) : (
              <div className="rooms-table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Room No.</th>
                      <th>Type</th>
                      <th>Floor</th>
                      <th>Total Beds</th>
                      <th>Occupied</th>
                      <th>Available</th>
                      <th>Rent / Bed</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rooms.map((room) => (
                      <tr key={room._id}>
                        <td>{room.roomNumber}</td>
                        <td>{room.roomType}</td>
                        <td>{room.floor}</td>
                        <td>{room.totalBeds}</td>
                        <td>{room.occupiedBeds || 0}</td>
                        <td>
                          {Math.max(
                            0,
                            Number(room.totalBeds || 0) -
                              Number(room.occupiedBeds || 0)
                          )}
                        </td>
                        <td>
                          ₹
                          {Number(
                            room.rentPerBed || 0
                          ).toLocaleString("en-IN")}
                        </td>

                        <td>
                          <div className="room-actions">
                            <button
                              className="edit-room-btn"
                              onClick={() => openEditForm(room)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-room-btn"
                              onClick={() => deleteRoom(room._id)}
                            >
                              Delete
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
        </>
      )}

      {showForm && (
        <div className="room-modal-overlay">
          <div className="room-modal">
            <div className="room-modal-header">
              <h3>
                {editingId ? "Edit Room" : "Add New Room"}
              </h3>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="room-form-grid">
                <div className="room-form-group">
                  <label>Room Number *</label>
                  <input
                    name="roomNumber"
                    value={form.roomNumber}
                    onChange={handleChange}
                    placeholder="e.g. 101"
                    required
                  />
                </div>

                <div className="room-form-group">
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

                <div className="room-form-group">
                  <label>Floor *</label>
                  <input
                    name="floor"
                    value={form.floor}
                    onChange={handleChange}
                    placeholder="e.g. Ground Floor"
                    required
                  />
                </div>

                <div className="room-form-group">
                  <label>Total Beds *</label>
                  <input
                    type="number"
                    name="totalBeds"
                    value={form.totalBeds}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />
                </div>

                <div className="room-form-group full-width">
                  <label>Rent Per Bed (₹) *</label>
                  <input
                    type="number"
                    name="rentPerBed"
                    value={form.rentPerBed}
                    onChange={handleChange}
                    min="0"
                    required
                    placeholder="Monthly rent"
                  />
                </div>
              </div>

              <div className="room-modal-actions">
                <button
                  type="button"
                  className="room-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="room-save-btn"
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