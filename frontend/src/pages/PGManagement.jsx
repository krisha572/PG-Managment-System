import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Building2,
  RefreshCw,
  Eye,
  X,
} from "lucide-react";

import API from "../api";
import "./PGManagement.css";

function PGManagement() {
  const navigate = useNavigate();

  const [pgs, setPgs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPG, setSelectedPG] = useState(null);

  const fetchPGs = async (searchValue = search) => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/super-admin/owners?search=" +
          encodeURIComponent(searchValue)
      );

      const owners = response.data.owners || response.data;

      const uniquePGs = [];
      const seen = new Set();

      owners.forEach((owner) => {
        const pgName = owner.pgName || "StayEase PG";
        const key = pgName.toLowerCase() + "-" + (owner.address || "").toLowerCase();

        if (!seen.has(key)) {
          seen.add(key);
          uniquePGs.push({
            ...owner,
            pgName,
            ownerName: owner.name,
          });
        }
      });

      setPgs(uniquePGs);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "PG details load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPGs("");
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    fetchPGs(value);
  };

  const handleRefresh = () => {
    fetchPGs(search);
  };

  const handleBack = () => {
    navigate("/super-admin-dashboard", { replace: true });
  };

  return (
    <div className="pg-management-page">

      <div className="pg-management-header">
        <div>
          <h1>PG Management</h1>
          <p>Manage and view all registered PG details</p>
        </div>

        <button
          className="pg-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="pg-management-stats">
        <div className="pg-stat-card">
          <div className="pg-stat-icon">
            <Building2 size={25} />
          </div>
          <div>
            <h3>{pgs.length}</h3>
            <p>Total PGs</p>
          </div>
        </div>

        <div className="pg-stat-card">
          <div className="pg-stat-icon">
            <Building2 size={25} />
          </div>
          <div>
            <h3>
              {pgs.filter((pg) => pg.isActive).length}
            </h3>
            <p>Active PGs</p>
          </div>
        </div>

        <div className="pg-stat-card">
          <div className="pg-stat-icon">
            <Building2 size={25} />
          </div>
          <div>
            <h3>
              {pgs.filter((pg) => !pg.isActive).length}
            </h3>
            <p>Inactive PGs</p>
          </div>
        </div>
      </div>

      <div className="pg-management-content">

        <div className="pg-management-toolbar">
          <div className="pg-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search PG name, owner, email..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <button
            className="pg-refresh-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="pg-error-message">{error}</div>
        )}

        {loading ? (
          <div className="pg-loading">Loading PG details...</div>
        ) : (
          <div className="pg-table-wrapper">
            <table className="pg-management-table">
              <thead>
                <tr>
                  <th>PG Name</th>
                  <th>Owner Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {pgs.length > 0 ? (
                  pgs.map((pg) => (
                    <tr key={pg._id}>
                      <td>{pg.pgName}</td>
                      <td>{pg.ownerName || "-"}</td>
                      <td>{pg.email}</td>
                      <td>{pg.phone || "-"}</td>
                      <td>{pg.address || "-"}</td>
                      <td>
                        <span
                          className={
                            pg.isActive
                              ? "pg-status active"
                              : "pg-status inactive"
                          }
                        >
                          {pg.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="pg-view-button"
                          onClick={() => setSelectedPG(pg)}
                          title="View Details"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="pg-empty">
                      No PG records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPG && (
        <div
          className="pg-modal-overlay"
          onClick={() => setSelectedPG(null)}
        >
          <div
            className="pg-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pg-modal-header">
              <h2>PG Details</h2>
              <button
                className="pg-modal-close"
                onClick={() => setSelectedPG(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-details-body">
              <p><strong>PG Name:</strong> {selectedPG.pgName}</p>
              <p><strong>Owner Name:</strong> {selectedPG.ownerName || "-"}</p>
              <p><strong>Email:</strong> {selectedPG.email}</p>
              <p><strong>Phone:</strong> {selectedPG.phone || "-"}</p>
              <p><strong>Address:</strong> {selectedPG.address || "-"}</p>
              <p>
                <strong>Status:</strong>{" "}
                {selectedPG.isActive ? "Active" : "Inactive"}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default PGManagement;