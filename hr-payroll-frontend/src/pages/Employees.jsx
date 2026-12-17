
import { useCallback, useEffect, useState } from "react";
import { Users, UserPlus, RefreshCw, UserX } from "lucide-react";
import api from "../services/api";
import "./Employees.css";

const initialForm = {
  employeeCode: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  branchId: "",
  departmentId: "",
  designationId: "",
  joiningDate: "",
  employmentStatus: "ACTIVE"
};

function Employees({ role }) {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deactivatingId, setDeactivatingId] = useState(null);

  const fetchEmployees = useCallback(async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      console.error("Employee loading error:", err);
      setError("Unable to load employees. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/employees")
      .then((response) => {
        if (!active) return;
        setEmployees(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Employee loading error:", err);
        setError("Unable to load employees. Check whether the backend is running.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const payload = {
        ...formData,
        branchId: Number(formData.branchId),
        departmentId: Number(formData.departmentId),
        designationId: Number(formData.designationId)
      };

      await api.post("/employees", payload);

      setMessage("Employee added successfully.");
      setFormData(initialForm);
      setShowForm(false);
      await fetchEmployees();
    } catch (err) {
      console.error("Employee creation error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to add employee. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (employee) => {
    const employeeName = `${employee.firstName} ${employee.lastName || ""}`.trim();
    if (!window.confirm(`Deactivate ${employeeName} (${employee.employeeCode})? Their history will be retained and their linked login will be disabled.`)) return;
    setError("");
    setMessage("");
    setDeactivatingId(employee.employeeId);
    try {
      await api.patch(`/employees/${employee.employeeId}/deactivate`);
      setMessage(`${employeeName} was deactivated. Historical records were retained.`);
      await fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to deactivate this employee.");
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div className="employees-page">
      <div className="employees-header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage employee information and employment records.</p>
        </div>

        <div className="employee-header-actions">
          <button className="employee-refresh-btn" onClick={() => { setLoading(true); setError(""); void fetchEmployees(); }}>
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="employee-add-btn"
            onClick={() => {
              setShowForm(!showForm);
              setMessage("");
              setError("");
            }}
          >
            <UserPlus size={18} />
            {showForm ? "Close Form" : "Add Employee"}
          </button>
        </div>
      </div>

      {message && <div className="employee-success">{message}</div>}
      {error && <div className="employee-error">{error}</div>}

      {showForm && (
        <div className="employee-form-card">
          <h2>Register New Employee</h2>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">
              <div className="employee-field">
                <label>Employee Code *</label>
                <input
                  name="employeeCode"
                  value={formData.employeeCode}
                  onChange={handleChange}
                  placeholder="EMP001"
                  required
                />
              </div>

              <div className="employee-field">
                <label>First Name *</label>
                <input
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Last Name *</label>
                <input
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Phone *</label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Branch ID *</label>
                <input
                  type="number"
                  min="1"
                  name="branchId"
                  value={formData.branchId}
                  onChange={handleChange}
                  placeholder="Example: 1"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Department ID *</label>
                <input
                  type="number"
                  min="1"
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  placeholder="Example: 1"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Designation ID *</label>
                <input
                  type="number"
                  min="1"
                  name="designationId"
                  value={formData.designationId}
                  onChange={handleChange}
                  placeholder="Example: 1"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Joining Date *</label>
                <input
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="employee-field">
                <label>Employment Status *</label>
                <select
                  name="employmentStatus"
                  value={formData.employmentStatus}
                  onChange={handleChange}
                  required
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="RESIGNED">Resigned</option>
                </select>
              </div>
            </div>

            <div className="employee-form-actions">
              <button
                type="button"
                className="employee-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setFormData(initialForm);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="employee-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-summary-card">
        <div className="employee-summary-icon">
          <Users size={25} />
        </div>
        <div>
          <p>Total Employees</p>
          <h2>{loading ? "..." : employees.length}</h2>
        </div>
      </div>

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>Employee Records</h2>
            <p>List of registered employees</p>
          </div>
        </div>

        {loading ? (
          <p className="employee-loading">Loading employees...</p>
        ) : (
          <div className="employee-table-scroll">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee Code</th>
                  <th>Employee Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  {(["ADMIN", "HR_MANAGER"].includes(role)) && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={(["ADMIN", "HR_MANAGER"].includes(role)) ? 8 : 7} className="employee-empty">
                      No employees found. Add your first employee.
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => (
                    <tr key={employee.employeeId}>
                      <td>{employee.employeeId}</td>
                      <td>{employee.employeeCode}</td>
                      <td>
                        {employee.firstName} {employee.lastName}
                      </td>
                      {(["ADMIN", "HR_MANAGER"].includes(role)) && <td>
                        {String(employee.employmentStatus).toUpperCase() === "ACTIVE" ? (
                          <button type="button" className="row-danger-button" disabled={deactivatingId === employee.employeeId} onClick={() => handleDeactivate(employee)}>
                            <UserX size={14} />{deactivatingId === employee.employeeId ? "Deactivating..." : "Deactivate"}
                          </button>
                        ) : "—"}
                      </td>}
                      <td>{employee.email}</td>
                      <td>{employee.phone}</td>
                      <td>{employee.joiningDate}</td>
                      <td>
                        <span
                          className={
                            String(employee.employmentStatus).toUpperCase() === "ACTIVE"
                              ? "employee-status active"
                              : "employee-status inactive"
                          }
                        >
                          {employee.employmentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Employees;
