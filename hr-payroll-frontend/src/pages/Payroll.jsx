
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Banknote, CalendarDays, Search, RefreshCw, Plus,
  X, Wallet, TrendingUp, Receipt, Users, CheckCircle2,
  AlertCircle, ArrowUpRight, Calculator, Filter
} from "lucide-react";
import api from "../services/api";
import "./Payroll.css";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const currentDate = new Date();

const getPayrollPeriodStart = (month, year) =>
  `${year}-${String(month).padStart(2, "0")}-01`;

export default function Payroll({ role }) {
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [employeeSalaries, setEmployeeSalaries] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [salaryError, setSalaryError] = useState("");

  const [form, setForm] = useState({
    employeeId: "",
    payrollMonth: String(currentDate.getMonth() + 1),
    payrollYear: String(currentDate.getFullYear()),
    hra: "0",
    allowances: "0",
    deductions: "0"
  });

  // LOAD EMPLOYEES, SALARIES AND PAYROLL HISTORY
  const loadData = useCallback(async () => {
    try {
      const [payrollResponse, employeeResponse, salaryResponse] =
        await Promise.all([
          api.get("/payroll"),
          api.get(role === "PAYROLL_MANAGER"
            ? "/employees/payroll-options"
            : "/employees"),
          api.get("/employee-salaries")
        ]);

      setPayrolls(
        Array.isArray(payrollResponse.data)
          ? payrollResponse.data
          : []
      );

      setEmployees(
        Array.isArray(employeeResponse.data)
          ? employeeResponse.data
          : []
      );

      setEmployeeSalaries(
        Array.isArray(salaryResponse.data)
          ? salaryResponse.data
          : []
      );
      setError("");
      setSalaryError("");
    } catch {
      setError(
        "Unable to load payroll data. Check your backend connection and API endpoints."
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/payroll"),
      api.get(role === "PAYROLL_MANAGER" ? "/employees/payroll-options" : "/employees"),
      api.get("/employee-salaries"),
    ])
      .then(([payrollResponse, employeeResponse, salaryResponse]) => {
        if (!active) return;
        setPayrolls(Array.isArray(payrollResponse.data) ? payrollResponse.data : []);
        setEmployees(Array.isArray(employeeResponse.data) ? employeeResponse.data : []);
        setEmployeeSalaries(Array.isArray(salaryResponse.data) ? salaryResponse.data : []);
        setError("");
        setSalaryError("");
      })
      .catch(() => {
        if (active) setError("Unable to load payroll data. Check your backend connection and API endpoints.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [role]);

  // SEARCH AND FILTER PAYROLL RECORDS
  const filteredPayrolls = useMemo(() => {
    return payrolls.filter((item) => {
      const employee = employees.find(
        (emp) => Number(emp.employeeId) === Number(item.employeeId)
      );

      const searchText = [
        item.employeeId,
        employee?.firstName,
        employee?.lastName,
        item.payrollId
      ].join(" ").toLowerCase();

      const matchesSearch = searchText.includes(search.trim().toLowerCase());

      const matchesMonth =
        monthFilter === "ALL" ||
        String(item.payrollMonth) === monthFilter;

      const matchesYear =
        yearFilter === "ALL" ||
        String(item.payrollYear) === yearFilter;

      return matchesSearch && matchesMonth && matchesYear;
    });
  }, [payrolls, employees, search, monthFilter, yearFilter]);

  // DASHBOARD STATISTICS
  const totalPayroll = payrolls.reduce(
    (sum, item) => sum + Number(item.netSalary || 0),
    0
  );

  const totalGross = payrolls.reduce(
    (sum, item) => sum + Number(item.grossSalary || 0),
    0
  );

  const totalDeductions = payrolls.reduce(
    (sum, item) => sum + Number(item.deductions || 0),
    0
  );

  const years = [
    ...new Set(payrolls.map((item) => String(item.payrollYear)))
  ];

  // SELECTED EMPLOYEE
  const selectedEmployee = employees.find(
    (employee) =>
      String(employee.employeeId) === String(form.employeeId)
  );

  // FIND SALARY APPLICABLE TO THE SELECTED PAYROLL PERIOD
  const payrollPeriodStart = getPayrollPeriodStart(
    form.payrollMonth,
    form.payrollYear
  );

  const selectedSalary = employeeSalaries
    .filter((salary) => {
      if (
        Number(salary.employeeId) !== Number(form.employeeId)
      ) {
        return false;
      }

      const effectiveFrom = salary.effectiveFrom;
      const effectiveTo = salary.effectiveTo;

      return (
        effectiveFrom &&
        effectiveFrom <= payrollPeriodStart &&
        (!effectiveTo || effectiveTo >= payrollPeriodStart)
      );
    })
    .sort((a, b) =>
      String(b.effectiveFrom).localeCompare(String(a.effectiveFrom))
    )[0];

  const basicSalary = Number(selectedSalary?.basicSalary || 0);

  const hasSalary = Boolean(
    selectedSalary && basicSalary > 0
  );

  const hra = Number(form.hra || 0);
  const allowances = Number(form.allowances || 0);
  const deductions = Number(form.deductions || 0);

  const gross = basicSalary + hra + allowances;
  const net = gross - deductions;

  // FORM HANDLER
  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      employeeId: "",
      payrollMonth: String(currentDate.getMonth() + 1),
      payrollYear: String(currentDate.getFullYear()),
      hra: "0",
      allowances: "0",
      deductions: "0"
    });

    setError("");
    setSalaryError("");
  };

  // GENERATE PAYROLL
  const generatePayroll = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!form.employeeId) {
      setError("Please select an employee.");
      return;
    }

    if (!form.payrollYear || Number(form.payrollYear) < 2000) {
      setError("Please enter a valid payroll year.");
      return;
    }

    if (!hasSalary) {
      setError(
        "No applicable salary assignment found for this employee and payroll period. Assign a salary first."
      );
      return;
    }

    if ([hra, allowances, deductions].some(
      (value) => !Number.isFinite(value) || value < 0
    )) {
      setError("Salary amounts must be valid non-negative numbers.");
      return;
    }

    if (deductions > gross) {
      setError("Deductions cannot exceed gross salary.");
      return;
    }

    const alreadyGenerated = payrolls.some(
      (item) =>
        Number(item.employeeId) === Number(form.employeeId) &&
        Number(item.payrollMonth) === Number(form.payrollMonth) &&
        Number(item.payrollYear) === Number(form.payrollYear)
    );

    if (alreadyGenerated) {
      setError(
        "Payroll already exists for this employee and month."
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/payroll/generate", {
        employeeId: Number(form.employeeId),
        payrollMonth: Number(form.payrollMonth),
        payrollYear: Number(form.payrollYear),
        hra,
        allowances,
        deductions
      });

      setPayrolls((previous) => [
        response.data,
        ...previous
      ]);

      setMessage(
        `Payroll successfully generated for ${selectedEmployee?.firstName || "employee"}.`
      );

      setShowForm(false);
      resetForm();
    } catch (err) {
      const status = err.response?.status;

      if (status === 409 || status === 500) {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Payroll generation failed. Check whether payroll already exists or salary is assigned."
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Payroll generation failed. Please check your backend."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="payroll-page">

      {/* HEADER */}
      <div className="payroll-header">
        <div>
          <div className="payroll-eyebrow">
            <Banknote size={15} />
            FINANCE & COMPENSATION
          </div>

          <h1>Payroll Management</h1>

          <p>
            Manage employee compensation and monthly payroll operations.
          </p>
        </div>

        <div className="payroll-header-actions">
          <button
            className="payroll-refresh"
            onClick={() => { setLoading(true); setError(""); setSalaryError(""); void loadData(); }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="payroll-primary"
            onClick={() => {
              setError("");
              setMessage("");
              setShowForm(true);
            }}
          >
            <Plus size={17} />
            Generate Payroll
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {message && (
        <div className="payroll-alert success">
          <CheckCircle2 size={18} />
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && !showForm && (
        <div className="payroll-alert danger">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="payroll-stats">

        <div className="payroll-stat-card featured">
          <div className="payroll-stat-top">
            <span>Total Net Payroll</span>
            <Wallet size={20} />
          </div>

          <h2>{money(totalPayroll)}</h2>
          <small>Across all recorded payrolls</small>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-top">
            <span>Gross Payroll</span>
            <TrendingUp size={20} />
          </div>

          <h2>{money(totalGross)}</h2>
          <small>Total recorded gross salary</small>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-top">
            <span>Total Deductions</span>
            <Receipt size={20} />
          </div>

          <h2>{money(totalDeductions)}</h2>
          <small>Recorded salary deductions</small>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-top">
            <span>Payroll Records</span>
            <Users size={20} />
          </div>

          <h2>{payrolls.length}</h2>
          <small>Generated payroll entries</small>
        </div>

      </div>

      {/* PAYROLL HISTORY */}
      <div className="payroll-content-card">

        <div className="payroll-section-heading">
          <div>
            <h2>Payroll History</h2>
            <p>Review generated employee salary records.</p>
          </div>

          <span className="payroll-record-count">
            {filteredPayrolls.length} Records
          </span>
        </div>

        {/* FILTERS */}
        <div className="payroll-toolbar">

          <div className="payroll-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee name or ID..."
            />
          </div>

          <div className="payroll-filter">
            <Filter size={16} />

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            >
              <option value="ALL">All Months</option>

              {months.map((month, index) => (
                <option key={month} value={String(index + 1)}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          <div className="payroll-filter">
            <CalendarDays size={16} />

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="ALL">All Years</option>

              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* TABLE */}
        {loading ? (
          <div className="payroll-empty">
            <RefreshCw className="payroll-spin" size={26} />
            <p>Loading payroll records...</p>
          </div>
        ) : filteredPayrolls.length === 0 ? (
          <div className="payroll-empty">
            <div className="payroll-empty-icon">
              <Receipt size={30} />
            </div>

            <h3>No payroll records found</h3>

            <p>
              Generate your first payroll or change your search filters.
            </p>

            <button
              className="payroll-primary"
              onClick={() => setShowForm(true)}
            >
              <Plus size={16} />
              Generate Payroll
            </button>
          </div>
        ) : (
          <div className="payroll-table-wrap">
            <table className="payroll-table">

              <thead>
                <tr>
                  <th>PAYROLL ID</th>
                  <th>EMPLOYEE</th>
                  <th>PERIOD</th>
                  <th>BASIC SALARY</th>
                  <th>GROSS SALARY</th>
                  <th>DEDUCTIONS</th>
                  <th>NET SALARY</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayrolls.map((item) => {
                  const employee = employees.find(
                    (emp) =>
                      Number(emp.employeeId) === Number(item.employeeId)
                  );

                  return (
                    <tr key={item.payrollId}>

                      <td>
                        <span className="payroll-id">
                          #{item.payrollId}
                        </span>
                      </td>

                      <td>
                        <div className="payroll-employee-cell">

                          <div className="payroll-avatar">
                            {(employee?.firstName || "E")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {employee
                                ? `${employee.firstName} ${employee.lastName || ""}`
                                : `Employee #${item.employeeId}`}
                            </strong>

                            <small>ID: {item.employeeId}</small>
                          </div>

                        </div>
                      </td>

                      <td>
                        <strong>
                          {months[Number(item.payrollMonth) - 1] ||
                            item.payrollMonth}
                        </strong>

                        <small className="payroll-year">
                          {item.payrollYear}
                        </small>
                      </td>

                      <td>{money(item.basicSalary)}</td>
                      <td>{money(item.grossSalary)}</td>

                      <td className="payroll-deduction">
                        {money(item.deductions)}
                      </td>

                      <td className="payroll-net">
                        {money(item.netSalary)}
                      </td>

                      <td>
                        <span className="payroll-status">
                          <CheckCircle2 size={13} />
                          {item.payrollStatus || "GENERATED"}
                        </span>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* GENERATE PAYROLL MODAL */}
      {showForm && (
        <div
          className="payroll-modal-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="payroll-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="payroll-modal-header">
              <div>
                <span className="payroll-eyebrow">
                  PAYROLL PROCESSING
                </span>

                <h2>Generate Payroll</h2>

                <p>
                  Create a salary record for an employee.
                </p>
              </div>

              <button
                className="payroll-close"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="payroll-alert danger">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <form onSubmit={generatePayroll}>

              <div className="payroll-form-grid">

                {/* EMPLOYEE */}
                <div className="payroll-field full">
                  <label>Select Employee *</label>

                  <select
                    value={form.employeeId}
                    onChange={(e) => {
                      updateForm("employeeId", e.target.value);
                      setSalaryError("");
                    }}
                    required
                  >
                    <option value="">Choose employee</option>

                    {employees.map((employee) => (
                      <option
                        key={employee.employeeId}
                        value={employee.employeeId}
                      >
                        {employee.firstName} {employee.lastName || ""}
                        {" — ID "}
                        {employee.employeeId}
                      </option>
                    ))}
                  </select>

                  {employees.length === 0 && (
                    <small>
                      No employees loaded. Register an employee first.
                    </small>
                  )}
                </div>

                {/* MONTH */}
                <div className="payroll-field">
                  <label>Payroll Month *</label>

                  <select
                    value={form.payrollMonth}
                    onChange={(e) =>
                      updateForm("payrollMonth", e.target.value)
                    }
                  >
                    {months.map((month, index) => (
                      <option key={month} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                {/* YEAR */}
                <div className="payroll-field">
                  <label>Payroll Year *</label>

                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    value={form.payrollYear}
                    onChange={(e) =>
                      updateForm("payrollYear", e.target.value)
                    }
                    required
                  />
                </div>

                {/* BASIC SALARY */}
                <div className="payroll-field full">
                  <label>Assigned Basic Salary</label>

                  <div className="payroll-readonly">
                    {!form.employeeId
                      ? "Select an employee"
                      : hasSalary
                        ? money(basicSalary)
                        : "No applicable salary assignment"}
                  </div>

                  {form.employeeId && hasSalary && (
                    <small>
                      Effective from {selectedSalary.effectiveFrom}
                      {selectedSalary.effectiveTo
                        ? ` to ${selectedSalary.effectiveTo}`
                        : " (currently open-ended)"}
                    </small>
                  )}

                  {form.employeeId && !hasSalary && (
                    <small className="payroll-salary-warning">
                      Assign a salary for this employee and payroll period
                      before generating payroll.
                    </small>
                  )}

                  {salaryError && (
                    <small className="payroll-salary-warning">
                      {salaryError}
                    </small>
                  )}
                </div>

                {/* HRA */}
                <div className="payroll-field">
                  <label>HRA (₹)</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.hra}
                    onChange={(e) =>
                      updateForm("hra", e.target.value)
                    }
                    required
                  />
                </div>

                {/* ALLOWANCES */}
                <div className="payroll-field">
                  <label>Allowances (₹)</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.allowances}
                    onChange={(e) =>
                      updateForm("allowances", e.target.value)
                    }
                    required
                  />
                </div>

                {/* DEDUCTIONS */}
                <div className="payroll-field full">
                  <label>Deductions (₹)</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.deductions}
                    onChange={(e) =>
                      updateForm("deductions", e.target.value)
                    }
                    required
                  />
                </div>

              </div>

              {/* SALARY CALCULATION */}
              <div className="payroll-calculation">

                <div className="payroll-calculation-heading">
                  <Calculator size={18} />
                  Salary Breakdown
                </div>

                <div className="payroll-calc-row">
                  <span>Basic Salary</span>
                  <strong>{money(basicSalary)}</strong>
                </div>

                <div className="payroll-calc-row">
                  <span>HRA + Allowances</span>
                  <strong>{money(hra + allowances)}</strong>
                </div>

                <div className="payroll-calc-row">
                  <span>Gross Salary</span>
                  <strong>{money(gross)}</strong>
                </div>

                <div className="payroll-calc-row deduction">
                  <span>Deductions</span>
                  <strong>- {money(deductions)}</strong>
                </div>

                <div className="payroll-calc-total">
                  <span>Estimated Net Salary</span>
                  <strong>{money(net)}</strong>
                </div>

                <small>
                  Preview only. The backend performs the final payroll calculation.
                </small>

              </div>

              {/* ACTIONS */}
              <div className="payroll-modal-actions">

                <button
                  type="button"
                  className="payroll-cancel"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payroll-primary"
                  disabled={
                    submitting ||
                    !form.employeeId ||
                    !hasSalary
                  }
                >
                  {submitting ? (
                    "Generating..."
                  ) : (
                    <>
                      <ArrowUpRight size={17} />
                      Generate Payroll
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
