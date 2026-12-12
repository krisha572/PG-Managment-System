import "./Complaints.css";
import { useState, useEffect } from "react";
import {
  MessageSquare,
  PlusCircle,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import API from "../api";

function Complaints() {
  const [showForm, setShowForm] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "Maintenance",
    description: "",
  });

  // GET USER COMPLAINTS FROM MONGODB
  const fetchComplaints = async () => {
    try {
      const response = await API.get("/complaints/my");

      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Fetch complaints error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to load complaints"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // SUBMIT COMPLAINT TO DATABASE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post("/complaints", {
        title: formData.title.trim(),
        description: formData.description.trim(),
      });

      setComplaints((prev) => [
        response.data.complaint,
        ...prev,
      ]);

      setFormData({
        title: "",
        category: "Maintenance",
        description: "",
      });

      setShowForm(false);

      alert("Complaint submitted successfully!");
    } catch (error) {
      console.error("Submit complaint error:", error);

      alert(
        error.response?.data?.message ||
        "Complaint submission failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // COMPLAINT COUNTS
  const pendingCount = complaints.filter(
    (item) => item.status === "Pending" ||
              item.status === "In Progress"
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <div className="complaints-page">

      {/* Header */}
      <div className="complaints-header">
        <div>
          <h2>My Complaints</h2>
          <p>Submit and track your hostel complaints.</p>
        </div>

        <button
          className="new-complaint-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <PlusCircle size={18} />
          New Complaint
        </button>
      </div>

      {/* Statistics */}
      <div className="complaint-stats">

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon blue">
            <MessageSquare size={22} />
          </div>
          <div>
            <p>Total Complaints</p>
            <h2>{complaints.length}</h2>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending / In Progress</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Resolved</p>
            <h2>{resolvedCount}</h2>
          </div>
        </div>

      </div>

      {/* New Complaint Form */}
      {showForm && (
        <div className="complaint-form-card">
          <h3>Submit New Complaint</h3>

          <form onSubmit={handleSubmit}>

            <div className="complaint-form-group">
              <label>Complaint Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter complaint title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-form-group">
              <label>Complaint Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option>Maintenance</option>
                <option>Cleaning</option>
                <option>Food / Mess</option>
                <option>Electricity</option>
                <option>Water Supply</option>
                <option>Other</option>
              </select>
            </div>

            <div className="complaint-form-group">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Describe your complaint..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />
            </div>

            <div className="complaint-form-actions">
              <button
                type="submit"
                className="submit-complaint-btn"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Complaint"}
              </button>

              <button
                type="button"
                className="cancel-complaint-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Complaint History */}
      <div className="complaint-history-card">
        <h3>Complaint History</h3>

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <div className="no-complaints">
            <AlertCircle size={35} />
            <p>No complaints submitted yet.</p>
          </div>
        ) : (
          <div className="complaint-list">

            {complaints.map((item) => (
              <div className="complaint-item" key={item._id}>

                <div className="complaint-item-icon">
                  <MessageSquare size={21} />
                </div>

                <div className="complaint-item-details">
                  <h4>{item.title}</h4>
                  <p>
                    {new Date(item.createdAt).toLocaleDateString("en-IN")}
                  </p>
                  <p>{item.description}</p>
                </div>

                <span
                  className={`complaint-status ${
                    item.status === "Resolved"
                      ? "resolved"
                      : item.status === "In Progress"
                      ? "in-progress"
                      : "pending"
                  }`}
                >
                  {item.status}
                </span>

              </div>
            ))}

          </div>
        )}
      </div>

    </div>
  );
}

export default Complaints;