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
import Register from "./pages/Register";

// USER PANEL
import UserDashboard from "./pages/UserDashboard";

// OWNER PANEL
import OwnerDashboard from "./pages/OwnerDashboard";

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