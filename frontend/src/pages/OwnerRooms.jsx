import { useState, useEffect } from "react";
import {
  BedDouble,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  IndianRupee,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import API from "../api";
import "./OwnerRooms.css";

function OwnerRooms() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    roomNo: "",
    type: "Single",
    floor: "Ground",
    capacity: 1,
    occupied: 0,
    rent: "",
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH ROOMS FROM DATABASE
  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await API.get("/rooms");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.rooms || [];

      setRooms(data);
    } catch (error) {
      console.error("Fetch rooms error:", error);
      alert(error.response?.data?.message || "Rooms load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // DATABASE DATA TO UI FORMAT
  const formatRoom = (room) => ({
    id: room._id,
    roomNo: room.roomNumber,
    type: room.roomType,
    floor: room.floor,
    capacity: room.totalBeds,
    occupied: room.occupiedBeds,
    rent: room.rentPerBed,
  });

  const totalRooms = rooms.length;

  const occupiedRooms = rooms.filter(
    (room) => room.occupiedBeds >= room.totalBeds
  ).length;

  const availableRooms = rooms.filter(
    (room) => room.occupiedBeds < room.totalBeds
  ).length;

  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const filteredRooms = rooms
    .map(formatRoom)
    .filter((room) =>
      String(room.roomNo).toLowerCase().includes(search.toLowerCase())
    );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const openAddForm = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // ADD / UPDATE ROOM IN DATABASE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const capacity = Number(form.capacity);
    const occupied = Number(form.occupied);
    const rent = Number(form.rent);

    if (
      !form.roomNo.trim() ||
      !form.floor.trim() ||
      capacity < 1 ||
      rent < 1 ||
      occupied < 0 ||
      occupied > capacity
    ) {
      alert("Please enter valid room details.");
      return;
    }

    const roomData = {
      roomNumber: form.roomNo.trim(),
      roomType: form.type,
      floor: form.floor.trim(),
      totalBeds: capacity,
      occupiedBeds: occupied,
      rentPerBed: rent,
    };

    try {
      if (editId) {
        await API.put(`/rooms/${editId}`, roomData);
        alert("Room updated successfully!");
      } else {
        await API.post("/rooms", roomData);
        alert("Room added successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);

      await fetchRooms();
    } catch (error) {
      console.error("Save room error:", error);
      alert(
        error.response?.data?.message || "Room save nahi ho paya."
      );
    }
  };

  // EDIT ROOM
  const handleEdit = (room) => {
    setEditId(room._id);

    setForm({
      roomNo: room.roomNumber,
      type: room.roomType,
      floor: room.floor,
      capacity: room.totalBeds,
      occupied: room.occupiedBeds,
      rent: room.rentPerBed,
    });

    setShowForm(true);
  };

  // DELETE ROOM FROM DATABASE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this room?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/rooms/${id}`);

      alert("Room deleted successfully!");

      await fetchRooms();
    } catch (error) {
      console.error("Delete room error:", error);
      alert(
        error.response?.data?.message || "Room delete nahi ho paya."
      );
    }
  };

  return (
    <div className="owner-rooms-page">
      <div className="owner-rooms-heading">
        <div>
          <h1>Room Management</h1>
          <p>Manage your PG rooms and bed availability.</p>
        </div>

        <button className="owner-add-room-btn" onClick={openAddForm}>
          <Plus size={19} /> Add New Room
        </button>
      </div>

      <div className="owner-room-stats">
        <div className="owner-room-stat">
          <div className="owner-room-stat-icon purple">
            <BedDouble />
          </div>
          <div>
            <p>Total Rooms</p>
            <h2>{totalRooms}</h2>
          </div>
        </div>

        <div className="owner-room-stat">
          <div className="owner-room-stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <p>Fully Occupied</p>
            <h2>{occupiedRooms}</h2>
          </div>
        </div>

        <div className="owner-room-stat">
          <div className="owner-room-stat-icon blue">
            <AlertCircle />
          </div>
          <div>
            <p>Available Rooms</p>
            <h2>{availableRooms}</h2>
          </div>
        </div>

        <div className="owner-room-stat">
          <div className="owner-room-stat-icon orange">
            <Users />
          </div>
          <div>
            <p>Total Beds</p>
            <h2>{totalBeds}</h2>
          </div>
        </div>
      </div>

      <div className="owner-room-table-card">
        <div className="owner-room-table-heading">
          <div>
            <h2>All Rooms</h2>
            <p>View and manage your room details.</p>
          </div>

          <div className="owner-room-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search room number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="owner-room-table-wrapper">
          <table className="owner-room-table">
            <thead>
              <tr>
                <th>Room No.</th>
                <th>Room Type</th>
                <th>Floor</th>
                <th>Capacity</th>
                <th>Occupied</th>
                <th>Monthly Rent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="owner-no-rooms">
                    Loading rooms...
                  </td>
                </tr>
              ) : filteredRooms.length > 0 ? (
                filteredRooms.map((room) => (
                  <tr key={room.id}>
                    <td><strong>Room {room.roomNo}</strong></td>
                    <td>{room.type}</td>
                    <td>{room.floor}</td>
                    <td>{room.capacity} Beds</td>
                    <td>{room.occupied} / {room.capacity}</td>
                    <td>
                      <span className="owner-room-rent">
                        <IndianRupee size={14} />
                        {Number(room.rent).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`owner-room-status ${
                          room.occupied >= room.capacity
                            ? "fully-occupied"
                            : "room-available"
                        }`}
                      >
                        {room.occupied >= room.capacity
                          ? "Occupied"
                          : "Available"}
                      </span>
                    </td>
                    <td>
                      <div className="owner-room-actions">
                        <button
                          className="owner-edit-btn"
                          onClick={() =>
                            handleEdit(rooms.find((r) => r._id === room.id))
                          }
                          title="Edit Room"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="owner-delete-btn"
                          onClick={() => handleDelete(room.id)}
                          title="Delete Room"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="owner-no-rooms">
                    No rooms found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="owner-room-modal-overlay">
          <div className="owner-room-modal">
            <div className="owner-room-modal-header">
              <div>
                <h2>{editId ? "Edit Room" : "Add New Room"}</h2>
                <p>Enter your room details below.</p>
              </div>

              <button
                className="owner-modal-close"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="owner-room-form-group">
                <label>Room Number</label>
                <input
                  type="text"
                  name="roomNo"
                  placeholder="Example: 105"
                  value={form.roomNo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="owner-room-form-group">
                <label>Room Type</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="Single">Single Sharing</option>
                  <option value="Double">Double Sharing</option>
                  <option value="Triple">Triple Sharing</option>
                  <option value="Sharing">Sharing</option>
                </select>
              </div>

              <div className="owner-room-form-group">
                <label>Floor</label>
                <input
                  type="text"
                  name="floor"
                  placeholder="Example: Ground"
                  value={form.floor}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="owner-room-form-row">
                <div className="owner-room-form-group">
                  <label>Total Beds</label>
                  <input
                    type="number"
                    name="capacity"
                    min="1"
                    value={form.capacity}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="owner-room-form-group">
                  <label>Occupied Beds</label>
                  <input
                    type="number"
                    name="occupied"
                    min="0"
                    max={form.capacity}
                    value={form.occupied}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="owner-room-form-group">
                <label>Monthly Rent Per Bed (₹)</label>
                <input
                  type="number"
                  name="rent"
                  min="1"
                  placeholder="Enter monthly rent"
                  value={form.rent}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="owner-room-form-buttons">
                <button
                  type="button"
                  className="owner-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="owner-save-btn">
                  {editId ? "Update Room" : "Save Room"}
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