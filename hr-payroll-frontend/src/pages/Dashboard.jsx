
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Building2,
  CalendarCheck,
  Wallet,
  UserPlus,
  FileText,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  TrendingUp,
  BriefcaseBusiness,
  CircleDollarSign,
  Activity,
  RefreshCw,
  Sparkles,
  CalendarDays,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import api from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const loadDashboard = async () => {
    setLoading(true);

    const results = await Promise.allSettled([
      api.get("/employees"),
      api.get("/departments"),
      api.get("/attendance"),
      api.get("/payroll"),
    ]);

    if (results[0].status === "fulfilled") {
      setEmployees(Array.isArray(results[0].value.data)
        ? results[0].value.data : []);
    }

    if (results[1].status === "fulfilled") {
      setDepartments(Array.isArray(results[1].value.data)
        ? results[1].value.data : []);
    }

    if (results[2].status === "fulfilled") {
      setAttendance(Array.isArray(results[2].value.data)
        ? results[2].value.data : []);
    }

    if (results[3].status === "fulfilled") {
      setPayroll(Array.isArray(results[3].value.data)
        ? results[3].value.data : []);
    }

    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const todayAttendance = useMemo(() => {
    return attendance.filter((item) => {
      const date = String(item.attendanceDate || "").slice(0, 10);
      return date === todayString;
    });
  }, [attendance, todayString]);

  const presentCount = todayAttendance.filter((item) =>
    String(item.attendancestatus || "").toUpperCase() === "PRESENT"
  ).length;

  const absentCount = todayAttendance.filter((item) =>
    String(item.attendancestatus || "").toUpperCase() === "ABSENT"
  ).length;

  const leaveCount = todayAttendance.filter((item) =>
    String(item.attendancestatus || "").toUpperCase() === "LEAVE"
  ).length;

  const latestEmployees = [...employees].reverse().slice(0, 5);

  const latestPayroll = [...payroll].reverse().slice(0, 4);

  const totalNetPayroll = payroll.reduce(
    (total, item) => total + Number(item.netSalary || 0),
    0
  );

  const attendancePercentage = todayAttendance.length
    ? Math.round((presentCount / todayAttendance.length) * 100)
    : 0;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getEmployeeName = (employee) => {
    return [
      employee.firstName || "",
      employee.lastName || "",
    ].join(" ").trim() || employee.employeeCode || "Employee";
  };

  const getInitials = (employee) => {
    const name = getEmployeeName(employee);
    return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  };

  return (
    <div className="dashboard-page">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            YOUR ORGANIZATION AT A GLANCE
          </div>
          <h1>Dashboard<span>.</span></h1>
          <p>Welcome back! Here's what's happening in your workplace.</p>
        </div>

        <div className="header-actions">
          <div className="date-display">
            <CalendarDays size={17} />
            <span>{formattedDate}</span>
          </div>
          <button
            className="refresh-button"
            onClick={loadDashboard}
            title="Refresh dashboard"
          >
            <RefreshCw size={17} className={loading ? "refresh-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-tag">
            <Sparkles size={14} />
            HR WORKSPACE
          </div>
          <h2>People are your<br />greatest <span>strength.</span></h2>
          <p>
            Manage your workforce, monitor attendance,
            and keep payroll operations running smoothly.
          </p>
          <div className="hero-bottom">
            <div className="hero-status">
              <ShieldCheck size={17} />
              Organization overview
            </div>
            <div className="hero-status">
              <Activity size={17} />
              System dashboard
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-orbit orbit-three"></div>
          <div className="hero-center">
            <Users size={52} strokeWidth={1.4} />
          </div>
          <div className="floating-icon floating-one">
            <BriefcaseBusiness size={21} />
          </div>
          <div className="floating-icon floating-two">
            <Wallet size={21} />
          </div>
          <div className="floating-icon floating-three">
            <CalendarCheck size={21} />
          </div>
        </div>

        <div className="hero-decoration">HR</div>
      </section>

      {/* KPI Cards */}
      <div className="section-heading">
        <div>
          <span className="section-label">OVERVIEW</span>
          <h2>Workforce insights</h2>
        </div>
        <span className="updated-label">
          Updated {lastUpdated.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      <section className="stats-grid">
        <div className="stat-card stat-purple">
          <div className="stat-top">
            <div className="stat-icon"><Users size={21} /></div>
            <span className="stat-caption">PEOPLE</span>
          </div>
          <h3>{loading ? "—" : employees.length}</h3>
          <p>Total employees</p>
          <div className="stat-footer">
            <span><TrendingUp size={14} /> Workforce</span>
            <Users size={38} className="stat-watermark" />
          </div>
        </div>

        <div className="stat-card stat-blue">
          <div className="stat-top">
            <div className="stat-icon"><Building2 size={21} /></div>
            <span className="stat-caption">STRUCTURE</span>
          </div>
          <h3>{loading ? "—" : departments.length}</h3>
          <p>Departments</p>
          <div className="stat-footer">
            <span><BriefcaseBusiness size={14} /> Organization</span>
            <Building2 size={38} className="stat-watermark" />
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-top">
            <div className="stat-icon"><CalendarCheck size={21} /></div>
            <span className="stat-caption">TODAY</span>
          </div>
          <h3>{loading ? "—" : presentCount}</h3>
          <p>Employees present</p>
          <div className="stat-footer">
            <span><Activity size={14} /> Attendance</span>
            <CalendarCheck size={38} className="stat-watermark" />
          </div>
        </div>

        <div className="stat-card stat-orange">
          <div className="stat-top">
            <div className="stat-icon"><Wallet size={21} /></div>
            <span className="stat-caption">PAYROLL</span>
          </div>
          <h3>{loading ? "—" : payroll.length}</h3>
          <p>Payroll records</p>
          <div className="stat-footer">
            <span><CircleDollarSign size={14} /> Generated</span>
            <Wallet size={38} className="stat-watermark" />
          </div>
        </div>
      </section>

      {/* Main Dashboard Grid */}
      <section className="dashboard-content-grid">

        {/* Attendance */}
        <div className="dashboard-panel attendance-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">DAILY TRACKING</span>
              <h3>Attendance overview</h3>
            </div>
            <div className="panel-icon purple-icon">
              <Clock3 size={20} />
            </div>
          </div>

          <div className="attendance-main">
            <div
              className="attendance-ring"
              style={{
                "--attendance-progress": `${attendancePercentage}%`,
              }}
            >
              <div className="ring-inner">
                <strong>{attendancePercentage}%</strong>
                <span>Present</span>
              </div>
            </div>

            <div className="attendance-description">
              <h4>{todayAttendance.length}</h4>
              <p>Attendance records today</p>
              <span className="attendance-date">
                <CalendarDays size={13} /> {todayString}
              </span>
            </div>
          </div>

          <div className="attendance-legend">
            <div>
              <span className="legend-dot present-dot"></span>
              <span>Present</span>
              <strong>{presentCount}</strong>
            </div>
            <div>
              <span className="legend-dot absent-dot"></span>
              <span>Absent</span>
              <strong>{absentCount}</strong>
            </div>
            <div>
              <span className="legend-dot leave-dot"></span>
              <span>Leave</span>
              <strong>{leaveCount}</strong>
            </div>
          </div>

          <div className="panel-note">
            <Activity size={15} />
            Based on attendance records received from the backend.
          </div>
        </div>

        {/* Payroll */}
        <div className="dashboard-panel payroll-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">FINANCIAL OVERVIEW</span>
              <h3>Payroll summary</h3>
            </div>
            <div className="panel-icon orange-icon">
              <CircleDollarSign size={20} />
            </div>
          </div>

          <div className="payroll-total">
            <span>Total recorded net payroll</span>
            <h2>{loading ? "—" : formatCurrency(totalNetPayroll)}</h2>
            <div className="payroll-status">
              <span className="status-indicator"></span>
              {payroll.length} payroll records available
            </div>
          </div>

          <div className="payroll-list">
            {latestPayroll.length > 0 ? latestPayroll.map((item) => (
              <div className="payroll-row" key={item.payrollId}>
                <div className="payroll-row-icon">
                  <Wallet size={17} />
                </div>
                <div className="payroll-row-info">
                  <strong>
                    {item.payrollMonth}/{item.payrollYear}
                  </strong>
                  <span>Employee ID: {item.employeeId}</span>
                </div>
                <strong className="payroll-amount">
                  {formatCurrency(Number(item.netSalary || 0))}
                </strong>
              </div>
            )) : (
              <div className="empty-state">
                <Wallet size={25} />
                <span>No payroll records available yet.</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Grid */}
      <section className="dashboard-content-grid bottom-grid">

        {/* Employees */}
        <div className="dashboard-panel employees-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">YOUR TEAM</span>
              <h3>Recent employees</h3>
            </div>
            <div className="panel-icon blue-icon">
              <Users size={20} />
            </div>
          </div>

          <div className="employee-table">
            <div className="employee-table-header">
              <span>EMPLOYEE</span>
              <span>DEPARTMENT</span>
              <span>STATUS</span>
            </div>

            {latestEmployees.length > 0 ? latestEmployees.map((employee) => (
              <div className="employee-table-row" key={employee.employeeId}>
                <div className="employee-person">
                  <div className="employee-avatar">
                    {getInitials(employee)}
                  </div>
                  <div>
                    <strong>{getEmployeeName(employee)}</strong>
                    <span>{employee.employeeCode || `ID ${employee.employeeId}`}</span>
                  </div>
                </div>
                <span className="employee-department">
                  {employee.departmentName || `Dept. ${employee.departmentId || "—"}`}
                </span>
                <span className="employee-status">
                  <i></i>
                  {employee.employmentStatus || "Registered"}
                </span>
              </div>
            )) : (
              <div className="empty-state">
                <Users size={25} />
                <span>No employee records available yet.</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="dashboard-panel actions-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">SHORTCUTS</span>
              <h3>Quick actions</h3>
            </div>
            <div className="panel-icon green-icon">
              <Zap size={20} />
            </div>
          </div>

          <div className="quick-actions-list">
            <button className="quick-action" onClick={() => window.dispatchEvent(new CustomEvent("hr-navigate", { detail: "Employees" }))}>
              <div className="quick-action-icon action-purple">
                <UserPlus size={19} />
              </div>
              <div>
                <strong>Add employee</strong>
                <span>Register a new team member</span>
              </div>
              <ChevronRight size={18} />
            </button>

            <button className="quick-action" onClick={() => window.dispatchEvent(new CustomEvent("hr-navigate", { detail: "Attendance" }))}>
              <div className="quick-action-icon action-blue">
                <CalendarCheck size={19} />
              </div>
              <div>
                <strong>Manage attendance</strong>
                <span>View employee attendance</span>
              </div>
              <ChevronRight size={18} />
            </button>

            <button className="quick-action" onClick={() => window.dispatchEvent(new CustomEvent("hr-navigate", { detail: "Payroll" }))}>
              <div className="quick-action-icon action-orange">
                <Wallet size={19} />
              </div>
              <div>
                <strong>Manage payroll</strong>
                <span>Generate monthly payroll</span>
              </div>
              <ChevronRight size={18} />
            </button>

            <button className="quick-action" onClick={() => window.dispatchEvent(new CustomEvent("hr-navigate", { detail: "Payslips" }))}>
              <div className="quick-action-icon action-green">
                <FileText size={19} />
              </div>
              <div>
                <strong>View payslips</strong>
                <span>Access generated payslips</span>
              </div>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <div>
          <span className="footer-mark"><Sparkles size={15} /></span>
          <strong>HR<span>CORE</span></strong>
          <span className="footer-divider">/</span>
          <span>Workforce management made smarter.</span>
        </div>
        <span>ERP Dashboard · 2026</span>
      </footer>

    </div>
  );
}

export default Dashboard;
