import { useEffect, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Building2,
  RefreshCw,
  CheckCircle,
  MapPin,
  Phone,
} from "lucide-react";

import API from "../api";
import "./OwnerPGManagement.css";

const initialForm = {
  pgName: "",
  description: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  contactNumber: "",
  genderPreference: "Boys",
  facilities: "",
  photos: "",
};

function OwnerPGManagement() {
  const [pgs, setPgs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPGs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/pgs/my-pgs");
      setPgs(response.data.pgs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "PG details load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPGs();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleEdit = (pg) => {
    setForm({
      pgName: pg.pgName || "",
      description: pg.description || "",
      address: pg.address || "",
      city: pg.city || "",
      state: pg.state || "",
      pincode: pg.pincode || "",
      contactNumber: pg.contactNumber || "",
      genderPreference: pg.genderPreference || "Boys",
      facilities: (pg.facilities || []).join(", "),
      photos: (pg.photos || []).join(", "),
    });

    setEditingId(pg._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        facilities: form.facilities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        photos: form.photos
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await API.put(`/pgs/${editingId}`, payload);
        setMessage("PG updated successfully!");
      } else {
        await API.post("/pgs", payload);
        setMessage("PG created and published successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchPGs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "PG save nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Kya aap sach mein ye PG delete karna chahte hain?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/pgs/${id}`);

      setMessage("PG deleted successfully!");
      await fetchPGs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "PG delete nahi ho paya."
      );
    }
  };

  return (
    <div className="owner-pg-page">

      {/* PAGE HEADER */}

      <div className="owner-pg-heading">
        <div>
          <h1>PG Management</h1>
          <p>Manage all your PG properties in one place.</p>
        </div>

        <button
          className="owner-pg-add-btn"
          onClick={openAddForm}
        >
          <Plus size={19} />
          Add New PG
        </button>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="owner-pg-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="owner-pg-alert success">
          {message}
        </div>
      )}

      {/* ADD / EDIT FORM */}

      {showForm && (
        <div className="owner-pg-form-card">

          <div className="owner-pg-form-heading">
            <div>
              <h2>
                {editingId ? "Edit PG Details" : "Add New PG"}
              </h2>
              <p>Enter your property details below.</p>
            </div>

            <button
              type="button"
              className="owner-pg-close"
              onClick={() => setShowForm(false)}
            >
              <X size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="owner-pg-form-grid">

              <label>
                PG Name *
                <input
                  name="pgName"
                  value={form.pgName}
                  onChange={handleChange}
                  placeholder="Enter PG name"
                  required
                />
              </label>

              <label>
                Contact Number *
                <input
                  type="tel"
                  name="contactNumber"
                  value={form.contactNumber}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  required
                />
              </label>

              <label className="owner-pg-full">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write about your PG"
                  rows="3"
                />
              </label>

              <label className="owner-pg-full">
                Full Address *
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  required
                  rows="3"
                />
              </label>

              <label>
                City *
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                />
              </label>

              <label>
                State *
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                />
              </label>

              <label>
                Pincode *
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="Pincode"
                  required
                />
              </label>

              <label>
                Gender Preference *
                <select
                  name="genderPreference"
                  value={form.genderPreference}
                  onChange={handleChange}
                  required
                >
                  <option value="Boys">Boys</option>
                  <option value="Girls">Girls</option>
                  <option value="Co-living">Co-living</option>
                </select>
              </label>

              <label className="owner-pg-full">
                Facilities
                <input
                  name="facilities"
                  value={form.facilities}
                  onChange={handleChange}
                  placeholder="WiFi, AC, Food, Parking (comma separated)"
                />
              </label>

              <label className="owner-pg-full">
                Photo URLs
                <textarea
                  name="photos"
                  value={form.photos}
                  onChange={handleChange}
                  placeholder="Paste image URLs separated by commas"
                  rows="2"
                />
              </label>

            </div>

            <div className="owner-pg-form-actions">
              <button
                type="button"
                className="owner-pg-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="owner-pg-submit-btn"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update PG"
                  : "Create & Publish PG"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* PG LIST */}

      <div className="owner-pg-list-heading">
        <div>
          <h2>My PG Properties</h2>
          <p>{pgs.length} properties registered</p>
        </div>

        <button
          className="owner-pg-refresh"
          onClick={fetchPGs}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading && pgs.length === 0 ? (
        <div className="owner-pg-empty">
          <p>Loading PG details...</p>
        </div>
      ) : pgs.length === 0 ? (
        <div className="owner-pg-empty">
          <Building2 size={48} />

          <h2>No PG Added Yet</h2>

          <p>
            Add your first PG property to start managing it.
          </p>

          <button
            className="owner-pg-add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Your First PG
          </button>
        </div>
      ) : (
        <div className="owner-pg-grid">

          {pgs.map((pg) => (
            <div className="owner-pg-card" key={pg._id}>

              {pg.photos?.[0] ? (
                <img
                  src={pg.photos[0]}
                  alt={pg.pgName}
                  className="owner-pg-image"
                />
              ) : (
                <div className="owner-pg-image-placeholder">
                  <Building2 size={45} />
                </div>
              )}

              <div className="owner-pg-card-body">

                <div className="owner-pg-card-title">
                  <h3>{pg.pgName}</h3>

                  <span className="owner-pg-published">
                    <CheckCircle size={14} />
                    Published
                  </span>
                </div>

                <p className="owner-pg-description">
                  {pg.description || "No description added."}
                </p>

                <div className="owner-pg-detail">
                  <MapPin size={16} />
                  <span>
                    {pg.address}, {pg.city}, {pg.state} - {pg.pincode}
                  </span>
                </div>

                <div className="owner-pg-detail">
                  <Phone size={16} />
                  <span>{pg.contactNumber}</span>
                </div>

                <p className="owner-pg-gender">
                  For: {pg.genderPreference}
                </p>

                <div className="owner-pg-facilities">
                  {(pg.facilities || []).map((facility, index) => (
                    <span key={index}>{facility}</span>
                  ))}
                </div>

                <div className="owner-pg-card-actions">

                  <button
                    className="owner-pg-edit-btn"
                    onClick={() => handleEdit(pg)}
                  >
                    <Edit size={16} />
                    Edit
                  </button>

                  <button
                    className="owner-pg-delete-btn"
                    onClick={() => handleDelete(pg._id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default OwnerPGManagement;