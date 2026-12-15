import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  FileBarChart,
  Settings,
  LogOut,
  ShieldCheck,
  UserCircle,
  ArrowUpRight,
} from "lucide-react";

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

      {/* SIDEBAR */}
      <aside className="super-admin-sidebar">

        <div className="super-admin-brand">
          <ShieldCheck size={28} />
          <div>
            <h2>StayEase PG</h2>
            <p>Super Admin</p>
          </div>
        </div>

        <div className="super-admin-menu-title">
          MAIN MENU
        </div>

        <nav className="super-admin-nav">

          <button
            className="super-admin-menu-item active"
            onClick={() =>
              navigate("/super-admin-dashboard")
            }
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className="super-admin-menu-item"
            onClick={() => navigate("/owner-management")}
          >
            <Users size={19} />
            <span>Owner Management</span>
          </button>

          <button
            className="super-admin-menu-item"
            onClick={() =>
              alert("PG Management coming soon!")
            }
          >
            <Building2 size={19} />
            <span>PG Management</span>
          </button>

          <button
            className="super-admin-menu-item"
            onClick={() =>
              alert("Reports coming soon!")
            }
          >
            <FileBarChart size={19} />
            <span>Reports</span>
          </button>

          <button
            className="super-admin-menu-item"
            onClick={() =>
              alert("Settings coming soon!")
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

        </nav>

        <button
          className="super-admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="super-admin-main">

        {/* HEADER */}
        <header className="super-admin-header">
          <div>
            <h1>Super Admin Dashboard</h1>
            <p>Welcome back! Manage your StayEase PG system.</p>
          </div>

          <div className="super-admin-user">
            <div className="super-admin-avatar">
              <UserCircle size={25} />
            </div>

            <div>
              <h4>{admin.name}</h4>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        {/* WELCOME SECTION */}
        <section className="super-admin-welcome">
          <div>
            <h2>Welcome to StayEase PG</h2>
            <p>
              Manage owners and PG operations from one place.
            </p>
          </div>

          <ShieldCheck size={45} />
        </section>

        {/* DASHBOARD CARDS */}
        <section className="super-admin-cards">

          <div
            className="super-admin-card"
            onClick={() => navigate("/owner-management")}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                navigate("/owner-management");
              }
            }}
          >
            <div className="super-admin-card-icon">
              <Users size={25} />
            </div>

            <h3>Owner Management</h3>

            <p>View and manage registered PG owners.</p>

            <ArrowUpRight size={20} />
          </div>

          <div className="super-admin-card">
            <div className="super-admin-card-icon">
              <Building2 size={25} />
            </div>

            <h3>PG Management</h3>

            <p>Manage PG properties and information.</p>

            <ArrowUpRight size={20} />
          </div>

          <div className="super-admin-card">
            <div className="super-admin-card-icon">
              <FileBarChart size={25} />
            </div>

            <h3>Reports</h3>

            <p>View overall project reports.</p>

            <ArrowUpRight size={20} />
          </div>

        </section>

      </main>
    </div>
  );
}

export default SuperAdminDashboard;