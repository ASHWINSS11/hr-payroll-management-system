
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, UserRound, LockKeyhole, Eye, EyeOff,
  CalendarCheck, Wallet, ChartNoAxesCombined,
  ArrowRight, ShieldCheck
} from "lucide-react";
import api from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("EMPLOYEE");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        username,
        password
      });

      const user = response.data;

      if (
        selectedRole === "ADMIN" && user.role !== "ADMIN"
      ) {
        setError("This account does not have Admin access.");
        return;
      }

      if (
        selectedRole === "EMPLOYEE" && user.role === "ADMIN"
      ) {
        setError("Please select Admin Login for this account.");
        return;
      }

      sessionStorage.setItem("token", user.token);
      sessionStorage.setItem("username", user.username);
      sessionStorage.setItem("role", user.role);
      sessionStorage.setItem("employeeId", user.employeeId);

      onLogin(user);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">

      <section className="glass-info">
        <div className="brand-logo">
          <div className="brand-icon">
            <Users size={38} />
          </div>
          <div>
            <h1>HR Payroll <span>System</span></h1>
            <p>MANAGE · EMPOWER · GROW</p>
          </div>
        </div>

        <div className="info-content">
          <span className="eyebrow">WORKFORCE MANAGEMENT</span>
          <h2>Smarter HR.<br />
            Happier <span>Workplace.</span>
          </h2>
          <p>
            Streamline your HR processes, manage payroll
            and build a better workplace together.
          </p>
        </div>

        <div className="feature-list">
          <div className="feature-item">
            <Users />
            <span>Employee Management</span>
          </div>
          <div className="feature-item">
            <CalendarCheck />
            <span>Attendance & Leave</span>
          </div>
          <div className="feature-item">
            <Wallet />
            <span>Payroll & Payslips</span>
          </div>
          <div className="feature-item">
            <ChartNoAxesCombined />
            <span>Reports & Analytics</span>
          </div>
        </div>

        <div className="info-footer">
          <span>PEOPLE · PROCESS · PROGRESS</span>
          <span>VERSION 1.0</span>
        </div>
      </section>

      <section className="glass-login">
        <div className="login-heading">
          <div className="login-brand-icon">
            <Users size={39} />
          </div>
          <h2>HR Payroll System</h2>
          <p>Sign in to continue to your account</p>
        </div>

        <div className="role-switch">
          <button
            type="button"
            className={selectedRole === "EMPLOYEE" ? "selected" : ""}
            onClick={() => {
              setSelectedRole("EMPLOYEE");
              setError("");
            }}
          >
            <UserRound size={18} />
            Employee
          </button>

          <button
            type="button"
            className={selectedRole === "ADMIN" ? "selected" : ""}
            onClick={() => {
              setSelectedRole("ADMIN");
              setError("");
            }}
          >
            <ShieldCheck size={18} />
            Admin
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-field">
            <UserRound size={20} />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="input-field">
            <LockKeyhole size={20} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="eye-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="security-note">
          <ShieldCheck size={17} />
          <span>Secure access · Your data is safe with us</span>
        </div>

        <div className="login-bottom">
          HR & Payroll Management System
        </div>
      </section>

    </div>
  );
}

export default Login;
