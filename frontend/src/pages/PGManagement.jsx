import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Search,
  Building2,
  RefreshCw,
} from "lucide-react";

import API from "../api";
import "./PGManagement.css";

function PGManagement() {
  const navigate = useNavigate();

  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ALL PG DETAILS
  const fetchPGs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/super-admin/owners");

      setOwners(response.data.owners || []);
    } catch (err) {
      console.error("PG MANAGEMENT ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load PG details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPGs();
  }, []);

  // SEARCH PG DETAILS
  const filteredOwners = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return owners;

    return owners.filter((owner) =>
      [
        owner.pgName,
        owner.name,
        owner.email,
        owner.phone,
        owner.address,
      ].some((field) =>
        String(field || "").toLowerCase().includes(value)
      )
    );
  }, [owners, search]);

  // BACK TO SUPER ADMIN DASHBOARD
  const handleBack = () => {
    navigate("/super-admin-dashboard", { replace: true });
  };

  return (
    <div className="pg-management-page">

      {/* HEADER */}

      <div className="pg-management-header">

        <div>
          <h2>PG Management</h2>
          <p>Manage and view all registered PG details.</p>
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

      <div className="pg-management-stats">

        <div className="pg-stat-card">
          <Building2 size={25} />
          <div>
            <h3>{owners.length}</h3>
            <p>Total PG Records</p>
          </div>
        </div>

        <div className="pg-stat-card">
          <Building2 size={25} />
          <div>
            <h3>
              {owners.filter((owner) => owner.isActive).length}
            </h3>
            <p>Active PG Owners</p>
          </div>
        </div>

        <div className="pg-stat-card">
          <Building2 size={25} />
          <div>
            <h3>
              {owners.filter((owner) => !owner.isActive).length}
            </h3>
            <p>Inactive PG Owners</p>
          </div>
        </div>

      </div>

      {/* PG TABLE */}

      <div className="pg-management-content">

        <div className="pg-management-toolbar">

          <h3>Registered PGs</h3>

          <div className="pg-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search PG, owner, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="pg-refresh-button"
            onClick={fetchPGs}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {loading ? (

          <p className="pg-message">
            Loading PG details...
          </p>

        ) : error ? (

          <div className="pg-error">
            <p>{error}</p>

            <button type="button" onClick={fetchPGs}>
              Retry
            </button>
          </div>

        ) : filteredOwners.length === 0 ? (

          <p className="pg-message">
            No PG records found.
          </p>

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
                </tr>
              </thead>

              <tbody>
                {filteredOwners.map((owner) => (

                  <tr key={owner._id}>

                    <td className="pg-name-cell">
                      {owner.pgName || "Not Provided"}
                    </td>

                    <td>{owner.name || "—"}</td>

                    <td>{owner.email || "—"}</td>

                    <td>{owner.phone || "—"}</td>

                    <td>{owner.address || "—"}</td>

                    <td>
                      <span
                        className={
                          owner.isActive
                            ? "pg-status active"
                            : "pg-status inactive"
                        }
                      >
                        {owner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default PGManagement;