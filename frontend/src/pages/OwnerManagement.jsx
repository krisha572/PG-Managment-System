import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Users,
  Eye,
  Trash2,
  Power,
  RefreshCw,
} from "lucide-react";

import API from "../api";
import "./OwnerManagement.css";

function OwnerManagement() {
  const navigate = useNavigate();

  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOwner, setSelectedOwner] = useState(null);

  const fetchOwners = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/super-admin/owners", {
        params: { search: searchValue },
      });

      setOwners(response.data.owners || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load owners. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    fetchOwners(value);
  };

  const handleStatus = async (owner) => {
    try {
      const response = await API.patch(
        `/super-admin/owners/${owner._id}/status`,
        { isActive: !owner.isActive }
      );

      setOwners((previous) =>
        previous.map((item) =>
          item._id === owner._id ? response.data.owner : item
        )
      );

      if (selectedOwner?._id === owner._id) {
        setSelectedOwner(response.data.owner);
      }

      alert(response.data.message);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update owner status."
      );
    }
  };

  const handleDelete = async (owner) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete '${owner.name}'s account?`
    );

    if (!confirmed) return;

    try {
      const response = await API.delete(
        `/super-admin/owners/${owner._id}`
      );

      setOwners((previous) =>
        previous.filter((item) => item._id !== owner._id)
      );

      if (selectedOwner?._id === owner._id) {
        setSelectedOwner(null);
      }

      alert(response.data.message);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete owner."
      );
    }
  };

  return (
    <div className="owner-management-page">

      <header className="owner-management-header">
        <button
          className="owner-back-btn"
          onClick={() => navigate("/super-admin-dashboard")}
        >
          <ArrowLeft size={19} />
          Dashboard
        </button>

        <div>
          <h1>Owner Management</h1>
          <p>Manage all registered PG owners.</p>
        </div>

        <button
          className="owner-refresh-btn"
          onClick={() => fetchOwners(search)}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <section className="owner-management-summary">
        <div className="owner-summary-icon">
          <Users size={27} />
        </div>

        <div>
          <h2>{owners.length}</h2>
          <p>Registered Owners</p>
        </div>
      </section>

      <section className="owner-management-table-section">
        <div className="owner-table-heading">
          <div>
            <h2>All Owners</h2>
            <p>Owner account information</p>
          </div>

          <div className="owner-search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search owners..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="owner-error">{error}</div>
        )}

        {loading ? (
          <div className="owner-message">Loading owners...</div>
        ) : owners.length === 0 ? (
          <div className="owner-message">No owners found.</div>
        ) : (
          <div className="owner-table-wrapper">
            <table className="owner-management-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>PG Name</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {owners.map((owner) => (
                  <tr key={owner._id}>
                    <td>{owner.name}</td>
                    <td>{owner.email}</td>
                    <td>{owner.pgName || "—"}</td>
                    <td>{owner.phone || "—"}</td>
                    <td>
                      <span
                        className={
                          owner.isActive
                            ? "owner-status active"
                            : "owner-status inactive"
                        }
                      >
                        {owner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="owner-action-buttons">
                        <button
                          className="owner-view-btn"
                          title="View details"
                          onClick={() => setSelectedOwner(owner)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="owner-status-btn"
                          title="Change status"
                          onClick={() => handleStatus(owner)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          className="owner-delete-btn"
                          title="Delete owner"
                          onClick={() => handleDelete(owner)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOwner && (
        <div className="owner-modal-overlay">
          <div className="owner-details-modal">
            <button
              className="owner-modal-close"
              onClick={() => setSelectedOwner(null)}
            >
              ×
            </button>

            <h2>Owner Details</h2>

            <div className="owner-detail-row">
              <strong>Name</strong>
              <span>{selectedOwner.name}</span>
            </div>

            <div className="owner-detail-row">
              <strong>Email</strong>
              <span>{selectedOwner.email}</span>
            </div>

            <div className="owner-detail-row">
              <strong>PG Name</strong>
              <span>{selectedOwner.pgName || "—"}</span>
            </div>

            <div className="owner-detail-row">
              <strong>Phone</strong>
              <span>{selectedOwner.phone || "—"}</span>
            </div>

            <div className="owner-detail-row">
              <strong>Address</strong>
              <span>{selectedOwner.address || "—"}</span>
            </div>

            <div className="owner-detail-row">
              <strong>Status</strong>
              <span>
                {selectedOwner.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <button
              className="owner-modal-close-btn"
              onClick={() => setSelectedOwner(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerManagement;