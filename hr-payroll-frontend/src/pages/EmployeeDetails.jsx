
import { useCallback, useEffect, useState } from "react";
import { UserRound, UserPlus, RefreshCw, Search } from "lucide-react";
import api from "../services/api";
import "./EmployeeDetails.css";

const initialForm = {
  employeeId: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  emergencyContact: ""
};

function EmployeeDetails({ role }) {
  const isEmployee = role === "EMPLOYEE";
  const [details, setDetails] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      const response = await api.get(
        isEmployee ? "/employee-details/me" : "/employee-details"
      );
      setDetails(isEmployee
        ? (response.data ? [response.data] : [])
        : (Array.isArray(response.data) ? response.data : []));
      setError("");
    } catch (err) {
      console.error("Employee details loading error:", err);
      setError("Unable to load employee details. Check the backend.");
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    let active = true;
    api.get(isEmployee ? "/employee-details/me" : "/employee-details")
      .then((response) => {
        if (!active) return;
        setDetails(isEmployee
          ? (response.data ? [response.data] : [])
          : (Array.isArray(response.data) ? response.data : []));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Employee details loading error:", err);
        setError("Unable to load employee details. Check the backend.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isEmployee]);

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
        employeeId: Number(formData.employeeId)
      };

      await api.post("/employee-details", payload);

      setMessage("Employee details saved successfully.");
      setFormData(initialForm);
      setShowForm(false);
      await fetchDetails();
    } catch (err) {
      console.error("Saving employee details error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save details. Check the employee ID and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchId.trim()) {
      fetchDetails();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get(
        `/employee-details/${encodeURIComponent(searchId.trim())}`
      );

      setDetails(response.data ? [response.data] : []);
    } catch (err) {
      console.error("Employee details search error:", err);
      setDetails([]);
      setError("No employee details found for this employee ID.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-details-page">
      <div className="employee-details-header">
        <div>
          <h1>{isEmployee ? "My Details" : "Employee Details"}</h1>
          <p>{isEmployee ? "Review your additional personal information." : "Manage additional personal information of employees."}</p>
        </div>

        <div className="employee-details-actions">
          <button
            className="details-refresh-btn"
            onClick={() => { setLoading(true); setError(""); void fetchDetails(); }}
            type="button"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          {!isEmployee && <button
            className="details-add-btn"
            onClick={() => {
              setShowForm(!showForm);
              setMessage("");
              setError("");
            }}
            type="button"
          >
            <UserPlus size={17} />
            {showForm ? "Close Form" : "Add Details"}
          </button>}
        </div>
      </div>

      {message && <div className="details-success">{message}</div>}
      {error && <div className="details-error">{error}</div>}

      {showForm && !isEmployee && (
        <div className="details-form-card">
          <h2>Add Employee Personal Details</h2>

          <form onSubmit={handleSubmit}>
            <div className="details-form-grid">
              <div className="details-field">
                <label>Employee ID *</label>
                <input
                  type="number"
                  min="1"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="Enter existing employee ID"
                  required
                />
              </div>

              <div className="details-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              <div className="details-field">
                <label>Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="details-field">
                <label>Emergency Contact</label>
                <input
                  type="tel"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  placeholder="Enter emergency contact"
                />
              </div>

              <div className="details-field details-address-field">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter employee address"
                  rows="3"
                />
              </div>
            </div>

            <div className="details-form-actions">
              <button
                type="button"
                className="details-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setFormData(initialForm);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="details-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Details"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="details-summary-card">
        <div className="details-summary-icon">
          <UserRound size={25} />
        </div>
        <div>
          <p>Total Employee Detail Records</p>
          <h2>{loading ? "..." : details.length}</h2>
        </div>
      </div>

      <div className="details-table-card">
        <div className="details-table-heading">
          <div>
            <h2>Personal Information Records</h2>
            <p>Additional employee information</p>
          </div>

          {!isEmployee && <form className="details-search" onSubmit={handleSearch}>
            <input
              type="number"
              min="1"
              placeholder="Search Employee ID"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
            <button type="submit" title="Search">
              <Search size={17} />
            </button>
          </form>}
        </div>

        {loading ? (
          <p className="details-loading">Loading employee details...</p>
        ) : (
          <div className="details-table-scroll">
            <table className="details-table">
              <thead>
                <tr>
                  <th>Detail ID</th>
                  <th>Employee ID</th>
                  <th>Date of Birth</th>
                  <th>Gender</th>
                  <th>Address</th>
                  <th>Emergency Contact</th>
                </tr>
              </thead>

              <tbody>
                {details.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="details-empty">
                      No employee details found.
                    </td>
                  </tr>
                ) : (
                  details.map((item) => (
                    <tr key={item.employeeDetailId}>
                      <td>{item.employeeDetailId}</td>
                      <td>{item.employeeId}</td>
                      <td>{item.dateOfBirth || "-"}</td>
                      <td>{item.gender || "-"}</td>
                      <td>{item.address || "-"}</td>
                      <td>{item.emergencyContact || "-"}</td>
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

export default EmployeeDetails;
