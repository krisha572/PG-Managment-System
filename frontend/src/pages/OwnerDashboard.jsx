import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BedDouble,
  Users,
  CreditCard,
  MessageSquare,
  Bell,
  BarChart3,
  UserCircle,
  Menu,
  X,
  LogOut,
  Building2,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api";

import OwnerRooms from "./OwnerRooms";
import OwnerUsers from "./OwnerUsers";
import OwnerPayments from "./OwnerPayments";
import OwnerComplaints from "./OwnerComplaints";
import OwnerNotifications from "./OwnerNotifications";
import OwnerReports from "./OwnerReports";
import OwnerProfile from "./OwnerProfile";

import "./OwnerDashboard.css";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Rooms", icon: BedDouble },
  { name: "Users", icon: Users },
  { name: "Payments", icon: CreditCard },
  { name: "Complaints", icon: MessageSquare },
  { name: "Notifications", icon: Bell },
  { name: "Reports", icon: BarChart3 },
  { name: "Profile", icon: UserCircle },
];

function OwnerDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState({
    rooms: 0,
    users: 0,
    payments: 0,
    complaints: 0,
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [roomsRes, usersRes, paymentsRes, complaintsRes] =
        await Promise.allSettled([
          API.get("/rooms"),
          API.get("/users"),
          API.get("/payments"),
          API.get("/complaints"),
        ]);

      const getData = (result) => {
        if (result.status !== "fulfilled") return [];

        const response = result.value.data;

        if (Array.isArray(response)) return response;

        return (
          response?.rooms ||
          response?.users ||
          response?.payments ||
          response?.complaints ||
          response?.data ||
          []
        );
      };

      setStats({
        rooms: getData(roomsRes).length,
        users: getData(usersRes).length,
        payments: getData(paymentsRes).length,
        complaints: getData(complaintsRes).length,
      });
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/owner-login");
  };

  const renderContent = () => {
    switch (activeMenu) {
      case "Rooms":
        return <OwnerRooms />;

      case "Users":
        return <OwnerUsers />;

      case "Payments":
        return <OwnerPayments />;

      case "Complaints":
        return <OwnerComplaints />;

      case "Notifications":
        return <OwnerNotifications />;

      case "Reports":
        return <OwnerReports />;

      case "Profile":
        return <OwnerProfile />;

      default:
        return (
          <div className="owner-dashboard-home">
            <div className="owner-welcome">
              <div>
                <h2>Welcome to StayEase PG</h2>
                <p>Manage your PG activities from one place.</p>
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

            <div className="owner-stats-grid">
              <div className="owner-stat-card">
                <div className="owner-stat-icon purple">
                  <BedDouble />
                </div>
                <div>
                  <p>Total Rooms</p>
                  <h2>{stats.rooms}</h2>
                </div>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-icon blue">
                  <Users />
                </div>
                <div>
                  <p>Total Students</p>
                  <h2>{stats.users}</h2>
                </div>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-icon green">
                  <CreditCard />
                </div>
                <div>
                  <p>Total Payments</p>
                  <h2>{stats.payments}</h2>
                </div>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-icon orange">
                  <MessageSquare />
                </div>
                <div>
                  <p>Total Complaints</p>
                  <h2>{stats.complaints}</h2>
                </div>
              </div>
            </div>

            <div className="owner-overview-card">
              <h3>Dashboard Overview</h3>
              <p>
                Welcome to your StayEase PG management system.
                Use the sidebar to manage rooms, students, payments,
                complaints and other activities.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="owner-dashboard">
      <aside className={`owner-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="owner-sidebar-header">
          <div className="owner-logo">
            <Building2 size={25} />
            <h2>StayEase PG</h2>
          </div>

          <button
            className="owner-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="owner-menu-label">MAIN MENU</p>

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
          <button className="owner-logout-btn" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="owner-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="owner-main">
        <header className="owner-topbar">
          <div className="owner-topbar-left">
            <button
              className="owner-mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <h3>{activeMenu}</h3>
              <p>StayEase PG Management</p>
            </div>
          </div>

          <div className="owner-topbar-profile">
            <UserCircle size={29} />
            <span>Owner</span>
          </div>
        </header>

        <section className="owner-content">
          {renderContent()}
        </section>
      </main>
    </div>
  );
}

export default OwnerDashboard;