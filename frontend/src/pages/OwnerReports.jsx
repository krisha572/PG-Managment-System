import { useEffect, useState } from "react";
import {
  Users,
  BedDouble,
  Wallet,
  MessageSquare,
  RefreshCw,
  TrendingUp,
  Download,
} from "lucide-react";
import API from "../api";
import "./OwnerReports.css";

function OwnerReports() {
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DATABASE DATA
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

      setRooms(roomRes.data.rooms || []);
      setUsers(userRes.data.users || []);
      setPayments(paymentRes.data.payments || []);
      setComplaints(complaintRes.data.complaints || []);
    } catch (err) {
      console.error("Reports error:", err);
      setError(
        err.response?.data?.message ||
        "Reports load nahi ho paayi. Please try again."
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

  const occupancyRate = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  // USER CALCULATIONS
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.isActive !== false
  ).length;

  // PAYMENT CALCULATIONS
  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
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

  const inProgressComplaints = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolvedComplaints = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  // CSV EXPORT
  const downloadReport = () => {
    const rows = [
      ["PG MANAGEMENT REPORT"],
      ["Generated On", new Date().toLocaleString()],
      [],
      ["REPORT", "VALUE"],
      ["Total Rooms", totalRooms],
      ["Total Beds", totalBeds],
      ["Occupied Beds", occupiedBeds],
      ["Available Beds", availableBeds],
      ["Occupancy Rate", `${occupancyRate}%`],
      ["Total Users", totalUsers],
      ["Active Users", activeUsers],
      ["Total Collected", totalCollected],
      ["Pending Payments", totalPending],
      ["Total Complaints", complaints.length],
      ["Pending Complaints", pendingComplaints],
      ["In Progress Complaints", inProgressComplaints],
      ["Resolved Complaints", resolvedComplaints],
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "PG-Management-Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="owner-reports-page">
        <p>Loading reports from database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="owner-reports-page">
        <h2>Reports</h2>
        <p>{error}</p>
        <button onClick={fetchReports}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="owner-reports-page">

      {/* HEADER */}
      <div className="reports-header">
        <div>
          <h2>Reports & Analytics</h2>
          <p>Complete overview of your PG management system</p>
        </div>

        <div className="reports-actions">
          <button
            className="reports-refresh-btn"
            onClick={fetchReports}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="reports-download-btn"
            onClick={downloadReport}
          >
            <Download size={17} />
            Download Report
          </button>
        </div>
      </div>

      {/* MAIN STATS */}
      <div className="reports-stats-grid">

        <div className="report-stat-card">
          <div className="report-stat-icon purple">
            <BedDouble size={23} />
          </div>
          <div>
            <p>Total Rooms</p>
            <h3>{totalRooms}</h3>
            <small>{totalBeds} total beds</small>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <p>Total Users</p>
            <h3>{totalUsers}</h3>
            <small>{activeUsers} active users</small>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon green">
            <Wallet size={23} />
          </div>
          <div>
            <p>Total Collection</p>
            <h3>₹{totalCollected.toLocaleString("en-IN")}</h3>
            <small>Paid payments</small>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon orange">
            <MessageSquare size={23} />
          </div>
          <div>
            <p>Total Complaints</p>
            <h3>{complaints.length}</h3>
            <small>{pendingComplaints} pending</small>
          </div>
        </div>

      </div>

      {/* ROOM REPORT */}
      <div className="report-section">
        <div className="report-section-header">
          <h3>
            <BedDouble size={20} />
            Room Occupancy Report
          </h3>
        </div>

        <div className="occupancy-content">
          <div className="occupancy-circle">
            <h2>{occupancyRate}%</h2>
            <span>Occupied</span>
          </div>

          <div className="occupancy-details">
            <div>
              <span>Occupied Beds</span>
              <strong>{occupiedBeds}</strong>
            </div>

            <div>
              <span>Available Beds</span>
              <strong>{availableBeds}</strong>
            </div>

            <div>
              <span>Total Beds</span>
              <strong>{totalBeds}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* PAYMENT REPORT */}
      <div className="report-section">
        <div className="report-section-header">
          <h3>
            <Wallet size={20} />
            Payment Report
          </h3>
        </div>

        <div className="report-details-grid">
          <div className="report-detail-box">
            <span>Total Collected</span>
            <h3 className="green-text">
              ₹{totalCollected.toLocaleString("en-IN")}
            </h3>
            <small>{paidPayments.length} paid payments</small>
          </div>

          <div className="report-detail-box">
            <span>Pending Amount</span>
            <h3 className="orange-text">
              ₹{totalPending.toLocaleString("en-IN")}
            </h3>
            <small>{pendingPayments.length} pending payments</small>
          </div>
        </div>
      </div>

      {/* COMPLAINT REPORT */}
      <div className="report-section">
        <div className="report-section-header">
          <h3>
            <MessageSquare size={20} />
            Complaint Report
          </h3>
        </div>

        <div className="report-details-grid">
          <div className="report-detail-box">
            <span>Pending</span>
            <h3 className="orange-text">{pendingComplaints}</h3>
          </div>

          <div className="report-detail-box">
            <span>In Progress</span>
            <h3 className="blue-text">{inProgressComplaints}</h3>
          </div>

          <div className="report-detail-box">
            <span>Resolved</span>
            <h3 className="green-text">{resolvedComplaints}</h3>
          </div>
        </div>
      </div>

      {/* ROOM-WISE TABLE */}
      <div className="report-section">
        <div className="report-section-header">
          <h3>
            <TrendingUp size={20} />
            Room-wise Report
          </h3>
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Room Number</th>
                <th>Room Type</th>
                <th>Total Beds</th>
                <th>Occupied</th>
                <th>Available</th>
                <th>Rent / Bed</th>
              </tr>
            </thead>

            <tbody>
              {rooms.length === 0 ? (
                <tr>
                  <td colSpan="6">No room data available</td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room._id}>
                    <td>{room.roomNumber}</td>
                    <td>{room.roomType}</td>
                    <td>{room.totalBeds}</td>
                    <td>{room.occupiedBeds}</td>
                    <td>
                      {Math.max(
                        0,
                        Number(room.totalBeds || 0) -
                        Number(room.occupiedBeds || 0)
                      )}
                    </td>
                    <td>
                      ₹{Number(room.rentPerBed || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default OwnerReports;