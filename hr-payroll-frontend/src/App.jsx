
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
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

import "./App.css";

function AppContent() {
  const [user, setUser] = useState(() => {
    const token = sessionStorage.getItem("token");

    if (!token) return null;

    return {
      token,
      username: sessionStorage.getItem("username"),
      role: sessionStorage.getItem("role"),
      employeeId: sessionStorage.getItem("employeeId")
    };
  });

  const [activePage, setActivePage] = useState("Dashboard");

  useEffect(() => {
    const handleNavigation = (event) => {
      setActivePage(event.detail);
    };

    window.addEventListener("hr-navigate", handleNavigation);

    return () => {
      window.removeEventListener("hr-navigate", handleNavigation);
    };
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    setActivePage("Dashboard");
  };

  const rolePages = {
    ADMIN: [
      "Dashboard", "Organization", "Employees", "Employee Details",
      "Documents", "Attendance", "Leave Management",
      "Salary Management", "Payroll", "Payslips"
    ],
    HR_MANAGER: [
      "Dashboard", "Organization", "Employees", "Employee Details",
      "Documents", "Attendance", "Leave Management"
    ],
    PAYROLL_MANAGER: [
      "Dashboard", "Salary Management", "Payroll", "Payslips"
    ],
    EMPLOYEE: [
      "Dashboard", "Attendance", "Leave Management", "Payslips"
    ]
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard": return <Dashboard />;
      case "Organization": return <Organization />;
      case "Employees": return <Employees />;
      case "Employee Details": return <EmployeeDetails />;
      case "Documents": return <EmployeeDocuments />;
      case "Attendance": return <Attendance />;
      case "Leave Management": return <LeaveManagement />;
      case "Salary Management": return <SalaryManagement />;
      case "Payroll": return <Payroll />;
      case "Payslips": return <Payslips />;
      default: return <Dashboard />;
    }
  };

  const allowedPages = rolePages[user?.role] || [];

  useEffect(() => {
    if (user && !allowedPages.includes(activePage)) {
      setActivePage("Dashboard");
    }
  }, [user, activePage]);

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        role={user.role}
      />

      <div className="main-content">
        <Navbar
          activePage={activePage}
          username={user.username}
          role={user.role}
          onLogout={handleLogout}
        />

        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<AppContent />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
