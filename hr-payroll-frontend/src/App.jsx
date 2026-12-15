
import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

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

function App() {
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

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;
      case "Organization":
        return <Organization />;
      case "Employees":
        return <Employees />;
      case "Employee Details":
        return <EmployeeDetails />;
      case "Documents":
        return <EmployeeDocuments />;
      case "Attendance":
        return <Attendance />;
      case "Leave Management":
        return <LeaveManagement />;
      case "Salary Management":
        return <SalaryManagement />;
      case "Payroll":
        return <Payroll />;
      case "Payslips":
        return <Payslips />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="main-content">
        <Navbar activePage={activePage} />
        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
