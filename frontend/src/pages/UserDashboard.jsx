import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  BedDouble,
  Wallet,
  MessageSquare,
  UserRound,
  Bell,
  Menu,
  X,
  CheckCircle,
  Receipt,
  LogOut,
} from "lucide-react";

import API from "../api";
import MyRoom from "./MyRoom";
import Payments from "./Payments";
import Complaints from "./Complaints";
import MyProfile from "./Myprofile";
import "./UserDashboard.css";

function UserDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [room, setRoom] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const userName = user?.name || "User";
  const firstLetter = userName.charAt(0).toUpperCase();

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Room", icon: BedDouble },
    { name: "Payments", icon: Wallet },
    { name: "Complaints", icon: MessageSquare },
    { name: "My Profile", icon: UserRound },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomRes, paymentRes] = await Promise.all([
          API.get("/users/my-room"),
          API.get("/payments/my"),
        ]);

        setRoom(roomRes.data.room || null);
        setPayments(paymentRes.data.payments || []);
      } catch (err) {
        console.error("Dashboard Error:", err);

        setError(
          err.response?.data?.message || "Unable to load data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const pendingPayments = payments.filter(
    (p) => p.status === "Pending"
  );

  const paidPayments = payments.filter(
    (p) => p.status === "Paid"
  );

  const pendingAmount = pendingPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  const paidAmount = paidPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // LOGOUT FUNCTION
  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  return (
    <div className="user-dashboard">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`user-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-logo">
          <div className="logo-icon">
            <BedDouble size={24} />
          </div>

          <div>
            <h2>StayManager</h2>
            <span>User Panel</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">MAIN MENU</p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  activeMenu === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActiveMenu(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="user-main">
        {/* NAVBAR */}
        <header className="user-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h3>{activeMenu}</h3>
            </div>
          </div>

          <div className="topbar-right">
            <button className="notification-btn">
              <Bell size={21} />
            </button>

            <div className="user-avatar">
              {firstLetter}
            </div>

            <div className="user-info">
              <h4>{userName}</h4>
              <span>Tenant</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <section className="user-content">
          {activeMenu === "Dashboard" ? (
            loading ? (
              <p>Loading dashboard...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <>
                {/* WELCOME */}
                <div className="welcome-section">
                  <div>
                    <h1>Welcome Back, {userName}!</h1>
                    <p>
                      Here's an overview of your accommodation.
                    </p>
                  </div>
                </div>

                {/* STAT CARDS */}
                <div className="user-stats-grid">
                  <div className="user-stat-card">
                    <div className="stat-icon blue">
                      <BedDouble size={23} />
                    </div>

                    <div>
                      <p>My Room</p>
                      <h2>
                        {room?.roomNumber || "Not Assigned"}
                      </h2>
                      <span>
                        {room?.roomType || "Contact PG Owner"}
                      </span>
                    </div>
                  </div>

                  <div className="user-stat-card">
                    <div className="stat-icon purple">
                      <Wallet size={23} />
                    </div>

                    <div>
                      <p>Pending Rent</p>
                      <h2>{formatCurrency(pendingAmount)}</h2>
                      <span>
                        {pendingPayments.length} Pending Payments
                      </span>
                    </div>
                  </div>

                  <div className="user-stat-card">
                    <div className="stat-icon green">
                      <CheckCircle size={23} />
                    </div>

                    <div>
                      <p>Total Paid</p>
                      <h2>{formatCurrency(paidAmount)}</h2>
                      <span>
                        {paidPayments.length} Successful Payments
                      </span>
                    </div>
                  </div>

                  <div className="user-stat-card">
                    <div className="stat-icon orange">
                      <MessageSquare size={23} />
                    </div>

                    <div>
                      <p>Complaints</p>
                      <h2>—</h2>
                      <span>Complaint tracking pending</span>
                    </div>
                  </div>
                </div>

                {/* ROOM DETAILS */}
                <div className="user-room-card">
                  <div className="user-section-heading">
                    <h2>My Room Details</h2>

                    <button
                      onClick={() => setActiveMenu("My Room")}
                    >
                      View Details
                    </button>
                  </div>

                  <div className="room-detail-grid">
                    <div>
                      <span>Room Number</span>
                      <h3>
                        {room?.roomNumber || "Not Assigned"}
                      </h3>
                    </div>

                    <div>
                      <span>Room Type</span>
                      <h3>
                        {room?.roomType || "Not Assigned"}
                      </h3>
                    </div>

                    <div>
                      <span>Monthly Rent</span>
                      <h3>
                        {room
                          ? formatCurrency(room.rentPerBed)
                          : "Not Assigned"}
                      </h3>
                    </div>

                    <div>
                      <span>Floor</span>
                      <h3>
                        {room?.floor ?? "Not Assigned"}
                      </h3>
                    </div>
                  </div>

                  <div className="room-status">
                    <CheckCircle size={17} />
                    {room
                      ? "Room Assigned"
                      : "Waiting for Room Assignment"}
                  </div>
                </div>

                {/* RECENT PAYMENTS */}
                <div className="user-activities">
                  <div className="user-section-heading">
                    <h2>Recent Payments</h2>

                    <button
                      onClick={() => setActiveMenu("Payments")}
                    >
                      View All
                    </button>
                  </div>

                  {payments.length === 0 ? (
                    <p>No payment records found.</p>
                  ) : (
                    payments.slice(0, 3).map((payment) => (
                      <div
                        className="activity-item"
                        key={payment._id}
                      >
                        <div className="activity-icon">
                          <Receipt size={19} />
                        </div>

                        <div>
                          <h4>
                            {payment.description || "Rent Payment"}
                          </h4>

                          <p>
                            {formatCurrency(payment.amount)} ·{" "}
                            {payment.status}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )
          ) : activeMenu === "My Room" ? (
            <MyRoom />
          ) : activeMenu === "Payments" ? (
            <Payments />
          ) : activeMenu === "Complaints" ? (
            <Complaints />
          ) : activeMenu === "My Profile" ? (
            <MyProfile />
          ) : null}
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;