import React, { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Eye,
} from "lucide-react";
import API from "../api/axios";
import "./OwnerComplaints.css";

const OwnerComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH COMPLAINTS
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/complaints");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.complaints || [];

      setComplaints(data);
    } catch (err) {
      console.error("FETCH COMPLAINTS ERROR:", err);
      setError(
        err.response?.data?.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // SEARCH AND FILTER
  useEffect(() => {
    let result = [...complaints];

    if (search.trim()) {
      const searchText = search.toLowerCase();

      result = result.filter((complaint) => {
        const studentName =
          complaint.user?.name || complaint.studentName || "";

        return (
          complaint.title?.toLowerCase().includes(searchText) ||
          complaint.description?.toLowerCase().includes(searchText) ||
          studentName.toLowerCase().includes(searchText)
        );
      });
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (complaint) => complaint.status === statusFilter
      );
    }

    setFilteredComplaints(result);
  }, [complaints, search, statusFilter]);

  // UPDATE COMPLAINT STATUS
  const handleStatusUpdate = async () => {
    if (!selectedComplaint || !newStatus) return;

    try {
      setUpdating(true);
      setError("");
      setMessage("");

      await API.put(`/complaints/${selectedComplaint._id}`, {
        status: newStatus,
      });

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === selectedComplaint._id
            ? { ...complaint, status: newStatus }
            : complaint
        )
      );

      setMessage("Complaint status updated successfully!");
      setSelectedComplaint(null);
      setNewStatus("");
    } catch (err) {
      console.error("UPDATE COMPLAINT ERROR:", err);
      setError(
        err.response?.data?.message || "Unable to update complaint status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Resolved":
        return "resolved";
      case "In Progress":
        return "in-progress";
      default:
        return "pending";
    }
  };

  const pendingCount = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const progressCount = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const openStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    setNewStatus(complaint.status || "Pending");
  };

  return (
    <div className="owner-complaints">

      {/* HEADER */}
      <div className="complaints-header">
        <div>
          <h2>Complaints Management</h2>
          <p>View and manage student complaints.</p>
        </div>

        <button
          className="complaints-refresh-btn"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERT MESSAGES */}
      {message && (
        <div className="complaints-success">
          {message}
        </div>
      )}

      {error && (
        <div className="complaints-error">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="complaints-summary">

        <div className="complaints-summary-card">
          <div className="complaints-summary-icon purple">
            <MessageSquare />
          </div>
          <div>
            <span>Total Complaints</span>
            <h3>{complaints.length}</h3>
          </div>
        </div>

        <div className="complaints-summary-card">
          <div className="complaints-summary-icon orange">
            <Clock />
          </div>
          <div>
            <span>Pending</span>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="complaints-summary-card">
          <div className="complaints-summary-icon blue">
            <AlertCircle />
          </div>
          <div>
            <span>In Progress</span>
            <h3>{progressCount}</h3>
          </div>
        </div>

        <div className="complaints-summary-card">
          <div className="complaints-summary-icon green">
            <CheckCircle />
          </div>
          <div>
            <span>Resolved</span>
            <h3>{resolvedCount}</h3>
          </div>
        </div>

      </div>

      {/* COMPLAINTS LIST */}
      <div className="complaints-list-card">

        <div className="complaints-list-header">
          <h3>All Complaints</h3>

          <div className="complaints-filters">

            <div className="complaints-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search complaints..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

          </div>
        </div>

        {loading ? (
          <div className="complaints-empty">
            <p>Loading complaints...</p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="complaints-empty">
            <MessageSquare size={35} />
            <h3>No Complaints Found</h3>
            <p>Student complaints will appear here.</p>
          </div>
        ) : (
          <div className="complaints-table-wrapper">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Complaint</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>
                      <strong>
                        {complaint.user?.name ||
                          complaint.studentName ||
                          "Student"}
                      </strong>
                    </td>

                    <td>{complaint.title || "Untitled"}</td>

                    <td className="complaint-description">
                      {complaint.description || "-"}
                    </td>

                    <td>
                      {complaint.createdAt
                        ? new Date(
                            complaint.createdAt
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`complaints-status ${getStatusClass(
                          complaint.status
                        )}`}
                      >
                        {complaint.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="complaints-action-btn"
                        onClick={() => openStatusModal(complaint)}
                      >
                        <Eye size={15} />
                        View / Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* STATUS UPDATE MODAL */}
      {selectedComplaint && (
        <div className="complaints-modal-overlay">
          <div className="complaints-modal">

            <div className="complaints-modal-header">
              <h3>Complaint Details</h3>

              <button
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="complaints-details">
              <p>
                <strong>Student:</strong>{" "}
                {selectedComplaint.user?.name ||
                  selectedComplaint.studentName ||
                  "Student"}
              </p>

              <p>
                <strong>Title:</strong>{" "}
                {selectedComplaint.title || "-"}
              </p>

              <p>
                <strong>Description:</strong>
              </p>

              <div className="complaints-description-box">
                {selectedComplaint.description || "No description provided."}
              </div>

              <p>
                <strong>Current Status:</strong>{" "}
                {selectedComplaint.status || "Pending"}
              </p>
            </div>

            <label className="complaints-modal-label">
              Update Complaint Status
            </label>

            <select
              className="complaints-status-select"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <div className="complaints-modal-actions">
              <button
                className="complaints-cancel-btn"
                onClick={() => setSelectedComplaint(null)}
                disabled={updating}
              >
                Cancel
              </button>

              <button
                className="complaints-update-btn"
                onClick={handleStatusUpdate}
                disabled={
                  updating ||
                  newStatus === selectedComplaint.status
                }
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerComplaints;