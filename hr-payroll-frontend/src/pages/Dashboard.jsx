import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, Banknote, Building2, CalendarCheck, CalendarDays,
  FileText, RefreshCw, ShieldCheck, Sparkles, Users, Wallet,
} from "lucide-react";
import api from "../services/api";
import { ROLE_LABELS } from "../config/roleConfig";
import "./Dashboard.css";

const ENDPOINTS = {
  ADMIN: {
    employees: "/employees", departments: "/departments", attendance: "/attendance",
    leaves: "/leave-requests", payroll: "/payroll", payslips: "/payslips",
  },
  HR_MANAGER: {
    employees: "/employees", departments: "/departments", attendance: "/attendance",
    leaves: "/leave-requests",
  },
  PAYROLL_MANAGER: {
    payroll: "/payroll", payrollEmployees: "/employees/payroll-options",
    salaries: "/employee-salaries", payslips: "/payslips",
  },
  EMPLOYEE: {
    profile: "/employee-details/me", attendance: "/attendance/me",
    leaves: "/leave-requests/me", payslips: "/payslips/me",
  },
};

const ROLE_COPY = {
  ADMIN: { eyebrow: "ORGANIZATION OVERVIEW", title: "Your organization at a glance", description: "Review workforce activity and oversee HR and payroll operations." },
  HR_MANAGER: { eyebrow: "HR WORKSPACE", title: "People are your greatest strength.", description: "Manage employee records, organization structure, attendance and leave requests." },
  PAYROLL_MANAGER: { eyebrow: "PAYROLL WORKSPACE", title: "Keep payroll moving smoothly.", description: "Review payroll records, employee salary assignments and generated payslips." },
  EMPLOYEE: { eyebrow: "EMPLOYEE WORKSPACE", title: "Your work, all in one place.", description: "Review your profile, attendance, leave requests and payslips." },
};

