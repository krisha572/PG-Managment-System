import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Download,
  Users,
  Building2,
  CheckCircle,
  XCircle,
} from "lucide-react";

import API from "../api";
import "./Reports.css";

function Reports() {
  const navigate = useNavigate();

  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/super-admin/owners?search=" +
          encodeURIComponent(searchValue)
      );

      const data = response.data.owners || response.data;
      setOwners(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Reports load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports("");
  }, []);

  const activeOwners = owners.filter(
    (owner) => owner.isActive
  );

  const inactiveOwners = owners.filter(
    (owner) => !owner.isActive
  );

  const uniquePGs = new Set(
    owners.map((owner) =>
      (owner.pgName || "StayEase PG").toLowerCase() +
      "-" +
      (owner.address || "").toLowerCase()
    )
  );

  const handleBack = () => {
    navigate("/super-admin-dashboard", {
      replace: true,
    });
  };

  const handleDownload = () => {
    const headers = [
      "PG Name",
      "Owner Name",
      "Email",
      "Phone",
      "Address",
      "Status",
    ];

    const rows = owners.map((owner) => [
      owner.pgName || "StayEase PG",
      owner.name || "",
      owner.email || "",
      owner.phone || "",
      owner.address || "",
      owner.isActive ? "Active" : "Inactive",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              '"' +
              String(value).replace(/"/g, '""') +
              '"'
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "StayEase-PG-Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleSearch = (value) => {
    setSearch(value);
    fetchReports(value);
  };

  return (
    <div className="reports-page">

      <div className="reports-header">
        <div>
          <h1>Reports Management</h1>
          <p>View and download StayEase PG reports</p>
        </div>

        <button
          className="reports-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="reports-stats">

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <Users size={25} />
          </div>
          <div>
            <h3>{owners.length}</h3>
            <p>Total Owners</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <Building2 size={25} />
          </div>
          <div>
            <h3>{uniquePGs.size}</h3>
            <p>Total PGs</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <CheckCircle size={25} />
          </div>
          <div>
            <h3>{activeOwners.length}</h3>
            <p>Active Owners</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <XCircle size={25} />
          </div>
          <div>
            <h3>{inactiveOwners.length}</h3>
            <p>Inactive Owners</p>
          </div>
        </div>

      </div>

      <div className="reports-content">

        <div className="reports-section-header">
          <div>
            <h2>Owner & PG Report</h2>
            <p>Registered owner and PG information</p>
          </div>

          <button
            className="reports-download-button"
            onClick={handleDownload}
            disabled={loading || owners.length === 0}
          >
            <Download size={17} />
            Download CSV
          </button>
        </div>

        <div className="reports-toolbar">

          <div className="reports-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search owner, PG name or email..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <button
            className="reports-refresh-button"
            onClick={() => fetchReports(search)}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {error && (
          <div className="reports-error">{error}</div>
        )}

        {loading ? (
          <div className="reports-loading">
            Loading reports...
          </div>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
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
                {owners.length > 0 ? (
                  owners.map((owner) => (
                    <tr key={owner._id}>
                      <td>{owner.pgName || "StayEase PG"}</td>
                      <td>{owner.name || "-"}</td>
                      <td>{owner.email || "-"}</td>
                      <td>{owner.phone || "-"}</td>
                      <td>{owner.address || "-"}</td>
                      <td>
                        <span
                          className={
                            owner.isActive
                              ? "reports-status active"
                              : "reports-status inactive"
                          }
                        >
                          {owner.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="reports-empty">
                      No report records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default Reports;