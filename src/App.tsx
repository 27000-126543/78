import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Labs from "./pages/labs/Labs";
import Equipment from "./pages/equipment/Equipment";
import Chemicals from "./pages/chemicals/Chemicals";
import Safety from "./pages/safety/Safety";
import DataPage from "./pages/data/DataPage";
import Budget from "./pages/budget/Budget";
import UserAdmin from "./pages/admin/UserAdmin";
import RulesAdmin from "./pages/admin/RulesAdmin";
import Sidebar from "./components/layout/Sidebar";
import { useAuthStore } from "./store/useAuthStore";
import type { UserRole } from "./types";
import { useSafetyStore } from "./store/useSafetyStore";
import { useEquipmentStore } from "./store/useEquipmentStore";

function RequireAuth({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: UserRole[] }) {
  const { currentUser, hasPermission } = useAuthStore();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !hasPermission(allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { checkAndEscalate } = useSafetyStore();
  const { checkTimeout } = useEquipmentStore();

  useEffect(() => {
    const timer = setInterval(() => {
      checkAndEscalate();
      checkTimeout();
    }, 60000);
    return () => clearInterval(timer);
  }, [checkAndEscalate, checkTimeout]);

  if (location.pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-deep-500">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/labs"
            element={
              <RequireAuth allowedRoles={["student", "advisor", "labAdmin", "dean"]}>
                <Labs />
              </RequireAuth>
            }
          />
          <Route
            path="/equipment"
            element={
              <RequireAuth allowedRoles={["student", "advisor", "labAdmin", "dean"]}>
                <Equipment />
              </RequireAuth>
            }
          />
          <Route
            path="/chemicals"
            element={
              <RequireAuth>
                <Chemicals />
              </RequireAuth>
            }
          />
          <Route
            path="/safety"
            element={
              <RequireAuth allowedRoles={["labAdmin", "safetyOfficer", "dean"]}>
                <Safety />
              </RequireAuth>
            }
          />
          <Route
            path="/data"
            element={
              <RequireAuth allowedRoles={["student", "advisor", "dean"]}>
                <DataPage />
              </RequireAuth>
            }
          />
          <Route
            path="/budget"
            element={
              <RequireAuth allowedRoles={["advisor", "dean"]}>
                <Budget />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAuth allowedRoles={["dean"]}>
                <UserAdmin />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/rules"
            element={
              <RequireAuth allowedRoles={["dean", "labAdmin"]}>
                <RulesAdmin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
