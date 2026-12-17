import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  BedDouble,
  Wallet,
  MessageSquare,
  Download,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import API from "../api/axios";
import "./OwnerReports.css";

const OwnerReports = () => {
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ALL REPORT DATA
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [roomRes, userRes, paymentRes, complaintRes] =
        await Promise.all([
          API.get("/rooms"),
          API.get("/users"),
          API.get("/payments"),
          API.get("/complaints"),
        ]);

      const getArray = (response, key) => {
        if (Array.isArray(response.data)) {
          return response.data;
        }

        return response.data?.[key] || [];
      };

      setRooms(getArray(roomRes, "rooms"));

      const userData = getArray(userRes, "users");
      setUsers(
        userData.filter((user) => user.role === "User")
      );

      setPayments(getArray(paymentRes, "payments"));
      setComplaints(getArray(complaintRes, "complaints"));
    } catch (err) {
      console.error("REPORT FETCH ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // ROOM CALCULATIONS
  const totalRooms = rooms.length;

  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(0, totalBeds - occupiedBeds);

  const occupancyRate =
    totalBeds > 0
      ? Math.round((occupiedBeds / totalBeds) * 100)
      : 0;

  // STUDENT CALCULATIONS
  const totalStudents = users.length;

  const activeStudents = users.filter(
    (user) => user.isActive !== false
  ).length;

  const inactiveStudents = totalStudents - activeStudents;

  // PAYMENT CALCULATIONS
  const totalPayments = payments.length;

  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  );

  const failedPayments = payments.filter(
    (payment) => payment.status === "Failed"
  );

  const totalCollected = paidPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const totalPending = pendingPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  // COMPLAINT CALCULATIONS
  const pendingComplaints = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const progressComplaints = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolvedComplaints = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  // DOWNLOAD REPORT
  const downloadReport = () => {
    const reportRows = [
      ["STAYEASE PG - OWNER REPORT"],
      ["Generated On", new Date().toLocaleString("en-IN")],
      [],
      ["ROOM REPORT"],
      ["Total Rooms", totalRooms],
      ["Total Beds", totalBeds],
      ["Occupied Beds", occupiedBeds],
      ["Available Beds", availableBeds],
      ["Occupancy Rate", `${occupancyRate}%`],
      [],
      ["STUDENT REPORT"],
      ["Total Students", totalStudents],
      ["Active Students", activeStudents],
      ["Inactive Students", inactiveStudents],
      [],
      ["PAYMENT REPORT"],
      ["Total Payments", totalPayments],
      ["Paid Transactions", paidPayments.length],
      ["Pending Transactions", pendingPayments.length],
      ["Failed Transactions", failedPayments.length],
      ["Total Collected", totalCollected],
      ["Pending Amount", totalPending],
      [],
      ["COMPLAINT REPORT"],
      ["Total Complaints", complaints.length],
      ["Pending Complaints", pendingComplaints],
      ["In Progress Complaints", progressComplaints],
      ["Resolved Complaints", resolvedComplaints],
    ];

    const csvContent = reportRows
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "").replace(/"/g, '""');
            return `"${value}"`;
          })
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
    link.download = "StayEase-PG-Owner-Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="owner-reports-loading">
        <RefreshCw size={22} />
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="owner-reports">

      {/* HEADER */}
      <div className="reports-header">
        <div>
          <h2>Reports & Analytics</h2>
          <p>Overview of your PG management activities.</p>
        </div>

        <div className="reports-header-actions">
          <button
            className="reports-refresh-btn"
            onClick={fetchReports}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="reports-download-btn"
            onClick={downloadReport}
          >
            <Download size={16} />
            Download Report
          </button>
        </div>
      </div>

      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      {/* MAIN SUMMARY */}
      <div className="reports-summary">

        <div className="reports-summary-card">
          <div className="reports-icon purple">
            <BedDouble />
          </div>
          <div>
            <span>Total Rooms</span>
            <h3>{totalRooms}</h3>
            <small>{totalBeds} total beds</small>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon blue">
            <Users />
          </div>
          <div>
            <span>Total Students</span>
            <h3>{totalStudents}</h3>
            <small>{activeStudents} active students</small>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon green">
            <Wallet />
          </div>
          <div>
            <span>Total Collected</span>
            <h3>₹{totalCollected.toLocaleString("en-IN")}</h3>
            <small>{paidPayments.length} paid transactions</small>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon orange">
            <MessageSquare />
          </div>
          <div>
            <span>Total Complaints</span>
            <h3>{complaints.length}</h3>
            <small>{resolvedComplaints} resolved</small>
          </div>
        </div>

      </div>

      {/* ROOM REPORT */}
      <div className="reports-section">

        <div className="reports-section-heading">
          <h3>
            <BedDouble size={19} />
            Room & Occupancy Report
          </h3>
        </div>

        <div className="reports-occupancy-card">

          <div className="reports-occupancy-info">
            <div>
              <span>Occupancy Rate</span>
              <h2>{occupancyRate}%</h2>
            </div>

            <div className="reports-occupancy-legend">
              <p>
                <span className="legend-dot occupied"></span>
                Occupied: {occupiedBeds}
              </p>
              <p>
                <span className="legend-dot available"></span>
                Available: {availableBeds}
              </p>
            </div>
          </div>

          <div className="reports-progress-track">
            <div
              className="reports-progress-fill"
              style={{ width: `${occupancyRate}%` }}
            ></div>
          </div>

          <div className="reports-room-bottom">
            <span>Total Rooms: {totalRooms}</span>
            <span>Total Beds: {totalBeds}</span>
          </div>

        </div>
      </div>

      {/* STUDENT REPORT */}
      <div className="reports-section">

        <div className="reports-section-heading">
          <h3>
            <Users size={19} />
            Student Report
          </h3>
        </div>

        <div className="reports-detail-grid">

          <div className="reports-detail-card">
            <span>Total Students</span>
            <h3>{totalStudents}</h3>
            <p>Registered student accounts</p>
          </div>

          <div className="reports-detail-card">
            <span>Active Students</span>
            <h3 className="green-text">{activeStudents}</h3>
            <p>Currently active accounts</p>
          </div>

          <div className="reports-detail-card">
            <span>Inactive Students</span>
            <h3 className="orange-text">{inactiveStudents}</h3>
            <p>Currently inactive accounts</p>
          </div>

        </div>
      </div>

      {/* PAYMENT REPORT */}
      <div className="reports-section">

        <div className="reports-section-heading">
          <h3>
            <Wallet size={19} />
            Payment Report
          </h3>
        </div>

        <div className="reports-detail-grid">

          <div className="reports-detail-card">
            <span>Total Collected</span>
            <h3 className="green-text">
              ₹{totalCollected.toLocaleString("en-IN")}
            </h3>
            <p>{paidPayments.length} successful payments</p>
          </div>

          <div className="reports-detail-card">
            <span>Pending Amount</span>
            <h3 className="orange-text">
              ₹{totalPending.toLocaleString("en-IN")}
            </h3>
            <p>{pendingPayments.length} pending payments</p>
          </div>

          <div className="reports-detail-card">
            <span>Failed Payments</span>
            <h3 className="red-text">{failedPayments.length}</h3>
            <p>Failed transactions</p>
          </div>

        </div>
      </div>

      {/* COMPLAINT REPORT */}
      <div className="reports-section">

        <div className="reports-section-heading">
          <h3>
            <MessageSquare size={19} />
            Complaint Report
          </h3>
        </div>

        <div className="reports-detail-grid">

          <div className="reports-detail-card">
            <span>Pending Complaints</span>
            <h3 className="orange-text">{pendingComplaints}</h3>
            <p>
              <Clock size={14} />
              Awaiting action
            </p>
          </div>

          <div className="reports-detail-card">
            <span>In Progress</span>
            <h3 className="blue-text">{progressComplaints}</h3>
            <p>
              <TrendingUp size={14} />
              Currently being handled
            </p>
          </div>

          <div className="reports-detail-card">
            <span>Resolved Complaints</span>
            <h3 className="green-text">{resolvedComplaints}</h3>
            <p>
              <CheckCircle size={14} />
              Successfully resolved
            </p>
          </div>

        </div>
      </div>

      {/* REPORT FOOTER */}
      <div className="reports-footer">
        <AlertCircle size={16} />
        <span>
          Reports are calculated from the records currently returned by your database APIs.
        </span>
      </div>

    </div>
  );
};

export default OwnerReports;