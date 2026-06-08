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
import ProtectedRoute from "./components/RequireAuth";
import { useSafetyStore } from "./store/useSafetyStore";
import { useEquipmentStore } from "./store/useEquipmentStore";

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
              <ProtectedRoute allowedRoles={["student", "advisor", "labAdmin", "safetyOfficer", "dean"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/labs"
            element={
              <ProtectedRoute allowedRoles={["student", "advisor", "labAdmin", "safetyOfficer", "dean"]}>
                <Labs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/equipment"
            element={
              <ProtectedRoute allowedRoles={["student", "advisor", "labAdmin", "dean"]}>
                <Equipment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chemicals"
            element={
              <ProtectedRoute allowedRoles={["advisor", "labAdmin", "dean"]}>
                <Chemicals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/safety"
            element={
              <ProtectedRoute allowedRoles={["labAdmin", "safetyOfficer", "dean"]}>
                <Safety />
              </ProtectedRoute>
            }
          />
          <Route
            path="/data"
            element={
              <ProtectedRoute allowedRoles={["student", "advisor", "dean"]}>
                <DataPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/budget"
            element={
              <ProtectedRoute allowedRoles={["advisor", "dean"]}>
                <Budget />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["dean"]}>
                <UserAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rules"
            element={
              <ProtectedRoute allowedRoles={["dean"]}>
                <RulesAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