const arrayValue = (value) => Array.isArray(value) ? value : [];
const displayName = (profile, username) => [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || username || "Employee";

function Dashboard({ role, username }) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  const formattedDate = today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const copy = ROLE_COPY[role] || ROLE_COPY.EMPLOYEE;

  const loadDashboard = useCallback(async () => {
    const entries = Object.entries(ENDPOINTS[role] || {});
    const results = await Promise.allSettled(entries.map(([, endpoint]) => api.get(endpoint)));
    const nextData = {};
    const failed = [];
    results.forEach((result, index) => {
      const [key] = entries[index];
      if (result.status === "fulfilled") {
        nextData[key] = key === "profile" ? result.value.data : arrayValue(result.value.data);
      } else {
        failed.push(key);
      }
    });
    setData(nextData);
    setErrors(failed);
    setLastUpdated(new Date());
    setLoading(false);
  }, [role]);

  useEffect(() => {
    let active = true;
    const entries = Object.entries(ENDPOINTS[role] || {});
    Promise.allSettled(entries.map(([, endpoint]) => api.get(endpoint))).then((results) => {
      if (!active) return;
      const nextData = {};
      const failed = [];
      results.forEach((result, index) => {
        const [key] = entries[index];
        if (result.status === "fulfilled") {
          nextData[key] = key === "profile" ? result.value.data : arrayValue(result.value.data);
        } else {
          failed.push(key);
        }
      });
      setData(nextData);
      setErrors(failed);
      setLastUpdated(new Date());
      setLoading(false);
    });
    return () => { active = false; };
  }, [role]);

  const attendance = arrayValue(data.attendance);
  const todayAttendance = useMemo(() => attendance.filter((item) => String(item.attendanceDate || "").slice(0, 10) === todayString), [attendance, todayString]);
  const presentCount = todayAttendance.filter((item) => String(item.attendanceStatus || "").toUpperCase() === "PRESENT").length;
  const absentCount = todayAttendance.filter((item) => String(item.attendanceStatus || "").toUpperCase() === "ABSENT").length;
  const attendancePercentage = todayAttendance.length ? Math.round((presentCount / todayAttendance.length) * 100) : 0;
  const payroll = arrayValue(data.payroll);
  const totalNetPayroll = payroll.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
  const leaves = arrayValue(data.leaves);
  const pendingLeaves = leaves.filter((item) => String(item.approvalStatus || "").toUpperCase() === "PENDING").length;
  const profile = data.profile;
  const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
  const actions = {
    ADMIN: [["Employees", "/employees", Users], ["Attendance", "/attendance", CalendarCheck], ["Payroll processing", "/payroll", Wallet], ["Payslips", "/payslips", FileText]],
    HR_MANAGER: [["Employees", "/employees", Users], ["Attendance", "/attendance", CalendarCheck], ["Leave management", "/leave", CalendarDays]],
    PAYROLL_MANAGER: [["Salary management", "/salary-management", Banknote], ["Payroll processing", "/payroll", Wallet], ["Payslips", "/payslips", FileText]],
    EMPLOYEE: [["My profile", "/employee-details", Users], ["My attendance", "/attendance", CalendarCheck], ["My leave", "/leave", CalendarDays], ["My payslips", "/payslips", FileText]],
  }[role] || [];

  const stat = (label, value, Icon, tone, note) => (
    <div className={`stat-card stat-${tone}`} key={label}>
      <div className="stat-top"><div className="stat-icon"><Icon size={21} /></div><span className="stat-caption">{note}</span></div>
      <h3>{loading ? "—" : value}</h3><p>{label}</p>
      <div className="stat-footer"><span><Activity size={14} /> {ROLE_LABELS[role]}</span><Icon size={38} className="stat-watermark" /></div>
    </div>
  );

  const stats = role === "ADMIN" ? [
    stat("Employees", arrayValue(data.employees).length, Users, "purple", "WORKFORCE"),
    stat("Departments", arrayValue(data.departments).length, Building2, "blue", "STRUCTURE"),
    stat("Pending leave requests", pendingLeaves, CalendarDays, "green", "LEAVE"),
    stat("Payroll records", payroll.length, Wallet, "orange", "PAYROLL"),
  ] : role === "HR_MANAGER" ? [
    stat("Employees", arrayValue(data.employees).length, Users, "purple", "WORKFORCE"),
    stat("Departments", arrayValue(data.departments).length, Building2, "blue", "STRUCTURE"),
    stat("Present today", presentCount, CalendarCheck, "green", "ATTENDANCE"),
    stat("Pending leave requests", pendingLeaves, CalendarDays, "orange", "LEAVE"),
  ] : role === "PAYROLL_MANAGER" ? [
    stat("Payroll records", payroll.length, Wallet, "purple", "PAYROLL"),
    stat("Employee payroll options", arrayValue(data.payrollEmployees).length, Users, "blue", "EMPLOYEES"),
    stat("Salary assignments", arrayValue(data.salaries).length, Banknote, "green", "SALARY"),
    stat("Generated payslips", arrayValue(data.payslips).length, FileText, "orange", "PAYSLIPS"),
  ] : [
    stat("Attendance records", attendance.length, CalendarCheck, "purple", "ATTENDANCE"),
    stat("Leave requests", leaves.length, CalendarDays, "blue", "LEAVE"),
    stat("Pending requests", pendingLeaves, Activity, "green", "STATUS"),
    stat("Available payslips", arrayValue(data.payslips).length, FileText, "orange", "PAYSLIPS"),
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><div className="dashboard-eyebrow"><span className="live-dot" />{copy.eyebrow}</div><h1>Dashboard<span>.</span></h1><p>{username ? `Welcome back, ${displayName(profile, username)}.` : copy.description}</p></div>
        <div className="header-actions"><div className="date-display"><CalendarDays size={17} /><span>{formattedDate}</span></div><button className="refresh-button" onClick={() => { setLoading(true); void loadDashboard(); }} title="Refresh dashboard" aria-label="Refresh dashboard" disabled={loading}><RefreshCw size={17} className={loading ? "refresh-spin" : ""} /></button></div>
      </div>

      {errors.length > 0 && <div className="error-message" role="status">Some dashboard information could not be loaded. Refresh to try again.</div>}

      <section className="dashboard-hero">
        <div className="hero-content"><div className="hero-tag"><Sparkles size={14} />{ROLE_LABELS[role]?.toUpperCase()} WORKSPACE</div><h2>{copy.title}</h2><p>{copy.description}</p><div className="hero-bottom"><div className="hero-status"><ShieldCheck size={17} />Role-authorized information</div><div className="hero-status"><Activity size={17} />Updated {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div></div></div>
        <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-orbit orbit-three" /><div className="hero-center"><Users size={52} strokeWidth={1.4} /></div></div><div className="hero-decoration">HR</div>
      </section>

      <div className="section-heading"><div><span className="section-label">OVERVIEW</span><h2>{role === "EMPLOYEE" ? "Your activity" : role === "PAYROLL_MANAGER" ? "Payroll operations" : "Workforce insights"}</h2></div><span className="updated-label">Live from your account</span></div>
      <section className="stats-grid">{stats}</section>

      <section className="dashboard-content-grid">
        {(role === "ADMIN" || role === "HR_MANAGER" || role === "EMPLOYEE") && <div className="dashboard-panel attendance-panel"><div className="panel-heading"><div><span className="section-label">DAILY TRACKING</span><h3>{role === "EMPLOYEE" ? "Your attendance" : "Attendance overview"}</h3></div><div className="panel-icon purple-icon"><CalendarCheck size={20} /></div></div><div className="attendance-main"><div className="attendance-ring" style={{ "--attendance-progress": `${attendancePercentage}%` }}><div className="ring-inner"><strong>{attendancePercentage}%</strong><span>Present</span></div></div><div className="attendance-description"><h4>{todayAttendance.length}</h4><p>Attendance records today</p><span className="attendance-date"><CalendarDays size={13} /> {todayString}</span></div></div><div className="attendance-legend"><div><span className="legend-dot present-dot" /><span>Present</span><strong>{presentCount}</strong></div><div><span className="legend-dot absent-dot" /><span>Absent</span><strong>{absentCount}</strong></div><div><span className="legend-dot leave-dot" /><span>Other</span><strong>{Math.max(0, todayAttendance.length - presentCount - absentCount)}</strong></div></div><div className="panel-note"><Activity size={15} />Based on attendance records received from the backend.</div></div>}

        {(role === "ADMIN" || role === "PAYROLL_MANAGER") && <div className="dashboard-panel payroll-panel"><div className="panel-heading"><div><span className="section-label">FINANCIAL OVERVIEW</span><h3>Payroll summary</h3></div><div className="panel-icon orange-icon"><Banknote size={20} /></div></div><div className="payroll-total"><span>Total recorded net payroll</span><h2>{loading ? "—" : money(totalNetPayroll)}</h2><div className="payroll-status"><span className="status-indicator" />{payroll.length} payroll records available</div></div><div className="payroll-list">{payroll.slice(-4).reverse().map((item) => <div className="payroll-row" key={item.payrollId}><div className="payroll-row-icon"><Wallet size={17} /></div><div className="payroll-row-info"><strong>{item.payrollMonth}/{item.payrollYear}</strong><span>Employee ID: {item.employeeId}</span></div><strong className="payroll-amount">{money(item.netSalary)}</strong></div>)}{!payroll.length && <div className="empty-state"><Wallet size={25} /><span>No payroll records available.</span></div>}</div></div>}

        {role === "EMPLOYEE" && <div className="dashboard-panel"><div className="panel-heading"><div><span className="section-label">YOUR PROFILE</span><h3>{displayName(profile, username)}</h3></div><div className="panel-icon blue-icon"><Users size={20} /></div></div><div className="payroll-list"><div className="payroll-row"><div className="payroll-row-icon"><Users size={17} /></div><div className="payroll-row-info"><strong>Employee ID</strong><span>{profile?.employeeId ?? "Profile details unavailable"}</span></div></div><div className="payroll-row"><div className="payroll-row-icon"><CalendarDays size={17} /></div><div className="payroll-row-info"><strong>Date of birth</strong><span>{profile?.dateOfBirth || "Not provided"}</span></div></div><div className="payroll-row"><div className="payroll-row-icon"><ShieldCheck size={17} /></div><div className="payroll-row-info"><strong>Gender</strong><span>{profile?.gender || "Not provided"}</span></div></div></div></div>}

        <div className="dashboard-panel actions-panel"><div className="panel-heading"><div><span className="section-label">SHORTCUTS</span><h3>Quick actions</h3></div><div className="panel-icon green-icon"><ArrowRight size={20} /></div></div><div className="quick-actions-list">{actions.map(([label, path, Icon]) => <button className="quick-action" key={path} onClick={() => window.dispatchEvent(new CustomEvent("hr-navigate", { detail: path }))}><div className="quick-action-icon action-blue"><Icon size={19} /></div><div><strong>{label}</strong><span>Open {label.toLowerCase()}</span></div><ArrowRight size={17} /></button>)}</div></div>
      </section>

      {role === "EMPLOYEE" && leaves.length > 0 && <section className="dashboard-panel employee-leave-panel"><div className="panel-heading"><div><span className="section-label">LEAVE ACTIVITY</span><h3>Recent leave requests</h3></div><div className="panel-icon green-icon"><CalendarDays size={20} /></div></div><div className="payroll-list">{leaves.slice(-4).reverse().map((item) => <div className="payroll-row" key={item.leaveRequestId}><div className="payroll-row-icon"><CalendarDays size={17} /></div><div className="payroll-row-info"><strong>{item.startDate} – {item.endDate}</strong><span>{item.reason}</span></div><strong className="payroll-amount">{item.approvalStatus}</strong></div>)}</div></section>}

      <footer className="dashboard-footer"><div><span className="footer-mark"><Sparkles size={15} /></span><strong>HR<span>PAYROLL</span></strong><span className="footer-divider">/</span><span>Secure workforce management.</span></div><span>{ROLE_LABELS[role]} workspace · 2026</span></footer>
    </div>
  );
}

export default Dashboard;
