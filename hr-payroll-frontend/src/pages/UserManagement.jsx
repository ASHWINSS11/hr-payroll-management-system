import { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, RefreshCw, ShieldCheck, Users, UserX } from "lucide-react";
import api from "../services/api";
import { ROLE_LABELS, ROLES } from "../config/roleConfig";
import "./UserManagement.css";

const EMPTY_FORM = { employeeId: "", username: "", password: "", role: "EMPLOYEE" };

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deactivatingId, setDeactivatingId] = useState(null);
  const currentUsername = sessionStorage.getItem("username");

  const loadData = useCallback(async () => {
    try {
      const [usersResponse, employeesResponse] = await Promise.all([
        api.get("/users"),
        api.get("/employees"),
      ]);
      setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
      setEmployees(Array.isArray(employeesResponse.data) ? employeesResponse.data : []);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load user accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/users"), api.get("/employees")])
      .then(([usersResponse, employeesResponse]) => {
        if (!active) return;
        setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
        setEmployees(Array.isArray(employeesResponse.data) ? employeesResponse.data : []);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load user accounts.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await api.post("/users", {
        employeeId: Number(form.employeeId),
        username: form.username.trim(),
        password: form.password,
        role: form.role,
      });
      setForm(EMPTY_FORM);
      setSuccess("User account created successfully.");
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create the user account.");
    } finally {
      setSaving(false);
    }
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find((item) => Number(item.employeeId) === Number(employeeId));
    return employee ? `${employee.firstName} ${employee.lastName || ""}`.trim() : `Employee #${employeeId}`;
  };

  const handleDeactivate = async (user) => {
    if (!window.confirm(`Deactivate the ${user.role} account “${user.username}”? The employee and payroll history will be retained.`)) return;
    setError("");
    setSuccess("");
    setDeactivatingId(user.userId);
    try {
      await api.patch(`/users/${user.userId}/deactivate`);
      setSuccess(`Account ${user.username} deactivated.`);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to deactivate this account.");
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div className="user-management-page">
      <div className="user-management-header">
        <div>
          <span className="user-management-eyebrow"><ShieldCheck size={15} /> ACCESS CONTROL</span>
          <h1>User Management</h1>
          <p>Create accounts for existing employees and assign one of the backend-supported roles.</p>
        </div>
        <button className="user-management-refresh" onClick={() => { setLoading(true); setError(""); void loadData(); }} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="user-management-alert error" role="alert">{error}</div>}
      {success && <div className="user-management-alert success" role="status">{success}</div>}

      <div className="user-management-grid">
        <section className="user-form-card">
          <div className="user-card-heading"><span><Plus size={18} /></span><div><h2>Create user</h2><p>Link an account to an existing employee.</p></div></div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="user-employee">Employee</label>
            <select id="user-employee" name="employeeId" value={form.employeeId} onChange={updateForm} required>
              <option value="">Select employee</option>
              {employees.map((employee) => (
                <option key={employee.employeeId} value={employee.employeeId}>
                  {employee.firstName} {employee.lastName || ""} · {employee.employeeCode || `ID ${employee.employeeId}`}
                </option>
              ))}
            </select>

            <label htmlFor="user-username">Username</label>
            <input id="user-username" name="username" value={form.username} onChange={updateForm} autoComplete="off" required />

            <label htmlFor="user-password">Temporary password</label>
            <div className="user-password-wrap"><KeyRound size={16} /><input id="user-password" name="password" type="password" value={form.password} onChange={updateForm} minLength="8" autoComplete="new-password" required /></div>

            <label htmlFor="user-role">Role</label>
            <select id="user-role" name="role" value={form.role} onChange={updateForm} required>
              {ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
            </select>

            <button className="user-create-button" type="submit" disabled={saving || employees.length === 0}>
              <Plus size={17} /> {saving ? "Creating..." : "Create account"}
            </button>
          </form>
          {employees.length === 0 && !loading && <p className="user-form-note">Create an employee record before creating a linked user account.</p>}
        </section>

        <section className="user-list-card">
          <div className="user-card-heading"><span><Users size={18} /></span><div><h2>Accounts</h2><p>{users.length} linked account{users.length === 1 ? "" : "s"}</p></div></div>
          {loading ? <div className="user-list-empty">Loading user accounts...</div> : (
            <div className="user-table-scroll">
              <table className="user-table">
                <thead><tr><th>USER</th><th>EMPLOYEE</th><th>ROLE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan="5" className="user-list-empty">No user accounts found.</td></tr>
                  ) : users.map((user) => (
                    <tr key={user.userId}>
                      <td><strong>{user.username}</strong><small>Account #{user.userId}</small></td>
                      <td>{getEmployeeName(user.employeeId)}</td>
                      <td><span className="user-role-pill">{ROLE_LABELS[user.role] || user.role}</span></td>
                      <td><span className={`user-status ${user.active ? "active" : "inactive"}`}>{user.active ? "Active" : "Inactive"}</span></td>
                      <td>{user.active && user.username?.toLowerCase() !== currentUsername?.toLowerCase() ? <button type="button" className="row-danger-button" disabled={deactivatingId === user.userId} onClick={() => handleDeactivate(user)}><UserX size={14} />{deactivatingId === user.userId ? "Deactivating..." : "Deactivate"}</button> : user.username?.toLowerCase() === currentUsername?.toLowerCase() ? <span className="user-action-note">Current account</span> : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default UserManagement;
