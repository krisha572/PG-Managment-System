import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Building2,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import API from "../api";
import "./SuperAdminDashboard.css";

function SuperAdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    verifySuperAdmin();
  }, []);

  const verifySuperAdmin = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/super-admin/me");

      if (response.data.success) {
        setAdmin(response.data.user);
      } else {
        navigate("/super-admin-login");
      }
    } catch (err) {
      console.error("SUPER ADMIN VERIFY ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Super Admin verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("LOGOUT ERROR:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("refreshToken");

      navigate("/super-admin-login", { replace: true });
    }
  };

  const openOwnerManagement = () => {
    navigate("/owner-management");
  };

  const openPGManagement = () => {
    navigate("/pg-management");
  };

  if (loading) {
    return (
      <div className="super-admin-loading">
        <RefreshCw size={25} className="loading-icon" />
        <p>Loading Super Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="super-admin-loading">
        <p>{error}</p>
        <button onClick={verifySuperAdmin}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="super-admin-layout">

      {/* SIDEBAR */}

      <aside className="super-admin-sidebar">

        <div className="super-admin-brand">
          <ShieldCheck size={30} />
          <h2>StayEase PG</h2>
        </div>

        <p className="super-admin-menu-title">
          SUPER ADMIN MENU
        </p>

        <nav className="super-admin-nav">

          <button
            type="button"
            className="super-admin-menu-item active"
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="super-admin-menu-item"
            onClick={openOwnerManagement}
          >
            <Users size={19} />
            <span>Owner Management</span>
          </button>

          <button
            type="button"
            className="super-admin-menu-item"
            onClick={openPGManagement}
          >
            <Building2 size={19} />
            <span>PG Management</span>
          </button>

          <button
            type="button"
            className="super-admin-menu-item"
            onClick={() => navigate("/super-admin-dashboard")}
          >
            <BarChart3 size={19} />
            <span>Reports</span>
          </button>

          <button
            type="button"
            className="super-admin-menu-item"
            onClick={() => navigate("/super-admin-dashboard")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

        </nav>

        <div className="super-admin-user">
          <div className="super-admin-avatar">
            {admin?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>

          <div>
            <strong>{admin?.name || "Super Admin"}</strong>
            <p>Super Admin</p>
          </div>
        </div>

        <button
          type="button"
          className="super-admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </aside>

      {/* MAIN CONTENT */}

      <main className="super-admin-main">

        <div className="super-admin-welcome">
          <div>
            <h1>Super Admin Dashboard</h1>
            <p>
              Welcome back, {admin?.name || "Super Admin"}!
            </p>
          </div>
        </div>

        <div className="super-admin-cards">

          <button
            type="button"
            className="super-admin-card"
            onClick={openOwnerManagement}
          >
            <div className="super-admin-card-icon">
              <Users size={28} />
            </div>

            <h3>Owner Management</h3>
            <p>
              View and manage all registered PG owners.
            </p>

            <span>Open Management →</span>
          </button>

          <button
            type="button"
            className="super-admin-card"
            onClick={openPGManagement}
          >
            <div className="super-admin-card-icon">
              <Building2 size={28} />
            </div>

            <h3>PG Management</h3>
            <p>
              View all registered PG details and their status.
            </p>

            <span>Open Management →</span>
          </button>

          <button
            type="button"
            className="super-admin-card"
            onClick={() => navigate("/super-admin-dashboard")}
          >
            <div className="super-admin-card-icon">
              <BarChart3 size={28} />
            </div>

            <h3>Reports</h3>
            <p>
              Super Admin reports and management overview.
            </p>

            <span>Coming Soon</span>
          </button>

          <button
            type="button"
            className="super-admin-card"
            onClick={() => navigate("/super-admin-dashboard")}
          >
            <div className="super-admin-card-icon">
              <Settings size={28} />
            </div>

            <h3>Settings</h3>
            <p>
              Super Admin account settings.
            </p>

            <span>Coming Soon</span>
          </button>

        </div>

      </main>

    </div>
  );
}

export default SuperAdminDashboard;