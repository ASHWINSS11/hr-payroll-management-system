
import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  Clock,
  Search,
  RefreshCw,
  Plus,
  Users,
  CheckCircle2,
  XCircle,
  Coffee,
  CalendarDays,
  X,
  Trash2,
} from "lucide-react";
import api from "../services/api";
import "./Attendance.css";

function Attendance({ role }) {
  const isEmployee = role === "EMPLOYEE";
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const initialForm = {
    employeeId: "",
    attendanceDate: localDate,
    checkIn: "",
    checkOut: "",
    attendanceStatus: "PRESENT",
  };

  const [form, setForm] = useState(initialForm);

  const loadAttendance = useCallback(async () => {
    try {
      const response = await api.get(
        isEmployee ? "/attendance/me" : "/attendance"
      );
      setRecords(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load attendance records. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    let active = true;
    api.get(isEmployee ? "/attendance/me" : "/attendance")
      .then((response) => {
        if (!active) return;
        setRecords(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Unable to load attendance records. Check backend connection.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isEmployee]);

  const handleSearch = async () => {
    const id = searchId.trim();

    if (!id) {
      loadAttendance();
      return;
    }

    if (!/^\d+$/.test(id)) {
      setError("Enter a valid numeric Employee ID.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.get(`/attendance/employee/${id}`);
      setRecords(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to find attendance for this employee."
      );
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.employeeId.trim() || !form.attendanceDate) {
      setError("Employee ID and attendance date are required.");
      return;
    }

    if (!/^\d+$/.test(form.employeeId)) {
      setError("Employee ID must be numeric.");
      return;
    }

    if (
      form.checkIn &&
      form.checkOut &&
      form.checkOut <= form.checkIn
    ) {
      setError("Check-out time must be later than check-in time.");
      return;
    }

    const attendanceData = {
      employeeId: Number(form.employeeId),
      attendanceDate: form.attendanceDate,
      checkIn: form.checkIn || null,
      checkOut: form.checkOut || null,
      attendanceStatus: form.attendanceStatus,
    };

    try {
      await api.post("/attendance", attendanceData);

      setMessage("Attendance successfully marked!");
      setForm(initialForm);
      setShowForm(false);
      setSearchId("");
      await loadAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to mark attendance. Check the employee ID and try again."
      );
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm(`Remove attendance record #${record.attendanceId} for employee #${record.employeeId}? Use this only to correct an invalid entry.`)) return;
    setError("");
    setMessage("");
    setDeletingId(record.attendanceId);
    try {
      await api.delete(`/attendance/${record.attendanceId}`);
      setMessage(`Attendance record #${record.attendanceId} removed.`);
      await loadAttendance();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove this attendance record.");
    } finally {
      setDeletingId(null);
    }
  };

  const presentCount = records.filter(
    (item) => item.attendanceStatus?.toUpperCase() === "PRESENT"
  ).length;

  const absentCount = records.filter(
    (item) => item.attendanceStatus?.toUpperCase() === "ABSENT"
  ).length;

  const leaveCount = records.filter(
    (item) => item.attendanceStatus?.toUpperCase() === "LEAVE"
  ).length;

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case "PRESENT":
        return "attendance-present";
      case "ABSENT":
        return "attendance-absent";
      case "LEAVE":
        return "attendance-leave";
      default:
        return "attendance-other";
    }
  };

  return (
    <div className="attendance-page">

      {/* Page heading */}
      <div className="attendance-header">
        <div>
          <span className="attendance-eyebrow">
            WORKFORCE OPERATIONS
          </span>
          <h1>{isEmployee ? <>My Attendance<span>.</span></> : <>Attendance <span>Management.</span></>}</h1>
          <p>{isEmployee ? "Review your attendance records." : "Monitor employee presence and manage daily attendance records."}</p>
        </div>

        <div className="attendance-header-actions">
          <button
            className="attendance-refresh"
            onClick={() => { setLoading(true); setError(""); void loadAttendance(); }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {!isEmployee && <button
            className="attendance-add-button"
            onClick={() => {
              setError("");
              setMessage("");
              setShowForm(true);
            }}
          >
            <Plus size={17} />
            Mark Attendance
          </button>}
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="attendance-message success-message">
          <CheckCircle2 size={18} />
          {message}
          <button onClick={() => setMessage("")}><X size={16} /></button>
        </div>
      )}

      {error && (
        <div className="attendance-message error-message">
          <XCircle size={18} />
          {error}
          <button onClick={() => setError("")}><X size={16} /></button>
        </div>
      )}

      {/* Summary cards */}
      <section className="attendance-stats">
        <div className="attendance-stat-card">
          <div className="attendance-stat-icon total-icon">
            <Users size={22} />
          </div>
          <span>Total Records</span>
          <h2>{records.length}</h2>
          <small>Records displayed</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon present-icon">
            <CheckCircle2 size={22} />
          </div>
          <span>Present</span>
          <h2>{presentCount}</h2>
          <small>Present records</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon absent-icon">
            <XCircle size={22} />
          </div>
          <span>Absent</span>
          <h2>{absentCount}</h2>
          <small>Absent records</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon leave-icon">
            <Coffee size={22} />
          </div>
          <span>On Leave</span>
          <h2>{leaveCount}</h2>
          <small>Leave records</small>
        </div>
      </section>

      {/* Attendance table */}
      <section className="attendance-table-panel">
        <div className="attendance-table-heading">
          <div>
            <span className="attendance-section-label">
              ATTENDANCE DATABASE
            </span>
            <h2>Attendance records</h2>
            <p>View and search registered attendance entries.</p>
          </div>

          {!isEmployee && <div className="attendance-search">
            <Search size={17} />
            <input
              type="number"
              placeholder="Search Employee ID"
              value={searchId}
              onChange={(event) => setSearchId(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
            />
            <button onClick={handleSearch}>Search</button>
          </div>}
        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>RECORD ID</th>
                <th>EMPLOYEE ID</th>
                <th>DATE</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>STATUS</th>
                {!isEmployee && <th>ACTIONS</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isEmployee ? 6 : 7} className="attendance-empty">
                    Loading attendance records...
                  </td>
                </tr>
              ) : records.length > 0 ? (
                records.map((item) => (
                  <tr key={item.attendanceId}>
                    <td>
                      <span className="record-id">
                        #{item.attendanceId}
                      </span>
                    </td>

                    <td>
                      <div className="attendance-employee">
                        <div className="attendance-employee-avatar">
                          {String(item.employeeId).slice(0, 2)}
                        </div>
                        <strong>Employee {item.employeeId}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="attendance-date-cell">
                        <CalendarDays size={14} />
                        {item.attendanceDate || "—"}
                      </span>
                    </td>

                    <td>
                      <span className="attendance-time">
                        <Clock size={14} />
                        {item.checkIn || "—"}
                      </span>
                    </td>

                    <td>
                      <span className="attendance-time">
                        <Clock size={14} />
                        {item.checkOut || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={`attendance-status ${getStatusClass(item.attendanceStatus)}`}>
                        {item.attendanceStatus || "UNKNOWN"}
                      </span>
                    </td>
                    {!isEmployee && <td><button type="button" className="row-danger-button" disabled={deletingId === item.attendanceId} onClick={() => handleDelete(item)}><Trash2 size={14} />{deletingId === item.attendanceId ? "Removing..." : "Remove"}</button></td>}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isEmployee ? 6 : 7} className="attendance-empty">
                    <CalendarCheck size={32} />
                    <strong>No attendance records found</strong>
                    <span>Mark attendance or try another Employee ID.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="attendance-table-footer">
          <span>Showing {records.length} attendance record(s)</span>
          <span>Connected to HR Payroll API</span>
        </div>
      </section>

      {/* Mark attendance modal */}
      {showForm && (
        <div
          className="attendance-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="attendance-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="attendance-modal-header">
              <div>
                <span className="attendance-section-label">
                  NEW ATTENDANCE ENTRY
                </span>
                <h2>Mark attendance</h2>
                <p>Enter employee attendance information.</p>
              </div>

              <button
                className="attendance-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="attendance-form-grid">

                <div className="attendance-field full-field">
                  <label>Employee ID *</label>
                  <input
                    type="number"
                    name="employeeId"
                    value={form.employeeId}
                    onChange={handleChange}
                    placeholder="Enter registered employee ID"
                    min="1"
                    required
                  />
                </div>

                <div className="attendance-field full-field">
                  <label>Attendance Date *</label>
                  <input
                    type="date"
                    name="attendanceDate"
                    value={form.attendanceDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="attendance-field">
                  <label>Check-in Time</label>
                  <input
                    type="time"
                    name="checkIn"
                    value={form.checkIn}
                    onChange={handleChange}
                  />
                </div>

                <div className="attendance-field">
                  <label>Check-out Time</label>
                  <input
                    type="time"
                    name="checkOut"
                    value={form.checkOut}
                    onChange={handleChange}
                  />
                </div>

                <div className="attendance-field full-field">
                  <label>Attendance Status *</label>
                  <select
                    name="attendanceStatus"
                    value={form.attendanceStatus}
                    onChange={handleChange}
                    required
                  >
                    <option value="PRESENT">Present</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LEAVE">Leave</option>
                  </select>
                </div>

              </div>

              <div className="attendance-form-note">
                <CalendarCheck size={16} />
                Employee ID must already exist in the employee database.
              </div>

              <div className="attendance-form-actions">
                <button
                  type="button"
                  className="attendance-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="attendance-submit"
                >
                  <CheckCircle2 size={17} />
                  Save Attendance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Attendance;
