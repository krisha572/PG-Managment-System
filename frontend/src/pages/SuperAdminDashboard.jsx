import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./SuperAdminDashboard.css";

function SuperAdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/super-admin-login", { replace: true });
          return;
        }

        const response = await API.get("/super-admin/me");

        if (response.data.user?.role !== "SuperAdmin") {
          throw new Error("Unauthorized access");
        }

        setAdmin(response.data.user);

        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/super-admin-login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error.message);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/super-admin-login", { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="super-admin-loading">
        Verifying Super Admin...
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="super-admin-dashboard">

      {/* Sidebar */}
      <aside className="super-admin-sidebar">

        <div className="super-admin-brand">
          <h2>StayEase PG</h2>
          <p>Super Admin</p>
        </div>

        <div className="super-admin-menu-title">
          MAIN MENU
        </div>

        <nav className="super-admin-nav">

          <div className="super-admin-menu-item active">
            <span>▦</span>
            Dashboard
          </div>

          <div className="super-admin-menu-item">
            <span>♙</span>
            Owner Management
          </div>

          <div className="super-admin-menu-item">
            <span>▣</span>
            PG Management
          </div>

          <div className="super-admin-menu-item">
            <span>▤</span>
            Reports
          </div>

          <div className="super-admin-menu-item">
            <span>⚙️</span>
            Settings
          </div>

        </nav>

        <button
          className="super-admin-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="super-admin-main">

        <header className="super-admin-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome, {admin.name}!</p>
          </div>

          <div className="super-admin-user">
            <div className="super-admin-avatar">
              {admin.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{admin.name}</strong>
              <small>Super Admin</small>
            </div>
          </div>
        </header>

        <section className="super-admin-welcome">
          <h2>Welcome to StayEase PG</h2>
          <p>
            Manage owners and PG operations from one place.
          </p>
        </section>

        <section className="super-admin-cards">

          <div className="super-admin-card">
            <div className="super-admin-card-icon">♙</div>
            <h3>Owner Management</h3>
            <p>Manage registered PG owners.</p>
          </div>

          <div className="super-admin-card">
            <div className="super-admin-card-icon">▣</div>
            <h3>PG Management</h3>
            <p>Manage PG properties.</p>
          </div>

          <div className="super-admin-card">
            <div className="super-admin-card-icon">▤</div>
            <h3>Reports</h3>
            <p>View overall project reports.</p>
          </div>

        </section>

      </main>
    </div>
  );
}

export default SuperAdminDashboard;