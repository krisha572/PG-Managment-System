import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  Users,
  ClipboardList,
  Wallet,
  BellRing,
  Wrench,
  Contact,
  Utensils,
  Megaphone,
  MessageSquare,
  ChartNoAxesCombined,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Plus,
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

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "PG Management", icon: Building2 },
  { name: "Rooms & Beds", icon: BedDouble },
  { name: "Students", icon: Users },
  { name: "Admissions", icon: ClipboardList },
  { name: "Payments & Rent", icon: Wallet },
  { name: "Rent Reminders", icon: BellRing },
  { name: "Complaints", icon: Wrench },
  { name: "Visitors", icon: Contact },
  { name: "Mess Management", icon: Utensils },
  { name: "Notices", icon: Megaphone },
  { name: "Contact Messages", icon: MessageSquare },
  { name: "Reports", icon: ChartNoAxesCombined },
  { name: "Notifications", icon: Bell },
  { name: "Settings & Profile", icon: Settings },
];

function OwnerDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [pgList, setPgList] = useState([]);
  const [selectedPG, setSelectedPG] = useState("");

  const [dashboardData, setDashboardData] = useState({
    rooms: [],
    students: [],
    payments: [],
    complaints: [],
  });

  const [loadingPGs, setLoadingPGs] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [error, setError] = useState("");

  // FETCH OWNER'S PG LIST
  const fetchPGs = useCallback(async () => {
    try {
      setLoadingPGs(true);
      setError("");

      const response = await API.get("/pgs/my-pgs");

      const list =
        response.data?.pgs ||
        response.data?.data ||
        [];

      setPgList(list);

      setSelectedPG((previous) => {
        if (previous && list.some((pg) => pg._id === previous)) {
          return previous;
        }

        return list[0]?._id || "";
      });
    } catch (err) {
      console.error("PG FETCH ERROR:", err);
      setError(
        err.response?.data?.message || "Unable to load your PGs."
      );
      setPgList([]);
      setSelectedPG("");
    } finally {
      setLoadingPGs(false);
    }
  }, []);

  // FETCH DATA FOR SELECTED PG
  const fetchDashboardData = useCallback(async () => {
    if (!selectedPG) {
      setDashboardData({
        rooms: [],
        students: [],
        payments: [],
        complaints: [],
      });
      return;
    }

    try {
      setLoadingDashboard(true);
      setError("");

      const requests = await Promise.allSettled([
        API.get(`/rooms?pgId=${selectedPG}`),
        API.get(`/users?pgId=${selectedPG}`),
        API.get(`/payments?pgId=${selectedPG}`),
        API.get(`/complaints?pgId=${selectedPG}`),
      ]);

      const getArray = (result, keys) => {
        if (result.status !== "fulfilled") {
          console.error("MODULE FETCH ERROR:", result.reason);
          return [];
        }

        const data = result.value.data;

        for (const key of keys) {
          if (Array.isArray(data?.[key])) {
            return data[key];
          }
        }

        return Array.isArray(data) ? data : [];
      };

      setDashboardData({
        rooms: getArray(requests[0], ["rooms", "data"]),
        students: getArray(requests[1], ["users", "students", "data"]),
        payments: getArray(requests[2], ["payments", "data"]),
        complaints: getArray(requests[3], ["complaints", "data"]),
      });
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError("Dashboard data could not be loaded.");
    } finally {
      setLoadingDashboard(false);
    }
  }, [selectedPG]);

  useEffect(() => {
    fetchPGs();
  }, [fetchPGs]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // SELECT PG
  const handlePGChange = (event) => {
    const pgId = event.target.value;
    setSelectedPG(pgId);
  };

  // REFRESH
  const handleRefresh = () => {
    fetchPGs();
    fetchDashboardData();
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/owner-login";
  };

  const selectedPGData = pgList.find(
    (pg) => pg._id === selectedPG
  );

  const totalRooms = dashboardData.rooms.length;

  const totalBeds = dashboardData.rooms.reduce(
    (sum, room) => sum + Number(room.totalBeds || 0),
    0
  );

  const occupiedBeds = dashboardData.rooms.reduce(
    (sum, room) => sum + Number(room.occupiedBeds || 0),
    0
  );

  const availableBeds = Math.max(totalBeds - occupiedBeds, 0);

  const occupancy = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  const paidPayments = dashboardData.payments.filter(
    (payment) => payment.status === "Paid"
  );

  const pendingPayments = dashboardData.payments.filter(
    (payment) => payment.status === "Pending"
  );

  const totalCollection = paidPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const openComplaints = dashboardData.complaints.filter(
    (complaint) =>
      complaint.status !== "Resolved"
  ).length;

  const stats = [
    {
      title: "Total Rooms",
      value: totalRooms,
      icon: Building2,
      color: "purple",
    },
    {
      title: "Total Beds",
      value: totalBeds,
      icon: BedDouble,
      color: "blue",
    },
    {
      title: "Occupied Beds",
      value: occupiedBeds,
      icon: Users,
      color: "green",
    },
    {
      title: "Available Beds",
      value: availableBeds,
      icon: BedDouble,
      color: "orange",
    },
    {
      title: "Students",
      value: dashboardData.students.length,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Collection",
      value: `₹${totalCollection.toLocaleString("en-IN")}`,
      icon: Wallet,
      color: "green",
    },
    {
      title: "Pending Payments",
      value: pendingPayments.length,
      icon: BellRing,
      color: "orange",
    },
    {
      title: "Open Complaints",
      value: openComplaints,
      icon: MessageSquare,
      color: "red",
    },
  ];

  // PLACEHOLDER FOR MODULES NOT YET CONNECTED
  const renderComingSoon = (title) => (
    <div className="owner-empty-state">
      <ClipboardList />
      <h3>{title}</h3>
      <p>
        This module will be connected with the selected PG.
        <br />
        Please complete its backend and database integration.
      </p>
    </div>
  );

  // MODULE CONTENT
  const renderModule = () => {
    if (activeMenu === "Dashboard") {
      return (
        <>
          <div className="owner-welcome-section">
            <h2>Welcome to StayEase PG</h2>
            <p>
              Manage your selected PG and monitor its activities.
            </p>
          </div>

          {!selectedPG ? (
            <div className="owner-empty-state">
              <Building2 />
              <h3>No PG Selected</h3>
              <p>
                First create a PG in PG Management.
                Then select it to manage its data.
              </p>
              <button
                className="owner-primary-btn"
                onClick={() => setActiveMenu("PG Management")}
              >
                <Plus size={17} />
                Create PG
              </button>
            </div>
          ) : (
            <>
              {loadingDashboard ? (
                <div className="owner-loading">
                  Loading selected PG data...
                </div>
              ) : (
                <>
                  <div className="owner-stats-grid">
                    {stats.map((stat) => {
                      const Icon = stat.icon;

                      return (
                        <div
                          className={`owner-stat-card ${stat.color}`}
                          key={stat.title}
                        >
                          <div className="owner-stat-icon">
                            <Icon />
                          </div>

                          <div className="owner-stat-info">
                            <p>{stat.title}</p>
                            <h3>{stat.value}</h3>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="owner-dashboard-grid">
                    <div className="owner-panel-card">
                      <h3>Room Occupancy</h3>

                      <div className="owner-occupancy-info">
                        <span>Occupied Beds</span>
                        <strong>{occupancy}%</strong>
                      </div>

                      <div className="owner-progress-track">
                        <div
                          className="owner-progress-bar"
                          style={{ width: `${occupancy}%` }}
                        />
                      </div>

                      <p>
                        {occupiedBeds} occupied out of {totalBeds} beds
                      </p>
                    </div>

                    <div className="owner-panel-card">
                      <h3>Selected PG</h3>
                      <p>
                        <strong>
                          {selectedPGData?.pgName || "Selected PG"}
                        </strong>
                      </p>
                      <p>
                        {selectedPGData?.city || ""}
                        {selectedPGData?.state
                          ? `, ${selectedPGData.state}`
                          : ""}
                      </p>
                      <p>
                        Students: {dashboardData.students.length}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </>
      );
    }

    if (activeMenu === "PG Management") {
      return <OwnerPGManagement />;
    }

    if (!selectedPG) {
      return (
        <div className="owner-empty-state">
          <Building2 />
          <h3>Select a PG First</h3>
          <p>
            Please create or select a PG before opening this module.
          </p>
        </div>
      );
    }

    switch (activeMenu) {
      case "Rooms & Beds":
        return (
          <OwnerRooms
            selectedPG={selectedPG}
            onPGChange={setSelectedPG}
          />
        );

      case "Students":
        return <OwnerUsers selectedPG={selectedPG} />;

      case "Payments & Rent":
        return <OwnerPayments selectedPG={selectedPG} />;

      case "Complaints":
        return <OwnerComplaints selectedPG={selectedPG} />;

      case "Contact Messages":
        return <OwnerContactMessages selectedPG={selectedPG} />;

      case "Notifications":
        return <OwnerNotifications selectedPG={selectedPG} />;

      case "Reports":
        return <OwnerReports selectedPG={selectedPG} />;

      case "Settings & Profile":
        return <OwnerProfile selectedPG={selectedPG} />;

      case "Admissions":
      case "Rent Reminders":
      case "Visitors":
      case "Mess Management":
      case "Notices":
        return renderComingSoon(activeMenu);

      default:
        return renderComingSoon(activeMenu);
    }
  };

  return (
    <div className="owner-dashboard">
      {sidebarOpen && (
        <div
          className="owner-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`owner-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="owner-sidebar-header">
          <div className="owner-logo">
            StayEase <span>PG</span>
          </div>

          <button
            className="owner-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <nav className="owner-sidebar-menu">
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
                <Icon />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="owner-sidebar-footer">
          <button
            className="owner-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <main className="owner-main">
        <header className="owner-topbar">
          <div className="owner-topbar-left">
            <button
              className="owner-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <h1 className="owner-page-title">
              {activeMenu}
            </h1>
          </div>

          <div className="owner-topbar-right">
            {loadingPGs ? (
              <span>Loading PGs...</span>
            ) : (
              <div className="owner-pg-selector">
                <label htmlFor="owner-pg-select">
                  Select Your PG
                </label>

                <select
                  id="owner-pg-select"
                  value={selectedPG}
                  onChange={handlePGChange}
                >
                  <option value="">Select PG</option>

                  {pgList.map((pg) => (
                    <option key={pg._id} value={pg._id}>
                      {pg.pgName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedPGData?.isPublished && (
              <span className="owner-pg-status">
                Published
              </span>
            )}

            <button
              className="owner-notification-btn"
              onClick={() => setActiveMenu("Notifications")}
              title="Notifications"
            >
              <Bell size={19} />
            </button>

            <button
              className="owner-notification-btn"
              onClick={handleRefresh}
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        <section className="owner-content">
          {error && (
            <div className="owner-error-message">
              {error}
            </div>
          )}

          {renderModule()}
        </section>
      </main>
    </div>
  );
}

export default OwnerDashboard;