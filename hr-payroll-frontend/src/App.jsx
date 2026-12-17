import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Organization from "./pages/Organization";
import Employees from "./pages/Employees";
import EmployeeDetails from "./pages/EmployeeDetails";
import EmployeeDocuments from "./pages/EmployeeDocuments";
import Attendance from "./pages/Attendance";
import LeaveManagement from "./pages/LeaveManagement";
import SalaryManagement from "./pages/SalaryManagement";
import Payroll from "./pages/Payroll";
import Payslips from "./pages/Payslips";
import UserManagement from "./pages/UserManagement";
import { getRoleHome, getRouteForLabel, getPageTitle, ROLES } from "./config/roleConfig";
import "./App.css";

const AUTH_KEYS = ["token", "username", "role", "employeeId"];

function clearSession() {
  AUTH_KEYS.forEach((key) => sessionStorage.removeItem(key));
}

function readSession() {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");
  if (!token || !ROLES.includes(role)) {
    clearSession();
    return null;
  }
  return {
    token,
    username: sessionStorage.getItem("username"),
    role,
    employeeId: sessionStorage.getItem("employeeId"),
  };
}

function DashboardLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname, user.role);

  return (
    <div className="app-container">
      <Sidebar
        role={user.role}
        currentPath={location.pathname}
        isOpen={sidebarOpen}
        onNavigate={() => setSidebarOpen(false)}
      />
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="main-content">
        <Navbar
          activePage={pageTitle}
          username={user.username}
          role={user.role}
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

function AppContent() {
  const [user, setUser] = useState(readSession);
  const navigate = useNavigate();

  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null);
      navigate("/login", { replace: true });
    };
    window.addEventListener("hr-session-expired", onSessionExpired);
    return () => window.removeEventListener("hr-session-expired", onSessionExpired);
  }, [navigate]);

  useEffect(() => {
    const onAppNavigation = (event) => {
      const target = String(event.detail || "");
      navigate(target.startsWith("/") ? target : getRouteForLabel(target, user?.role));
    };
    window.addEventListener("hr-navigate", onAppNavigation);
    return () => window.removeEventListener("hr-navigate", onAppNavigation);
  }, [navigate, user?.role]);

  const handleLogin = (userData) => {
    setUser(userData);
    navigate(getRoleHome(userData.role), { replace: true });
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigate("/login", { replace: true });
  };

  const guarded = (roles, element) => (
    <ProtectedRoute user={user} roles={roles}>{element}</ProtectedRoute>
  );

  return (
    <Routes>
      <Route path="/login" element={user
        ? <Navigate to={getRoleHome(user.role)} replace />
        : <Login onLogin={handleLogin} />} />
      <Route path="/" element={<Navigate to={getRoleHome(user?.role)} replace />} />
      <Route element={
        <ProtectedRoute user={user}>
          {user && <DashboardLayout user={user} onLogout={handleLogout} />}
        </ProtectedRoute>
      }>
        <Route path="/dashboard" element={guarded(ROLES, <Dashboard role={user?.role} username={user?.username} employeeId={user?.employeeId} />)} />
        <Route path="/organization/branches" element={guarded(["ADMIN", "HR_MANAGER"], <Organization key="branches" section="branches" role={user?.role} />)} />
        <Route path="/organization/departments" element={guarded(["ADMIN", "HR_MANAGER"], <Organization key="departments" section="departments" role={user?.role} />)} />
        <Route path="/organization/designations" element={guarded(["ADMIN", "HR_MANAGER"], <Organization key="designations" section="designations" role={user?.role} />)} />
        <Route path="/employees" element={guarded(["ADMIN", "HR_MANAGER"], <Employees role={user?.role} />)} />
        <Route path="/employee-details" element={guarded(["ADMIN", "HR_MANAGER", "EMPLOYEE"], <EmployeeDetails role={user?.role} />)} />
        <Route path="/documents" element={guarded(["ADMIN", "HR_MANAGER", "EMPLOYEE"], <EmployeeDocuments role={user?.role} />)} />
        <Route path="/attendance" element={guarded(["ADMIN", "HR_MANAGER", "EMPLOYEE"], <Attendance role={user?.role} />)} />
        <Route path="/leave" element={guarded(["ADMIN", "HR_MANAGER", "EMPLOYEE"], <LeaveManagement role={user?.role} />)} />
        <Route path="/salary-management" element={guarded(["ADMIN", "PAYROLL_MANAGER"], <SalaryManagement />)} />
        <Route path="/payroll" element={guarded(["ADMIN", "PAYROLL_MANAGER"], <Payroll role={user?.role} />)} />
        <Route path="/payslips" element={guarded(["ADMIN", "PAYROLL_MANAGER", "EMPLOYEE"], <Payslips role={user?.role} />)} />
        <Route path="/users" element={guarded(["ADMIN"], <UserManagement />)} />
      </Route>
      <Route path="*" element={<Navigate to={getRoleHome(user?.role)} replace />} />
    </Routes>
  );
}

function App() {
  return <BrowserRouter><AppContent /></BrowserRouter>;
}

export default App;
