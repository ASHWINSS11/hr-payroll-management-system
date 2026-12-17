
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  X,
  Clock3,
  Search,
  Plus,
  RefreshCw,
  Plane,
  CalendarCheck,
  FileText,
  AlertCircle,
  UserRound,
  Filter,
  ChevronRight
} from "lucide-react";
import api from "../services/api";
import "./LeaveManagement.css";

const initialForm = {
  employeeId: "",
  startDate: "",
  endDate: "",
  reason: ""
};

function LeaveManagement({ role }) {
  const isEmployee = role === "EMPLOYEE";
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [searchId, setSearchId] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const response = await api.get(
        isEmployee ? "/leave-requests/me" : "/leave-requests"
      );
      setRequests(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load leave requests. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    let active = true;
    api.get(isEmployee ? "/leave-requests/me" : "/leave-requests")
      .then((response) => {
        if (!active) return;
        setRequests(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Unable to load leave requests. Check whether the backend is running.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isEmployee]);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const employeeMatch =
        !searchId.trim() ||
        String(request.employeeId).includes(searchId.trim());

      const statusMatch =
        statusFilter === "ALL" ||
        String(request.approvalStatus || "PENDING").toUpperCase() === statusFilter;

      return employeeMatch && statusMatch;
    });
  }, [requests, searchId, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter(
        (r) => String(r.approvalStatus).toUpperCase() === "PENDING"
      ).length,
      approved: requests.filter(
        (r) => String(r.approvalStatus).toUpperCase() === "APPROVED"
      ).length,
      rejected: requests.filter(
        (r) => String(r.approvalStatus).toUpperCase() === "REJECTED"
      ).length
    };
  }, [requests]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const totalDays =
    form.startDate && form.endDate && form.endDate >= form.startDate
      ? Math.round(
          (new Date(`${form.endDate}T00:00:00`) -
            new Date(`${form.startDate}T00:00:00`)) /
            86400000
        ) + 1
      : 0;

  const handleApply = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if ((!isEmployee && !form.employeeId) || !form.startDate || !form.endDate || !form.reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(isEmployee ? "/leave-requests/me" : "/leave-requests", {
        ...(!isEmployee ? { employeeId: Number(form.employeeId) } : {}),
        startDate: form.startDate,
        endDate: form.endDate,
        totalDays,
        reason: form.reason.trim(),
        approvalStatus: "PENDING"
      });

      setSuccess("Leave request submitted successfully.");
      setForm(initialForm);
      setShowForm(false);
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit leave request. Verify the employee ID and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (requestId, decision) => {
    const actionLabel = decision === "approve" ? "approve" : "reject";
    if (!window.confirm(`Are you sure you want to ${actionLabel} this leave request?`)) {
      return;
    }

    try {
      setActionId(requestId);
      setError("");
      setSuccess("");

      await api.put(
        `/leave-requests/${requestId}/${decision}`,
        null
      );

      setSuccess(`Leave request ${decision === "approve" ? "approved" : "rejected"} successfully.`);
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || `Unable to ${actionLabel} this request. It may already be processed.`);
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (request) => {
    if (!window.confirm(`Cancel your pending leave request #${request.leaveRequestId}? This will remain in your request history.`)) return;
    try {
      setActionId(request.leaveRequestId);
      setError("");
      setSuccess("");
      await api.put(`/leave-requests/me/${request.leaveRequestId}/cancel`);
      setSuccess(`Leave request #${request.leaveRequestId} cancelled.`);
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel this leave request.");
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusClass = (status) => {
    const value = String(status || "PENDING").toLowerCase();
    return `leave-status leave-status-${value}`;
  };

  return (
    <div className="leave-page">
      <section className="leave-hero">
        <div className="leave-hero-content">
          <div className="leave-eyebrow">
            <CalendarDays size={15} />
            PEOPLE OPERATIONS
          </div>
          <h1>Leave Management</h1>
          <p>
            {isEmployee
              ? "Submit leave applications and track their approval status."
              : "Manage employee leave applications, review requests and track approval decisions from one workspace."}
          </p>
          <div className="leave-hero-meta">
            <span><FileText size={15} /> Leave requests</span>
            <span><Clock3 size={15} /> Approval workflow</span>
          </div>
        </div>
        <div className="leave-hero-art">
          <div className="leave-art-circle">
            <Plane size={54} strokeWidth={1.3} />
          </div>
          <div className="leave-art-small leave-art-one"><CalendarCheck size={22} /></div>
          <div className="leave-art-small leave-art-two"><Check size={20} /></div>
        </div>
      </section>

      <div className="leave-heading-row">
        <div>
          <h2>Leave overview</h2>
          <p>Monitor requests and their current approval status.</p>
        </div>
        <div className="leave-heading-actions">
          <button className="leave-refresh-btn" onClick={() => { setLoading(true); setError(""); void loadRequests(); }} type="button">
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            className="leave-primary-btn"
            onClick={() => {
              setShowForm((value) => !value);
              setError("");
              setSuccess("");
            }}
            type="button"
          >
            <Plus size={17} /> Apply Leave
          </button>
        </div>
      </div>

      {error && (
        <div className="leave-alert leave-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}><X size={16} /></button>
        </div>
      )}

      {success && (
        <div className="leave-alert leave-alert-success">
          <Check size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}><X size={16} /></button>
        </div>
      )}

      <section className="leave-stat-grid">
        <div className="leave-stat-card">
          <div className="leave-stat-icon leave-icon-purple"><FileText size={21} /></div>
          <div><span>Total requests</span><strong>{counts.total}</strong><small>All applications</small></div>
          <div className="leave-stat-mark"><ChevronRight size={18} /></div>
        </div>
        <div className="leave-stat-card">
          <div className="leave-stat-icon leave-icon-orange"><Clock3 size={21} /></div>
          <div><span>Pending review</span><strong>{counts.pending}</strong><small>Awaiting decision</small></div>
          <div className="leave-stat-mark"><ChevronRight size={18} /></div>
        </div>
        <div className="leave-stat-card">
          <div className="leave-stat-icon leave-icon-green"><Check size={21} /></div>
          <div><span>Approved</span><strong>{counts.approved}</strong><small>Accepted requests</small></div>
          <div className="leave-stat-mark"><ChevronRight size={18} /></div>
        </div>
        <div className="leave-stat-card">
          <div className="leave-stat-icon leave-icon-red"><X size={21} /></div>
          <div><span>Rejected</span><strong>{counts.rejected}</strong><small>Declined requests</small></div>
          <div className="leave-stat-mark"><ChevronRight size={18} /></div>
        </div>
      </section>

      {showForm && (
        <section className="leave-form-card">
          <div className="leave-form-heading">
            <div className="leave-form-heading-icon"><Plane size={20} /></div>
            <div>
              <h3>New leave application</h3>
              <p>{isEmployee ? "Enter your requested leave period." : "Enter the employee and leave period details."}</p>
            </div>
            <button type="button" className="leave-close-btn" onClick={() => setShowForm(false)}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleApply}>
            <div className="leave-form-grid">
              {!isEmployee && <label>
                Employee ID <span>*</span>
                <div className="leave-input-wrap">
                  <UserRound size={17} />
                  <input
                    type="number"
                    name="employeeId"
                    min="1"
                    placeholder="Enter registered employee ID"
                    value={form.employeeId}
                    onChange={updateForm}
                    required
                  />
                </div>
              </label>}
              <label>
                Start date <span>*</span>
                <input type="date" name="startDate" value={form.startDate} onChange={updateForm} required />
              </label>
              <label>
                End date <span>*</span>
                <input
                  type="date"
                  name="endDate"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={updateForm}
                  required
                />
              </label>
              <label className="leave-days-preview">
                Total leave days
                <div className="leave-days-value">
                  <CalendarDays size={18} />
                  <strong>{totalDays > 0 ? totalDays : "—"}</strong>
                  <span>{totalDays === 1 ? "day" : "days"}</span>
                </div>
              </label>
              <label className="leave-reason-field">
                Reason for leave <span>*</span>
                <textarea
                  name="reason"
                  rows="3"
                  maxLength="500"
                  placeholder="Briefly explain the reason for your leave..."
                  value={form.reason}
                  onChange={updateForm}
                  required
                />
              </label>
            </div>
            <div className="leave-form-footer">
              <span>New applications are submitted with Pending status.</span>
              <div>
                <button type="button" className="leave-cancel-btn" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="leave-primary-btn" disabled={submitting}>
                  {submitting ? "Submitting..." : <><Check size={16} /> Submit application</>}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="leave-table-card">
        <div className="leave-table-heading">
          <div>
            <h2>Leave applications</h2>
            <p>Review employee requests and take action on pending applications.</p>
          </div>
          <div className="leave-table-total">{filteredRequests.length} records</div>
        </div>

        <div className="leave-toolbar">
          {!isEmployee && <div className="leave-search">
            <Search size={17} />
            <input
              type="number"
              min="1"
              placeholder="Search by Employee ID..."
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
          </div>}
          <div className="leave-filter">
            <Filter size={16} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="leave-table-scroll">
          <table className="leave-table">
            <thead>
              <tr>
                <th>REQUEST</th>
                <th>{isEmployee ? "REQUESTER" : "EMPLOYEE"}</th>
                <th>LEAVE PERIOD</th>
                <th>DAYS</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>DECISION</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="leave-empty-state">Loading leave requests...</td></tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan="7" className="leave-empty-state">
                    <CalendarDays size={30} />
                    <strong>No leave requests found</strong>
                    <span>Try changing the filters or create a new application.</span>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((request) => {
                  const status = String(request.approvalStatus || "PENDING").toUpperCase();
                  const pending = status === "PENDING";

                  return (
                    <tr key={request.leaveRequestId}>
                      <td>
                        <div className="leave-request-id">LR-{request.leaveRequestId}</div>
                        <small>{formatDateTime(request.appliedAt)}</small>
                      </td>
                      <td>
                        <div className="leave-employee-cell">
                          <div className="leave-avatar">{String(request.employeeId).slice(-2)}</div>
                          <div><strong>{isEmployee ? "My request" : `Employee #${request.employeeId}`}</strong><small>{isEmployee ? `Request #${request.leaveRequestId}` : `ID: ${request.employeeId}`}</small></div>
                        </div>
                      </td>
                      <td>
                        <strong>{formatDate(request.startDate)}</strong>
                        <small>to {formatDate(request.endDate)}</small>
                      </td>
                      <td><span className="leave-day-count">{request.totalDays ?? "—"} days</span></td>
                      <td><div className="leave-reason-text" title={request.reason}>{request.reason || "—"}</div></td>
                      <td><span className={getStatusClass(status)}><i />{status}</span></td>
                      <td>
                        {pending && !isEmployee ? (
                          <div className="leave-row-actions">
                            <button
                              type="button"
                              className="leave-approve-btn"
                              title="Approve request"
                              disabled={actionId === request.leaveRequestId}
                              onClick={() => handleDecision(request.leaveRequestId, "approve")}
                            >
                              <Check size={16} /> Approve
                            </button>
                            <button
                              type="button"
                              className="leave-reject-btn"
                              title="Reject request"
                              disabled={actionId === request.leaveRequestId}
                              onClick={() => handleDecision(request.leaveRequestId, "reject")}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : isEmployee && pending ? (
                          <button
                            type="button"
                            className="leave-cancel-btn"
                            disabled={actionId === request.leaveRequestId}
                            onClick={() => handleCancel(request)}
                          >
                            {actionId === request.leaveRequestId ? "Cancelling..." : "Cancel request"}
                          </button>
                        ) : isEmployee ? (
                          <div className="leave-decision-info">Awaiting or recorded decision</div>
                        ) : (
                          <div className="leave-decision-info">
                            <span>By #{request.approvedBy ?? "—"}</span>
                            <small>{formatDateTime(request.decisionAt)}</small>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default LeaveManagement;
