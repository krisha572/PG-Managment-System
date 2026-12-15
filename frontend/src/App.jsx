import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// PUBLIC PAGES
import Home from "./pages/Home";
import About from "./pages/About";
import Rooms from "./pages/Rooms";
import Facilities from "./pages/Facilities";
import Contact from "./pages/Contact";

// LOGIN AND REGISTER
import UserLoging from "./pages/UserLoging";
import OwnerLoging from "./pages/OwnerLoging";
import SuperAdminLogin from "./pages/SuperAdminLogin";
import Register from "./pages/Register";

// USER PANEL
import UserDashboard from "./pages/UserDashboard";

// OWNER PANEL
import OwnerDashboard from "./pages/OwnerDashboard";

// SUPER ADMIN PANEL
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import OwnerManagement from "./pages/OwnerManagementPage";
import PGManagement from "./pages/PGManagement";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

// USER PROTECTED ROUTE
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "User") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// OWNER PROTECTED ROUTE
function OwnerProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "Owner") {
    return <Navigate to="/owner-login" replace />;
  }

  return children;
}

// SUPER ADMIN PROTECTED ROUTE
function SuperAdminProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "SuperAdmin") {
    return <Navigate to="/super-admin-login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC WEBSITE */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/facilities" element={<Facilities />} />
        <Route path="/contact" element={<Contact />} />

        {/* LOGIN AND REGISTER */}
        <Route path="/login" element={<UserLoging />} />
        <Route path="/owner-login" element={<OwnerLoging />} />
        <Route
          path="/super-admin-login"
          element={<SuperAdminLogin />}
        />
        <Route path="/register" element={<Register />} />

        {/* USER DASHBOARD */}
        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* OWNER DASHBOARD */}
        <Route
          path="/owner-dashboard"
          element={
            <OwnerProtectedRoute>
              <OwnerDashboard />
            </OwnerProtectedRoute>
          }
        />

        {/* SUPER ADMIN DASHBOARD */}
        <Route
          path="/super-admin-dashboard"
          element={
            <SuperAdminProtectedRoute>
              <SuperAdminDashboard />
            </SuperAdminProtectedRoute>
          }
        />

        {/* OWNER MANAGEMENT */}
        <Route
          path="/owner-management"
          element={
            <SuperAdminProtectedRoute>
              <OwnerManagement />
            </SuperAdminProtectedRoute>
          }
        />

        {/* PG MANAGEMENT */}
        <Route
          path="/pg-management"
          element={
            <SuperAdminProtectedRoute>
              <PGManagement />
            </SuperAdminProtectedRoute>
          }
        />

        {/* REPORTS */}
        <Route
          path="/reports"
          element={
            <SuperAdminProtectedRoute>
              <Reports />
            </SuperAdminProtectedRoute>
          }
        />

        {/* SETTINGS */}
        <Route
          path="/settings"
          element={
            <SuperAdminProtectedRoute>
              <Settings />
            </SuperAdminProtectedRoute>
          }
        />

        {/* OLD DASHBOARD URL */}
        <Route
          path="/dashboard"
          element={<Navigate to="/user-dashboard" replace />}
        />

        {/* WRONG URL */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;