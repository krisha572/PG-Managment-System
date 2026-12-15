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
  X,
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

  // FETCH OWNERS
  const fetchOwners = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/super-admin/owners?search=" +
          encodeURIComponent(searchValue)
      );

      setOwners(response.data.owners || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load owners."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  // SEARCH
  const handleSearch = (value) => {
    setSearch(value);
    fetchOwners(value);
  };

  // REFRESH
  const handleRefresh = () => {
    setSearch("");
    fetchOwners("");
  };

  // BACK TO DASHBOARD
  const handleBack = () => {
    navigate("/super-admin-dashboard", { replace: true });
  };

  // ACTIVATE / DEACTIVATE
  const handleStatus = async (owner) => {
    const action = owner.isActive ? "deactivate" : "activate";

    if (
      !window.confirm(
        "Are you sure you want to " + action + " this owner?"
      )
    ) {
      return;
    }

    try {
      const response = await API.patch(
        "/super-admin/owners/" + owner._id + "/status",
        {
          isActive: !owner.isActive,
        }
      );

      const updatedOwner = response.data.owner || {
        isActive: !owner.isActive,
      };

      setOwners((previous) =>
        previous.map((item) =>
          item._id === owner._id
            ? { ...item, ...updatedOwner }
            : item
        )
      );

      if (selectedOwner && selectedOwner._id === owner._id) {
        setSelectedOwner((previous) => ({
          ...previous,
          ...updatedOwner,
        }));
      }

      alert("Owner " + action + "d successfully.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update owner status."
      );
    }
  };

  // DELETE OWNER
  const handleDelete = async (owner) => {
    const confirmDelete = window.confirm(
      "Permanently delete " +
        owner.name +
        "? This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      await API.delete(
        "/super-admin/owners/" + owner._id
      );

      setOwners((previous) =>
        previous.filter((item) => item._id !== owner._id)
      );

      if (selectedOwner && selectedOwner._id === owner._id) {
        setSelectedOwner(null);
      }

      alert("Owner deleted successfully.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to delete owner."
      );
    }
  };

  return (
    <div className="owner-management-page">

      {/* HEADER */}
      <div className="owner-management-header">
        <div>
          <h2>Owner Management</h2>
          <p>Manage and monitor all registered PG owners.</p>
        </div>

        <button
          type="button"
          className="pg-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </div>

      {/* STATISTICS */}
      <div className="owner-management-stats">

        <div className="owner-stat-card">
          <div className="owner-stat-icon">
            <Users size={24} />
          </div>
          <div>
            <h3>{owners.length}</h3>
            <p>Total Owners</p>
          </div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-icon active-icon">
            <Power size={24} />
          </div>
          <div>
            <h3>
              {owners.filter((owner) => owner.isActive).length}
            </h3>
            <p>Active Owners</p>
          </div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-icon inactive-icon">
            <Users size={24} />
          </div>
          <div>
            <h3>
              {owners.filter((owner) => !owner.isActive).length}
            </h3>
            <p>Inactive Owners</p>
          </div>
        </div>

      </div>

      {/* MAIN CONTENT */}
      <div className="owner-management-content">

        <div className="owner-management-toolbar">

          <div className="owner-search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search owner by name, email or PG name..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="pg-refresh-button"
            onClick={handleRefresh}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {error && (
          <div className="owner-error">
            {error}
          </div>
        )}

        {/* OWNER TABLE */}
        <div className="owner-table-wrapper">
          <table className="owner-management-table">

            <thead>
              <tr>
                <th>Owner Name</th>
                <th>Email</th>
                <th>PG Name</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="owner-table-message">
                    Loading owners...
                  </td>
                </tr>
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan="6" className="owner-table-message">
                    No owners found.
                  </td>
                </tr>
              ) : (
                owners.map((owner) => (
                  <tr key={owner._id}>
                    <td>{owner.name || "N/A"}</td>
                    <td>{owner.email || "N/A"}</td>
                    <td>{owner.pgName || "N/A"}</td>
                    <td>{owner.phone || "N/A"}</td>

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
                          type="button"
                          className="owner-view-btn"
                          title="View Details"
                          onClick={() => setSelectedOwner(owner)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          className="owner-status-btn"
                          title={
                            owner.isActive
                              ? "Deactivate"
                              : "Activate"
                          }
                          onClick={() => handleStatus(owner)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          type="button"
                          className="owner-delete-btn"
                          title="Delete Owner"
                          onClick={() => handleDelete(owner)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

      </div>

      {/* OWNER DETAILS */}
      {selectedOwner && (
        <div
          className="owner-modal-overlay"
          onClick={() => setSelectedOwner(null)}
        >
          <div
            className="owner-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="owner-modal-header">
              <h3>Owner Details</h3>

              <button
                type="button"
                onClick={() => setSelectedOwner(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="owner-details-body">

              <div>
                <span>Owner Name</span>
                <strong>{selectedOwner.name || "N/A"}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{selectedOwner.email || "N/A"}</strong>
              </div>

              <div>
                <span>PG Name</span>
                <strong>{selectedOwner.pgName || "N/A"}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{selectedOwner.phone || "N/A"}</strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{selectedOwner.address || "N/A"}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>
                  {selectedOwner.isActive ? "Active" : "Inactive"}
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="owner-modal-close"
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