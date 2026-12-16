
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  IndianRupee,
  Users,
  TrendingUp,
  CalendarDays,
  Search,
  Plus,
  RefreshCw,
  X,
  Check,
  UserRound,
  Clock3,
  BriefcaseBusiness,
  AlertCircle,
  ChevronRight,
  SlidersHorizontal
} from "lucide-react";
import api from "../services/api";
import "./SalaryManagement.css";

const initialForm = {
  employeeId: "",
  basicSalary: "",
  effectiveFrom: "",
  effectiveTo: "",
  paymentFrequency: "MONTHLY"
};

function SalaryManagement() {
  const [salaries, setSalaries] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [searchId, setSearchId] = useState("");
  const [frequencyFilter, setFrequencyFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSalaries = useCallback(async () => {
    try {
      const response = await api.get("/employee-salaries");
      setSalaries(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load salary records. Check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/employee-salaries")
      .then((response) => {
        if (!active) return;
        setSalaries(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Unable to load salary records. Check the backend connection.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredSalaries = useMemo(() => {
    return salaries.filter((salary) => {
      const employeeMatch =
        !searchId.trim() ||
        String(salary.employeeId).includes(searchId.trim());

      const frequencyMatch =
        frequencyFilter === "ALL" ||
        String(salary.paymentFrequency || "MONTHLY").toUpperCase() === frequencyFilter;

      return employeeMatch && frequencyMatch;
    });
  }, [salaries, searchId, frequencyFilter]);

  const totalBasicSalary = salaries.reduce(
    (total, item) => total + Number(item.basicSalary || 0),
    0
  );

  const averageSalary =
    salaries.length > 0 ? totalBasicSalary / salaries.length : 0;

  const uniqueEmployees = new Set(
    salaries.map((item) => item.employeeId)
  ).size;

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(Number(amount || 0));
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const handleAssignSalary = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.employeeId ||
      !form.basicSalary ||
      !form.effectiveFrom
    ) {
      setError("Please complete all required salary fields.");
      return;
    }

    if (Number(form.employeeId) <= 0) {
      setError("Enter a valid Employee ID.");
      return;
    }

    if (Number(form.basicSalary) <= 0) {
      setError("Basic salary must be greater than zero.");
      return;
    }

    if (
      form.effectiveTo &&
      form.effectiveTo < form.effectiveFrom
    ) {
      setError("Effective-to date cannot be earlier than effective-from date.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        employeeId: Number(form.employeeId),
        basicSalary: Number(form.basicSalary),
        effectiveFrom: form.effectiveFrom,
        effectiveTo: form.effectiveTo || null,
        paymentFrequency: form.paymentFrequency
      };

      await api.post("/employee-salaries", payload);

      setSuccess("Salary assigned successfully.");
      setForm(initialForm);
      setShowForm(false);
      await loadSalaries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign salary. Check the Employee ID and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isCurrent = (salary) => {
    const today = new Date().toISOString().slice(0, 10);
    return (
      salary.effectiveFrom <= today &&
      (!salary.effectiveTo || salary.effectiveTo >= today)
    );
  };

  return (
    <div className="salary-page">
      <section className="salary-hero">
        <div className="salary-hero-content">
          <div className="salary-eyebrow">
            <Wallet size={15} />
            COMPENSATION MANAGEMENT
          </div>
          <h1>Salary Management</h1>
          <p>
            Manage employee compensation, assign salary packages and
            maintain effective salary records in one centralized workspace.
          </p>
          <div className="salary-hero-meta">
            <span><IndianRupee size={15} /> Salary records</span>
            <span><CalendarDays size={15} /> Effective dates</span>
          </div>
        </div>

        <div className="salary-hero-visual">
          <div className="salary-visual-circle">
            <Wallet size={53} strokeWidth={1.4} />
          </div>
          <div className="salary-visual-card">
            <span>COMPENSATION</span>
            <strong>₹ Salary</strong>
            <small>Employee records</small>
          </div>
          <div className="salary-visual-dot"><TrendingUp size={19} /></div>
        </div>
      </section>

      <div className="salary-heading-row">
        <div>
          <h2>Compensation overview</h2>
          <p>A summary of assigned employee salary records.</p>
        </div>

        <div className="salary-heading-actions">
          <button
            type="button"
            className="salary-refresh-btn"
            onClick={() => { setLoading(true); setError(""); void loadSalaries(); }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            type="button"
            className="salary-primary-btn"
            onClick={() => {
              setShowForm((value) => !value);
              setError("");
              setSuccess("");
            }}
          >
            <Plus size={17} />
            Assign Salary
          </button>
        </div>
      </div>

      {error && (
        <div className="salary-alert salary-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="salary-alert salary-alert-success">
          <Check size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="salary-stat-grid">
        <div className="salary-stat-card">
          <div className="salary-stat-icon salary-purple">
            <Wallet size={21} />
          </div>
          <div>
            <span>Total salary records</span>
            <strong>{salaries.length}</strong>
            <small>All assigned records</small>
          </div>
          <div className="salary-stat-arrow"><ChevronRight size={18} /></div>
        </div>

        <div className="salary-stat-card">
          <div className="salary-stat-icon salary-blue">
            <Users size={21} />
          </div>
          <div>
            <span>Employees covered</span>
            <strong>{uniqueEmployees}</strong>
            <small>Unique employees</small>
          </div>
          <div className="salary-stat-arrow"><ChevronRight size={18} /></div>
        </div>

        <div className="salary-stat-card">
          <div className="salary-stat-icon salary-green">
            <IndianRupee size={21} />
          </div>
          <div>
            <span>Recorded salary total</span>
            <strong className="salary-money-stat">{formatCurrency(totalBasicSalary)}</strong>
            <small>Sum of salary records</small>
          </div>
          <div className="salary-stat-arrow"><ChevronRight size={18} /></div>
        </div>

        <div className="salary-stat-card">
          <div className="salary-stat-icon salary-orange">
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Average recorded salary</span>
            <strong className="salary-money-stat">{formatCurrency(averageSalary)}</strong>
            <small>Per salary record</small>
          </div>
          <div className="salary-stat-arrow"><ChevronRight size={18} /></div>
        </div>
      </section>

      {showForm && (
        <section className="salary-form-card">
          <div className="salary-form-heading">
            <div className="salary-form-icon">
              <BriefcaseBusiness size={20} />
            </div>
            <div>
              <h3>Assign employee salary</h3>
              <p>Enter the compensation details for a registered employee.</p>
            </div>
            <button
              type="button"
              className="salary-close-btn"
              onClick={() => setShowForm(false)}
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleAssignSalary}>
            <div className="salary-form-grid">
              <label>
                Employee ID <span>*</span>
                <div className="salary-input-with-icon">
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
              </label>

              <label>
                Basic salary (₹) <span>*</span>
                <div className="salary-input-with-icon">
                  <IndianRupee size={17} />
                  <input
                    type="number"
                    name="basicSalary"
                    min="0.01"
                    step="0.01"
                    placeholder="Example: 30000"
                    value={form.basicSalary}
                    onChange={updateForm}
                    required
                  />
                </div>
              </label>

              <label>
                Effective from <span>*</span>
                <input
                  type="date"
                  name="effectiveFrom"
                  value={form.effectiveFrom}
                  onChange={updateForm}
                  required
                />
              </label>

              <label>
                Effective to
                <input
                  type="date"
                  name="effectiveTo"
                  min={form.effectiveFrom || undefined}
                  value={form.effectiveTo}
                  onChange={updateForm}
                />
              </label>

              <label>
                Payment frequency <span>*</span>
                <select
                  name="paymentFrequency"
                  value={form.paymentFrequency}
                  onChange={updateForm}
                  required
                >
                  <option value="MONTHLY">Monthly</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="DAILY">Daily</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </label>

              <div className="salary-form-note">
                <Clock3 size={18} />
                <div>
                  <strong>Salary assignment</strong>
                  <span>Leave Effective to empty if no end date is currently set.</span>
                </div>
              </div>
            </div>

            <div className="salary-form-footer">
              <span>Fields marked * are required.</span>
              <div>
                <button
                  type="button"
                  className="salary-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="salary-primary-btn"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : <><Check size={16} /> Save salary</>}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="salary-table-card">
        <div className="salary-table-heading">
          <div>
            <h2>Employee salary records</h2>
            <p>Review salary assignments and their effective periods.</p>
          </div>
          <div className="salary-record-count">
            {filteredSalaries.length} records
          </div>
        </div>

        <div className="salary-toolbar">
          <div className="salary-search">
            <Search size={17} />
            <input
              type="number"
              min="1"
              placeholder="Search by Employee ID..."
              value={searchId}
              onChange={(event) => setSearchId(event.target.value)}
            />
          </div>

          <div className="salary-filter">
            <SlidersHorizontal size={16} />
            <select
              value={frequencyFilter}
              onChange={(event) => setFrequencyFilter(event.target.value)}
            >
              <option value="ALL">All frequencies</option>
              <option value="MONTHLY">Monthly</option>
              <option value="WEEKLY">Weekly</option>
              <option value="DAILY">Daily</option>
              <option value="YEARLY">Yearly</option>
            </select>
          </div>
        </div>

        <div className="salary-table-scroll">
          <table className="salary-table">
            <thead>
              <tr>
                <th>SALARY ID</th>
                <th>EMPLOYEE</th>
                <th>BASIC SALARY</th>
                <th>FREQUENCY</th>
                <th>EFFECTIVE FROM</th>
                <th>EFFECTIVE TO</th>
                <th>RECORD STATUS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="salary-empty">
                    Loading salary records...
                  </td>
                </tr>
              ) : filteredSalaries.length === 0 ? (
                <tr>
                  <td colSpan="7" className="salary-empty">
                    <Wallet size={30} />
                    <strong>No salary records found</strong>
                    <span>Try another search or assign a new salary.</span>
                  </td>
                </tr>
              ) : (
                filteredSalaries.map((salary) => {
                  const current = isCurrent(salary);

                  return (
                    <tr key={salary.employeeSalaryId}>
                      <td>
                        <strong className="salary-id">
                          SAL-{salary.employeeSalaryId}
                        </strong>
                      </td>
                      <td>
                        <div className="salary-employee-cell">
                          <div className="salary-avatar">
                            {String(salary.employeeId).slice(-2)}
                          </div>
                          <div>
                            <strong>Employee #{salary.employeeId}</strong>
                            <small>ID: {salary.employeeId}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong className="salary-amount">
                          {formatCurrency(salary.basicSalary)}
                        </strong>
                      </td>
                      <td>
                        <span className="salary-frequency">
                          {salary.paymentFrequency || "MONTHLY"}
                        </span>
                      </td>
                      <td>{formatDate(salary.effectiveFrom)}</td>
                      <td>{formatDate(salary.effectiveTo)}</td>
                      <td>
                        <span className={`salary-record-status ${current ? "salary-active" : "salary-inactive"}`}>
                          <i />
                          {current ? "CURRENT" : "NOT CURRENT"}
                        </span>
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

export default SalaryManagement;
