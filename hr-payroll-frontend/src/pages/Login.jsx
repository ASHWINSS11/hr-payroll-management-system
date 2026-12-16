import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import api from "../services/api";
import { ROLES } from "../config/roleConfig";
import "./Login.css";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { username, password });
      const user = response.data;
      if (!user?.token || !ROLES.includes(user.role)) {
        setError("The server returned an invalid account session.");
        return;
      }

      sessionStorage.setItem("token", user.token);
      sessionStorage.setItem("username", user.username);
      sessionStorage.setItem("role", user.role);
      if (user.employeeId == null) sessionStorage.removeItem("employeeId");
      else sessionStorage.setItem("employeeId", String(user.employeeId));
      onLogin(user);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to sign in. Check your username and password, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <section className="login-brand-panel" aria-label="HR Payroll System">
        <div className="login-brand-top">
          <div className="login-logo-mark"><Users size={23} /></div>
          <div><strong>HR Payroll</strong><span>MANAGEMENT SYSTEM</span></div>
        </div>

        <div className="login-building-art" aria-hidden="true">
          <svg viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="buildingFill" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#b9d9f6" stopOpacity=".21" />
                <stop offset="1" stopColor="#91b9e4" stopOpacity=".06" />
              </linearGradient>
            </defs>
            <path d="M65 560V214l152-89v435H65Z" fill="url(#buildingFill)" stroke="#d6e8fa" strokeOpacity=".32" />
            <path d="M217 560V75h216v485H217Z" fill="url(#buildingFill)" stroke="#d6e8fa" strokeOpacity=".38" />
            <path d="M433 560V172l107 61v327H433Z" fill="url(#buildingFill)" stroke="#d6e8fa" strokeOpacity=".28" />
            <path d="M202 76h246M228 61h194" stroke="#e8f3fd" strokeOpacity=".34" strokeWidth="3" />
            {Array.from({ length: 5 }, (_, row) => Array.from({ length: 3 }, (_, col) => (
              <rect key={`a-${row}-${col}`} x={88 + col * 43} y={245 + row * 55} width="24" height="30" rx="2" fill="#b7d9f8" fillOpacity=".25" />
            )))}
            {Array.from({ length: 7 }, (_, row) => Array.from({ length: 4 }, (_, col) => (
              <rect key={`b-${row}-${col}`} x={241 + col * 45} y={109 + row * 57} width="25" height="33" rx="2" fill="#d4e8fb" fillOpacity=".29" />
            )))}
            {Array.from({ length: 5 }, (_, row) => Array.from({ length: 2 }, (_, col) => (
              <rect key={`c-${row}-${col}`} x={455 + col * 43} y={207 + row * 62} width="23" height="35" rx="2" fill="#c7e1fa" fillOpacity=".2" />
            )))}
            <path d="M0 500h600M0 530h600" stroke="#e2effc" strokeOpacity=".13" />
          </svg>
        </div>

        <div className="login-brand-copy">
          <span className="login-kicker">PEOPLE-FIRST WORKFORCE PLATFORM</span>
          <h1>Modern HR Solutions<br />for a Better Tomorrow</h1>
          <p>Securely connect people, attendance, and payroll operations in one trusted workspace.</p>
          <div className="login-feature-grid">
            <div><Users /><span>Employee Management</span></div>
            <div><CalendarCheck /><span>Attendance Tracking</span></div>
            <div><Wallet /><span>Payroll Processing</span></div>
            <div><Activity /><span>Analytics &amp; Reports</span></div>
          </div>
        </div>

        <div className="login-brand-footer">
          <span>Empowering People. Building Success.</span>
          <span>HRP / 01</span>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <div className="login-card-icon"><LockKeyhole size={22} /></div>
          <span className="login-kicker login-kicker-light">YOUR SECURE WORKSPACE</span>
          <h2>Welcome Back</h2>
          <p className="login-subtitle">Sign in to your HR Payroll account</p>

          <form onSubmit={handleLogin}>
            <label className="login-field-label" htmlFor="login-username">Email or username</label>
            <input
              id="login-username"
              className="login-text-input"
              type="text"
              placeholder="Enter your email or username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />

            <label className="login-field-label" htmlFor="login-password">Password</label>
            <div className="login-password-field">
              <input
                id="login-password"
                className="login-text-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="login-eye-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-security-note"><ShieldCheck size={17} /> Secure Login · Protected access</div>
          <div className="login-card-footer">
            <BadgeCheck size={15} /> HR &amp; Payroll Management System <span>Version 1.0</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
