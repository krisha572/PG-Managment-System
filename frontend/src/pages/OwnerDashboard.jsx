import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  BedDouble,
  Users,
  Wallet,
  MessageSquare,
  Bell,
  FileText,
  UserRound,
  Menu,
  X,
  LogOut,
  TrendingUp,
  IndianRupee,
  CheckCircle,
  Clock,
  AlertCircle,
  Receipt,
} from "lucide-react";

import API from "../api";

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
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [roomResponse, userResponse, paymentResponse] =
        await Promise.all([
          API.get("/rooms"),
          API.get("/users"),
          API.get("/payments"),
        ]);

      const roomData = Array.isArray(roomResponse.data)
        ? roomResponse.data
        : roomResponse.data.rooms || [];

      const userData = userResponse.data.users || [];
      const paymentData = paymentResponse.data.payments || [];

      setRooms(roomData);
      setUsers(userData);
      setPayments(paymentData);
    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.response?.data?.message ||
          "Dashboard data load nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // LOGOUT FUNCTION
  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/owner-login";
    }
  };

  // ROOM CALCULATIONS

  const totalRooms = rooms.length;

  const residents = users.filter(
    (user) => user.role === "User"
  );

  const totalResidents = residents.length;

  const totalBeds = rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(
    0,
    totalBeds - occupiedBeds
  );

  const occupancyRate =
    totalBeds > 0
      ? Math.round((occupiedBeds / totalBeds) * 100)
      : 0;

  const activeRooms = rooms.filter(
    (room) => room.isActive !== false
  ).length;

  // PAYMENT CALCULATIONS

  const totalPaid = payments
    .filter((payment) => payment.status === "Paid")
    .reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

  const pendingRent = payments
    .filter((payment) => payment.status === "Pending")
    .reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyCollection = payments
    .filter((payment) => {
      const date = new Date(payment.paymentDate);

      return (
        payment.status === "Paid" &&
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    })
    .reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

  const pendingCount = payments.filter(
    (payment) => payment.status === "Pending"
  ).length;

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const recentPayments = [...payments]
    .sort(
      (a, b) =>
        new Date(b.paymentDate) - new Date(a.paymentDate)
    )
    .slice(0, 5);

  // SIDEBAR MENU
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Rooms", icon: BedDouble },
    { name: "Users", icon: Users },
    { name: "Payments", icon: Wallet },
    { name: "Complaints", icon: MessageSquare },
    { name: "Contact Messages", icon: MessageSquare },
    { name: "Notifications", icon: Bell },
    { name: "Reports", icon: FileText },
    { name: "Profile", icon: UserRound },
  ];

  const renderPage = () => {
    if (activeMenu === "Rooms") return <OwnerRooms />;
    if (activeMenu === "Users") return <OwnerUsers />;
    if (activeMenu === "Payments") return <OwnerPayments />;
    if (activeMenu === "Complaints") return <OwnerComplaints />;

    if (activeMenu === "Contact Messages") {
      return <OwnerContactMessages />;
    }

    if (activeMenu === "Notifications") return <OwnerNotifications />;
    if (activeMenu === "Reports") return <OwnerReports />;
    if (activeMenu === "Profile") return <OwnerProfile />;

    if (activeMenu === "Dashboard") {
      return (
        <div className="owner-dashboard-content">
          <div className="owner-welcome">
            <div>
              <h1>Welcome Back, Owner!</h1>
              <p>Here's what's happening with your PG today.</p>
            </div>

            <div className="owner-date">
              <Bell size={17} />
              <span>Owner Dashboard</span>
            </div>
          </div>

          {error && (
            <div className="owner-panel-card">
              <p style={{ color: "red" }}>{error}</p>
              <button onClick={fetchDashboardData}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="owner-panel-card">
              <h2>Loading Dashboard Data...</h2>
              <p>Please wait while we fetch MongoDB data.</p>
            </div>
          ) : (
            <>
              {/* ROOM STATISTICS */}

              <div className="owner-stats-grid">
                <div className="owner-stat-card">
                  <div className="owner-stat-icon purple">
                    <BedDouble size={25} />
                  </div>
                  <div>
                    <p>Total Rooms</p>
                    <h2>{totalRooms}</h2>
                    <span>
                      <TrendingUp size={14} />
                      Registered Rooms
                    </span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon blue">
                    <Users size={25} />
                  </div>
                  <div>
                    <p>Total Residents</p>
                    <h2>{totalResidents}</h2>
                    <span>
                      <TrendingUp size={14} />
                      Registered Users
                    </span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon green">
                    <CheckCircle size={25} />
                  </div>
                  <div>
                    <p>Occupied Beds</p>
                    <h2>{occupiedBeds}</h2>
                    <span>
                      <TrendingUp size={14} />
                      Currently Occupied
                    </span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon orange">
                    <BedDouble size={25} />
                  </div>
                  <div>
                    <p>Available Beds</p>
                    <h2>{availableBeds}</h2>
                    <span>
                      <AlertCircle size={14} />
                      Beds Available
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT STATISTICS */}

              <div className="owner-stats-grid">
                <div className="owner-stat-card">
                  <div className="owner-stat-icon green">
                    <IndianRupee size={25} />
                  </div>
                  <div>
                    <p>Total Collection</p>
                    <h2>{formatAmount(totalPaid)}</h2>
                    <span>All Paid Payments</span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon purple">
                    <Wallet size={25} />
                  </div>
                  <div>
                    <p>Monthly Collection</p>
                    <h2>{formatAmount(monthlyCollection)}</h2>
                    <span>Current Month</span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon orange">
                    <Clock size={25} />
                  </div>
                  <div>
                    <p>Pending Rent</p>
                    <h2>{formatAmount(pendingRent)}</h2>
                    <span>{pendingCount} Pending Payments</span>
                  </div>
                </div>

                <div className="owner-stat-card">
                  <div className="owner-stat-icon blue">
                    <Receipt size={25} />
                  </div>
                  <div>
                    <p>Total Payments</p>
                    <h2>{payments.length}</h2>
                    <span>All Payment Records</span>
                  </div>
                </div>
              </div>

              {/* ROOM OVERVIEW */}

              <div className="owner-dashboard-grid">
                <div className="owner-panel-card">
                  <div className="owner-panel-heading">
                    <div>
                      <h2>Room Overview</h2>
                      <p>Current room occupancy status</p>
                    </div>
                    <BedDouble size={22} />
                  </div>

                  <div className="owner-occupancy">
                    <div className="owner-occupancy-number">
                      <h2>{occupancyRate}%</h2>
                      <span>Bed Occupancy Rate</span>
                    </div>

                    <div className="owner-progress">
                      <div
                        style={{ width: `${occupancyRate}%` }}
                      ></div>
                    </div>

                    <div className="owner-room-info">
                      <span>
                        <i className="occupied-dot"></i>
                        Occupied <b>{occupiedBeds}</b>
                      </span>

                      <span>
                        <i className="available-dot"></i>
                        Available <b>{availableBeds}</b>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="owner-panel-card">
                  <div className="owner-panel-heading">
                    <div>
                      <h2>Quick Summary</h2>
                      <p>Current PG status</p>
                    </div>
                    <TrendingUp size={22} />
                  </div>

                  <div className="owner-summary-list">
                    <div>
                      <CheckCircle color="#20a46b" />
                      <span>Total Beds</span>
                      <strong>{totalBeds}</strong>
                    </div>

                    <div>
                      <BedDouble color="#7059dc" />
                      <span>Active Rooms</span>
                      <strong>{activeRooms}</strong>
                    </div>

                    <div>
                      <Users color="#3985ee" />
                      <span>Total Residents</span>
                      <strong>{totalResidents}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* ROOM DETAILS */}

              <div className="owner-panel-card owner-recent-card">
                <div className="owner-panel-heading">
                  <div>
                    <h2>Room Details</h2>
                    <p>Live room information from MongoDB</p>
                  </div>
                  <BedDouble size={22} />
                </div>

                <div className="owner-recent-table-wrap">
                  <table className="owner-recent-table">
                    <thead>
                      <tr>
                        <th>Room Number</th>
                        <th>Room Type</th>
                        <th>Total Beds</th>
                        <th>Occupied</th>
                        <th>Available</th>
                      </tr>
                    </thead>

                    <tbody>
                      {rooms.length > 0 ? (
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
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5">
                            No rooms added yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* RECENT PAYMENTS */}

              <div className="owner-panel-card owner-recent-card">
                <div className="owner-panel-heading">
                  <div>
                    <h2>Recent Payments</h2>
                    <p>Latest payment records from MongoDB</p>
                  </div>
                  <Wallet size={22} />
                </div>

                <div className="owner-recent-table-wrap">
                  <table className="owner-recent-table">
                    <thead>
                      <tr>
                        <th>Resident</th>
                        <th>Amount</th>
                        <th>Payment Date</th>
                        <th>Method</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentPayments.length > 0 ? (
                        recentPayments.map((payment) => (
                          <tr key={payment._id}>
                            <td>{payment.user?.name || "Resident"}</td>
                            <td>{formatAmount(payment.amount)}</td>
                            <td>
                              {new Date(
                                payment.paymentDate
                              ).toLocaleDateString("en-IN")}
                            </td>
                            <td>{payment.paymentMethod}</td>
                            <td>{payment.status}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5">
                            No payment records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="owner-dashboard-content">
        <div className="owner-welcome">
          <div>
            <h1>{activeMenu}</h1>
            <p>Manage your PG {activeMenu.toLowerCase()} here.</p>
          </div>
        </div>

        <div className="owner-panel-card owner-placeholder">
          <h2>{activeMenu} Management</h2>
          <p>This section will be developed next.</p>
        </div>
      </div>
    );
  };

  return (
    <div className="owner-layout">
      {sidebarOpen && (
        <div
          className="owner-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside className={`owner-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="owner-logo">
          <div className="owner-logo-icon">
            <BedDouble size={25} />
          </div>

          <div>
            <h2>StayEase</h2>
            <span>PG MANAGEMENT</span>
          </div>

          <button
            className="owner-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="owner-sidebar-label">MAIN MENU</div>

        <nav className="owner-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`owner-menu-item ${
                  activeMenu === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActiveMenu(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="owner-sidebar-bottom">
          <div className="owner-admin-card">
            <div className="owner-admin-avatar">O</div>
            <div>
              <strong>Owner Account</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="owner-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="owner-main">
        <header className="owner-navbar">
          <div className="owner-navbar-left">
            <button
              className="owner-menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h3>{activeMenu}</h3>
              <p>Home / {activeMenu}</p>
            </div>
          </div>

          <div className="owner-navbar-right">
            <button className="owner-notification">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="owner-navbar-profile">
              <div className="owner-navbar-avatar">O</div>
              <div>
                <strong>Owner</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <section className="owner-main-body">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}

export default OwnerDashboard;