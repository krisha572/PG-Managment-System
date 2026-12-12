import { useState, useEffect } from "react";
import {
  Search,
  Trash2,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import API from "../api";
import "./OwnerComplaints.css";

function OwnerComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD ALL COMPLAINTS
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/complaints");

      setComplaints(res.data.complaints || []);
    } catch (err) {
      console.error("Complaint loading error:", err);
      setError(
        err.response?.data?.message || "Complaints load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // UPDATE STATUS
  const updateStatus = async (id, status) => {
    try {
      await API.put(`/complaints/${id}`, { status });

      setComplaints((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status } : item
        )
      );

      alert("Complaint status updated successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Status update nahi hua."
      );
    }
  };

  // DELETE COMPLAINT
  const deleteComplaint = async (id) => {
    const confirmDelete = window.confirm(
      "Kya aap ye complaint delete karna chahte ho?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/complaints/${id}`);

      setComplaints((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert("Complaint deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Complaint delete nahi hui."
      );
    }
  };

  // SEARCH
  const filteredComplaints = complaints.filter((item) => {
    const name = item.user?.name || "";
    const room = item.user?.assignedRoom?.roomNumber || "";
    const title = item.title || "";

    const value = search.toLowerCase();

    return (
      name.toLowerCase().includes(value) ||
      room.toLowerCase().includes(value) ||
      title.toLowerCase().includes(value)
    );
  });

  const getStatusIcon = (status) => {
    if (status === "Resolved") return <CheckCircle size={16} />;
    if (status === "In Progress") return <Clock size={16} />;
    return <AlertCircle size={16} />;
  };

  return (
    <div className="owner-complaints-page">
      <div className="complaints-header">
        <div>
          <h2>Complaints Management</h2>
          <p>Manage and track resident complaints</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="complaints-stats">
        <div className="complaint-stat-card">
          <MessageSquare size={22} />
          <div>
            <h3>{complaints.length}</h3>
            <p>Total Complaints</p>
          </div>
        </div>

        <div className="complaint-stat-card">
          <AlertCircle size={22} />
          <div>
            <h3>
              {complaints.filter((c) => c.status === "Pending").length}
            </h3>
            <p>Pending</p>
          </div>
        </div>

        <div className="complaint-stat-card">
          <Clock size={22} />
          <div>
            <h3>
              {complaints.filter((c) => c.status === "In Progress").length}
            </h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="complaint-stat-card">
          <CheckCircle size={22} />
          <div>
            <h3>
              {complaints.filter((c) => c.status === "Resolved").length}
            </h3>
            <p>Resolved</p>
          </div>
        </div>
      </div>

      <div className="complaints-list-card">
        <div className="complaints-list-header">
          <h3>All Complaints</h3>

          <div className="complaints-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, room or complaint..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="complaints-message">Loading complaints...</p>
        ) : error ? (
          <div className="complaints-message">
            <p>{error}</p>
            <button onClick={fetchComplaints}>Try Again</button>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="complaints-empty">
            <MessageSquare size={40} />
            <h3>No Complaints Found</h3>
            <p>User ki complaints yahan show hongi.</p>
          </div>
        ) : (
          <div className="complaints-table-wrapper">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>Resident</th>
                  <th>Room</th>
                  <th>Complaint</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.user?.name || "Unknown User"}</strong>
                      <small>{item.user?.email || ""}</small>
                    </td>

                    <td>
                      {item.user?.assignedRoom?.roomNumber || "Not Assigned"}
                    </td>

                    <td>{item.title}</td>

                    <td>{item.description}</td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <div className="complaint-status-control">
                        <span className={`status-icon ${item.status?.toLowerCase().replace(" ", "-")}`}>
                          {getStatusIcon(item.status)}
                        </span>

                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateStatus(item._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </td>

                    <td>
                      <button
                        className="delete-complaint-btn"
                        onClick={() => deleteComplaint(item._id)}
                        title="Delete complaint"
                      >
                        <Trash2 size={18} />
                      </button>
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

export default OwnerComplaints;