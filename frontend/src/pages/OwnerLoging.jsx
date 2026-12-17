import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  BedDouble,
  Users,
  UserPlus,
  Wallet,
  MessageSquare,
  Bell,
  FileText,
  UserRound,
  Menu,
  X,
  LogOut,
  IndianRupee,
  CheckCircle,
  Clock,
  AlertCircle,
  Receipt,
  Eye,
  Utensils,
  RefreshCw,
} from "lucide-react";

import API from "../api";

import OwnerPGManagement from "./OwnerPGManagement";
import OwnerRooms from "./OwnerRooms";
import OwnerUsers from "./OwnerUsers";
import OwnerPayments from "./OwnerPayments";
import OwnerComplaints from "./OwnerComplaints";
import OwnerContactMessages from "./OwnerContactMessages";
import OwnerNotifications from "./OwnerNotifications";
import OwnerReports from "./OwnerReports";
import OwnerProfile from "./OwnerProfile";

import "./OwnerDashboard.css";

function OwnerDashboard() {
  const navigate = useNavigate();

  // Dashboard is the default page after login
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "PG Management", icon: Building2 },
    { name: "Rooms & Beds", icon: BedDouble },
    { name: "Students", icon: Users },
    { name: "Admissions", icon: UserPlus },
    { name: "Payments & Rent", icon: Wallet },
    { name: "Complaints", icon: MessageSquare },
    { name: "Visitors", icon: Eye },
    { name: "Mess Management", icon: Utensils },
    { name: "Contact Messages", icon: MessageSquare },
    { name: "Notifications", icon: Bell },
    { name: "Reports", icon: FileText },
    { name: "Profile", icon: UserRound },
  ];

  const getArray = (response, key) => {
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.[key])) return response.data[key];
    return [];
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        API.get("/rooms"),
        API.get("/users"),
        API.get("/payments"),
      ]);

      if (results[0].status === "fulfilled") {
        setRooms(getArray(results[0].value, "rooms"));
      } else {
        setRooms([]);
      }

      if (results[1].status === "fulfilled") {
        setUsers(getArray(results[1].value, "users"));
      } else {
        setUsers([]);
      }

      if (results[2].status === "fulfilled") {
        setPayments(getArray(results[2].value, "payments"));
      } else {
        setPayments([]);
      }

      if (results.every((item) => item.status === "rejected")) {
        setError("Dashboard data could not be loaded.");
      }
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalRooms = rooms.length;

  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(totalBeds - occupiedBeds, 0);

  const totalStudents = users.filter(
    (user) => user.role === "User" && user.isActive !== false
  ).length;

  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  );

  const totalCollection = paidPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const pendingAmount = pendingPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const recentPayments = [...payments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/owner-login", { replace: true });
  };

  const openMenu = (name) => {
    setActiveMenu(name);
    setSidebarOpen(false);
  };

  const renderDashboard = () => (
    <div className="owner-dashboard-content">
      <div className="owner-welcome-section">
        <div>
          <h2>Welcome to StayEase PG</h2>
          <p>Manage your PG business from one place.</p>
        </div>

        <button
          className="owner-refresh-btn"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="owner-dashboard-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="owner-dashboard-loading">
          <RefreshCw size={28} />
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="owner-stats-grid">
            <div className="owner-stat-card">
              <div className="owner-stat-icon purple">
                <Building2 size={24} />
              </div>
              <div>
                <p>Total Rooms</p>
                <h3>{totalRooms}</h3>
                <span>Registered rooms</span>
              </div>
            </div>

            <div className="owner-stat-card">
              <div className="owner-stat-icon blue">
                <BedDouble size={24} />
              </div>
              <div>
                <p>Total Beds</p>
                <h3>{totalBeds}</h3>
                <span>{availableBeds} beds available</span>
              </div>
            </div>

            <div className="owner-stat-card">
              <div className="owner-stat-icon green">
                <Users size={24} />
              </div>
              <div>
                <p>Total Students</p>
                <h3>{totalStudents}</h3>
                <span>Active students</span>
              </div>
            </div>

            <div className="owner-stat-card">
              <div className="owner-stat-icon orange">
                <IndianRupee size={24} />
              </div>
              <div>
                <p>Total Collection</p>
                <h3>{formatCurrency(totalCollection)}</h3>
                <span>Paid payments</span>
              </div>
            </div>

            <div className="owner-stat-card">
              <div className="owner-stat-icon red">
                <Clock size={24} />
              </div>
              <div>
                <p>Pending Amount</p>
                <h3>{formatCurrency(pendingAmount)}</h3>
                <span>{pendingPayments.length} pending payments</span>
              </div>
            </div>

            <div className="owner-stat-card">
              <div className="owner-stat-icon teal">
                <CheckCircle size={24} />
              </div>
              <div>
                <p>Occupied Beds</p>
                <h3>{occupiedBeds}</h3>
                <span>{availableBeds} beds available</span>
              </div>
            </div>
          </div>

          <div className="owner-dashboard-panels">
            <div className="owner-dashboard-panel">
              <div className="owner-panel-heading">
                <h3>Room Overview</h3>
                <BedDouble size={20} />
              </div>

              <div className="owner-overview-row">
                <span>Total Beds</span>
                <strong>{totalBeds}</strong>
              </div>

              <div className="owner-overview-row">
                <span>Occupied Beds</span>
                <strong>{occupiedBeds}</strong>
              </div>

              <div className="owner-overview-row">
                <span>Available Beds</span>
                <strong>{availableBeds}</strong>
              </div>

              <div className="owner-occupancy-bar">
                <div
                  style={{
                    width:
                      totalBeds > 0
                        ? `${Math.min(
                            (occupiedBeds / totalBeds) * 100,
                            100
                          )}%`
                        : "0%",
                  }}
                />
              </div>

              <p className="owner-occupancy-text">
                {totalBeds > 0
                  ? `${Math.round(
                      (occupiedBeds / totalBeds) * 100
                    )}% occupancy`
                  : "No bed information available"}
              </p>
            </div>

            <div className="owner-dashboard-panel">
              <div className="owner-panel-heading">
                <h3>Payment Overview</h3>
                <Receipt size={20} />
              </div>

              <div className="owner-overview-row">
                <span>Total Payments</span>
                <strong>{payments.length}</strong>
              </div>

              <div className="owner-overview-row">
                <span>Paid Payments</span>
                <strong>{paidPayments.length}</strong>
              </div>

              <div className="owner-overview-row">
                <span>Pending Payments</span>
                <strong>{pendingPayments.length}</strong>
              </div>

              <div className="owner-overview-row">
                <span>Total Collection</span>
                <strong>{formatCurrency(totalCollection)}</strong>
              </div>
            </div>
          </div>

          <div className="owner-dashboard-panel owner-recent-payments">
            <div className="owner-panel-heading">
              <h3>Recent Payments</h3>
              <button onClick={() => openMenu("Payments & Rent")}>
                View All
              </button>
            </div>

            {recentPayments.length === 0 ? (
              <p className="owner-empty-message">
                No payment records available.
              </p>
            ) : (
              <div className="owner-table-wrapper">
                <table className="owner-dashboard-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Amount</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentPayments.map((payment) => (
                      <tr key={payment._id}>
                        <td>
                          {payment.user?.name ||
                            payment.student?.name ||
                            "Student"}
                        </td>
                        <td>{formatCurrency(payment.amount)}</td>
                        <td>{payment.paymentMethod || "N/A"}</td>
                        <td>
                          <span
                            className={`owner-payment-status ${
                              payment.status?.toLowerCase() || "pending"
                            }`}
                          >
                            {payment.status || "Pending"}
                          </span>
                        </td>
                        <td>
                          {payment.createdAt
                            ? new Date(
                                payment.createdAt
                              ).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  const renderPage = () => {
    switch (activeMenu) {
      case "Dashboard":
        return renderDashboard();

      case "PG Management":
        return <OwnerPGManagement />;

      case "Rooms & Beds":
        return <OwnerRooms />;

      case "Students":
        return <OwnerUsers />;

      case "Admissions":
        return (
          <div className="owner-coming-soon">
            <UserPlus size={36} />
            <h2>Admissions</h2>
            <p>Admission management will be available here.</p>
          </div>
        );

      case "Payments & Rent":
        return <OwnerPayments />;

      case "Complaints":
        return <OwnerComplaints />;

      case "Visitors":
        return (
          <div className="owner-coming-soon">
            <Eye size={36} />
            <h2>Visitor Management</h2>
            <p>Visitor records will be available here.</p>
          </div>
        );

      case "Mess Management":
        return (
          <div className="owner-coming-soon">
            <Utensils size={36} />
            <h2>Mess Management</h2>
            <p>Mess menu and attendance will be available here.</p>
          </div>
        );

      case "Contact Messages":
        return <OwnerContactMessages />;

      case "Notifications":
        return <OwnerNotifications />;

      case "Reports":
        return <OwnerReports />;

      case "Profile":
        return <OwnerProfile />;

      default:
        return renderDashboard();
    }
  };

  return (
    <div className="owner-dashboard-layout">
      {sidebarOpen && (
        <div
          className="owner-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`owner-sidebar ${
          sidebarOpen ? "owner-sidebar-open" : ""
        }`}
      >
        <div className="owner-sidebar-header">
          <div className="owner-logo">
            <Building2 size={28} />
            <div>
              <h2>StayEase PG</h2>
              <span>Owner Dashboard</span>
            </div>
          </div>

          <button
            className="owner-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="owner-sidebar-menu">
          <p className="owner-menu-label">MAIN MENU</p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`owner-menu-item ${
                  activeMenu === item.name ? "active" : ""
                }`}
                onClick={() => openMenu(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="owner-sidebar-bottom">
          <button className="owner-logout-btn" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="owner-main-content">
        <header className="owner-topbar">
          <div className="owner-topbar-left">
            <button
              className="owner-menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2>{activeMenu}</h2>
              <p>StayEase PG Management</p>
            </div>
          </div>

          <div className="owner-topbar-right">
            <button
              className="owner-topbar-refresh"
              onClick={fetchDashboardData}
              title="Refresh"
            >
              <RefreshCw size={19} />
            </button>

            <div className="owner-profile-shortcut">
              <div className="owner-profile-avatar">
                <UserRound size={20} />
              </div>
              <div>
                <strong>Owner</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <section className="owner-page-content">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}

export default OwnerDashboard;