
import { useCallback, useEffect, useState } from "react";
import {
  Receipt, Search, RefreshCw, Plus, X, Eye,
  Wallet, FileText, CheckCircle2, AlertCircle,
  ArrowUpRight, Download, Loader2
} from "lucide-react";
import api from "../services/api";
import "./Payslips.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function Payslips({ role }) {
  const isEmployee = role === "EMPLOYEE";
  const [payslips, setPayslips] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showGenerate, setShowGenerate] = useState(false);

  const [payrollId, setPayrollId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD DATA
  const loadData = useCallback(async () => {
    try {
      const [slipResponse, payrollResponse, employeeResponse] = isEmployee
        ? [await api.get("/payslips/me"), { data: [] }, { data: [] }]
        : await Promise.all([
            api.get("/payslips"),
            api.get("/payroll"),
            api.get(role === "PAYROLL_MANAGER"
              ? "/employees/payroll-options"
              : "/employees")
          ]);

      setPayslips(
        Array.isArray(slipResponse.data) ? slipResponse.data : []
      );

      setPayrolls(
        Array.isArray(payrollResponse.data) ? payrollResponse.data : []
      );

      setEmployees(
        Array.isArray(employeeResponse.data) ? employeeResponse.data : []
      );
      setError("");
    } catch {
      setError(
        "Unable to load payslip information. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee, role]);

  useEffect(() => {
    let active = true;
    const requests = isEmployee
      ? Promise.all([api.get("/payslips/me"), Promise.resolve({ data: [] }), Promise.resolve({ data: [] })])
      : Promise.all([
          api.get("/payslips"),
          api.get("/payroll"),
          api.get(role === "PAYROLL_MANAGER" ? "/employees/payroll-options" : "/employees"),
        ]);
    requests
      .then(([slipResponse, payrollResponse, employeeResponse]) => {
        if (!active) return;
        setPayslips(Array.isArray(slipResponse.data) ? slipResponse.data : []);
        setPayrolls(Array.isArray(payrollResponse.data) ? payrollResponse.data : []);
        setEmployees(Array.isArray(employeeResponse.data) ? employeeResponse.data : []);
        setError("");
      })
      .catch(() => {
        if (active) setError("Unable to load payslip information. Check your backend connection.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isEmployee, role]);

  // FIND PAYROLL
  const getPayroll = (id) =>
    payrolls.find(
      (item) => Number(item.payrollId) === Number(id)
    );

  // FIND EMPLOYEE
  const getEmployee = (id) =>
    employees.find(
      (item) => Number(item.employeeId) === Number(id)
    );

  // PAYROLLS WITHOUT PAYSLIPS
  const availablePayrolls = payrolls.filter(
    (payroll) =>
      !payslips.some(
        (slip) =>
          Number(slip.payrollId) === Number(payroll.payrollId)
      )
  );

  // SEARCH
  const filteredPayslips = payslips.filter((slip) => {
    const payroll = getPayroll(slip.payrollId);
    const employee = payroll
      ? getEmployee(payroll.employeeId)
      : null;

    const text = [
      slip.payslipNumber,
      slip.payslipId,
      slip.payrollId,
      payroll?.employeeId,
      employee?.firstName,
      employee?.lastName
    ].join(" ").toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  // STATISTICS
  const totalAmount = payslips.reduce((sum, slip) => {
    const payroll = getPayroll(slip.payrollId);
    return sum + Number(payroll?.netSalary || 0);
  }, 0);

  const readyCount = payslips.filter(
    (slip) => Boolean(slip.filePath)
  ).length;

  // GENERATE PAYSLIP
  const generatePayslip = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!payrollId) {
      setError("Please select a payroll record.");
      return;
    }

    setGenerating(true);

    try {
      const response = await api.post(
        `/payslips/generate/${payrollId}`
      );

      setPayslips((previous) => {
        const exists = previous.some(
          (item) =>
            Number(item.payslipId) === Number(response.data.payslipId)
        );

        if (exists) {
          return previous.map((item) =>
            Number(item.payslipId) === Number(response.data.payslipId)
              ? response.data
              : item
          );
        }

        return [response.data, ...previous];
      });

      setMessage("Payslip and PDF generated successfully!");
      setShowGenerate(false);
      setPayrollId("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Payslip generation failed. Please check the payroll record."
      );
    } finally {
      setGenerating(false);
    }
  };

  // DOWNLOAD PDF
  const downloadPayslip = async (slip) => {
    setError("");
    setMessage("");
    setDownloadingId(slip.payslipId);

    try {
      let currentSlip = slip;

      // If the payslip exists but its PDF is missing,
      // ask the backend to generate it.
      if (!currentSlip.filePath && isEmployee) {
        throw new Error("This PDF is not available yet. Please contact your payroll manager.");
      }

      if (!currentSlip.filePath) {
        const generateResponse = await api.post(
          `/payslips/generate/${currentSlip.payrollId}`
        );

        currentSlip = generateResponse.data;

        setPayslips((previous) =>
          previous.map((item) =>
            Number(item.payslipId) === Number(currentSlip.payslipId)
              ? currentSlip
              : item
          )
        );

        setSelected((previous) =>
          previous &&
          Number(previous.payslipId) === Number(currentSlip.payslipId)
            ? currentSlip
            : previous
        );
      }

      // Request the actual PDF file from Spring Boot.
      const response = await api.get(
        isEmployee
          ? `/payslips/me/${currentSlip.payslipId}/download`
          : `/payslips/${currentSlip.payslipId}/download`,
        {
          responseType: "blob"
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${currentSlip.payslipNumber || "payslip"}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);

      setMessage(
        `PDF downloaded successfully: ${currentSlip.payslipNumber}`
      );
    } catch (err) {
      setError(
        err.message || "Unable to download the payslip PDF. Check whether the backend PDF file exists and the download API is working."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  // VIEW PAYSLIP
  const viewPayslip = async (id) => {
    setError("");

    try {
      if (isEmployee) {
        setSelected(payslips.find((slip) => Number(slip.payslipId) === Number(id)) || null);
      } else {
        const response = await api.get(`/payslips/${id}`);
        setSelected(response.data);
      }
    } catch {
      setError("Unable to retrieve payslip details.");
    }
  };

  return (
    <div className="payslips-page">

      {/* HEADER */}
      <div className="payslips-header">
        <div>
          <div className="payslips-eyebrow">
            <Receipt size={15} />
            PAYROLL DOCUMENT CENTER
          </div>

          <h1>{isEmployee ? "My Payslips" : "Payslip Management"}</h1>

          <p>
            {isEmployee ? "Review and download your available payslips." : "Generate, organize, download and review employee payslips."}
          </p>
        </div>

        <div className="payslips-header-actions">
          <button
            className="payslips-refresh"
            onClick={() => { setLoading(true); setError(""); void loadData(); }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {!isEmployee && <button
            className="payslips-generate-btn"
            onClick={() => {
              setError("");
              setMessage("");
              setShowGenerate(true);
            }}
          >
            <Plus size={17} />
            Generate Payslip
          </button>}
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="payslips-alert success">
          <CheckCircle2 size={18} />
          {message}

          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !showGenerate && (
        <div className="payslips-alert danger">
          <AlertCircle size={18} />
          {error}

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="payslips-stats">

        <div className="payslips-stat-card purple">
          <div className="payslips-stat-icon">
            <Receipt />
          </div>

          <span>Total Payslips</span>
          <h2>{payslips.length}</h2>
          <small>Generated documents</small>
        </div>

        {!isEmployee && <div className="payslips-stat-card">
          <div className="payslips-stat-icon">
            <Wallet />
          </div>

          <span>Associated Net Payroll</span>
          <h2>{money(totalAmount)}</h2>
          <small>Based on available payroll records</small>
        </div>}

        {!isEmployee && <div className="payslips-stat-card">
          <div className="payslips-stat-icon">
            <FileText />
          </div>

          <span>Available Payrolls</span>
          <h2>{availablePayrolls.length}</h2>
          <small>Without a payslip record</small>
        </div>}

        <div className="payslips-stat-card">
          <div className="payslips-stat-icon">
            <CheckCircle2 />
          </div>

          <span>PDF Documents Ready</span>
          <h2>{readyCount}</h2>
          <small>PDF file paths saved</small>
        </div>

      </div>

      {/* PAYSLIP HISTORY */}
      <div className="payslips-content">

        <div className="payslips-section-heading">
          <div>
            <h2>Payslip Records</h2>
            <p>{isEmployee ? "Browse your payslips and download available salary statements." : "Browse employee payslips and download salary statements."}</p>
          </div>

          <span className="payslips-count">
            {filteredPayslips.length} Records
          </span>
        </div>

        {/* SEARCH */}
        <div className="payslips-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payslip number, employee or payroll ID..."
          />
        </div>

        {/* TABLE */}
        {loading ? (
          <div className="payslips-empty">
            <RefreshCw className="payslips-spin" size={26} />
            <p>Loading payslip records...</p>
          </div>
        ) : filteredPayslips.length === 0 ? (
          <div className="payslips-empty">
            <div className="payslips-empty-icon">
              <FileText size={30} />
            </div>

            <h3>No payslip records found</h3>

            <p>{isEmployee
              ? "Your payslips will appear here after payroll processing."
              : "Generate a payslip from an existing payroll record."}</p>

            {!isEmployee && <button
              className="payslips-generate-btn"
              onClick={() => setShowGenerate(true)}
            >
              <Plus size={16} />
              Generate Payslip
            </button>}
          </div>
        ) : (
          <div className="payslips-table-wrap">
            <table className="payslips-table">

              <thead>
                <tr>
                  <th>PAYSLIP</th>
                  <th>{isEmployee ? "PAYROLL" : "EMPLOYEE"}</th>
                  <th>PAYROLL PERIOD</th>
                  <th>NET SALARY</th>
                  <th>GENERATED DATE</th>
                  <th>FILE STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayslips.map((slip) => {
                  const payroll = getPayroll(slip.payrollId);

                  const employee = payroll
                    ? getEmployee(payroll.employeeId)
                    : null;

                  const isDownloading =
                    downloadingId === slip.payslipId;

                  return (
                    <tr key={slip.payslipId}>

                      {/* PAYSLIP NUMBER */}
                      <td>
                        <div className="payslips-number">
                          <div className="payslips-file-icon">
                            <FileText size={17} />
                          </div>

                          <div>
                            <strong>{slip.payslipNumber}</strong>
                            <small>#{slip.payslipId}</small>
                          </div>
                        </div>
                      </td>

                      {/* EMPLOYEE */}
                      <td>
                        <div className="payslips-employee">
                          <div className="payslips-avatar">
                            {(employee?.firstName || "E")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {isEmployee
                                ? sessionStorage.getItem("username") || "My payslip"
                                : employee
                                ? `${employee.firstName} ${employee.lastName || ""}`
                                : payroll
                                  ? `Employee #${payroll.employeeId}`
                                  : "Employee unavailable"}
                            </strong>

                            <small>Payroll #{slip.payrollId}</small>
                          </div>
                        </div>
                      </td>

                      {/* PAYROLL PERIOD */}
                      <td>
                        {isEmployee ? (
                          <>Payslip #{slip.payrollId}</>
                        ) : payroll ? (
                          <>
                            <strong>
                              {months[Number(payroll.payrollMonth) - 1] ||
                                payroll.payrollMonth}
                            </strong>

                            <small className="payslips-year">
                              {payroll.payrollYear}
                            </small>
                          </>
                        ) : (
                          "Payroll unavailable"
                        )}
                      </td>

                      {/* NET SALARY */}
                      <td className="payslips-salary">
                        {payroll
                          ? money(payroll.netSalary)
                          : "—"}
                      </td>

                      {/* GENERATED DATE */}
                      <td>
                        {slip.generatedDate || "—"}
                      </td>

                      {/* FILE STATUS */}
                      <td>
                        <span
                          className={
                            slip.filePath
                              ? "payslips-file-ready"
                              : "payslips-file-pending"
                          }
                        >
                          {slip.filePath
                            ? "PDF Ready"
                            : "PDF Not Generated"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px"
                        }}>
                          <button
                            className="payslips-view-btn"
                            onClick={() => viewPayslip(slip.payslipId)}
                          >
                            <Eye size={15} />
                            View
                          </button>

                          <button
                            className="payslips-generate-btn"
                            onClick={() => downloadPayslip(slip)}
                            disabled={isDownloading || (isEmployee && !slip.filePath)}
                            title="Download payslip PDF"
                          >
                            {isDownloading ? (
                              <Loader2
                                size={15}
                                className="payslips-spin"
                              />
                            ) : (
                              <Download size={15} />
                            )}

                            {isDownloading
                              ? "Processing..."
                            : slip.filePath
                                ? "Download"
                                : isEmployee ? "PDF Unavailable" : "Create PDF"}
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* GENERATE PAYSLIP MODAL */}
      {showGenerate && !isEmployee && (
        <div
          className="payslips-modal-backdrop"
          onClick={() => setShowGenerate(false)}
        >
          <div
            className="payslips-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="payslips-modal-header">
              <div>
                <span className="payslips-eyebrow">
                  DOCUMENT GENERATION
                </span>

                <h2>Generate Payslip</h2>

                <p>Select an existing payroll record.</p>
              </div>

              <button
                className="payslips-close"
                onClick={() => setShowGenerate(false)}
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="payslips-alert danger">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <form onSubmit={generatePayslip}>

              <label className="payslips-label">
                Select Payroll Record *
              </label>

              <select
                className="payslips-select"
                value={payrollId}
                onChange={(e) => setPayrollId(e.target.value)}
                required
              >
                <option value="">Choose payroll</option>

                {availablePayrolls.map((payroll) => {
                  const employee = getEmployee(payroll.employeeId);

                  return (
                    <option
                      key={payroll.payrollId}
                      value={payroll.payrollId}
                    >
                      Payroll #{payroll.payrollId}
                      {" — Employee #"}
                      {payroll.employeeId}

                      {employee
                        ? ` (${employee.firstName} ${employee.lastName || ""})`
                        : ""}

                      {" — "}
                      {months[Number(payroll.payrollMonth) - 1]}
                      {" "}
                      {payroll.payrollYear}
                    </option>
                  );
                })}
              </select>

              {payrollId && (() => {
                const payroll = getPayroll(payrollId);

                if (!payroll) return null;

                return (
                  <div className="payslips-preview">

                    <div className="payslips-preview-heading">
                      <Receipt size={18} />
                      Payroll Summary
                    </div>

                    <div className="payslips-preview-row">
                      <span>Employee ID</span>
                      <strong>{payroll.employeeId}</strong>
                    </div>

                    <div className="payslips-preview-row">
                      <span>Payroll period</span>
                      <strong>
                        {months[Number(payroll.payrollMonth) - 1]}
                        {" "}
                        {payroll.payrollYear}
                      </strong>
                    </div>

                    <div className="payslips-preview-row">
                      <span>Gross salary</span>
                      <strong>{money(payroll.grossSalary)}</strong>
                    </div>

                    <div className="payslips-preview-row">
                      <span>Deductions</span>
                      <strong>{money(payroll.deductions)}</strong>
                    </div>

                    <div className="payslips-preview-total">
                      <span>Net salary</span>
                      <strong>{money(payroll.netSalary)}</strong>
                    </div>

                  </div>
                );
              })()}

              {availablePayrolls.length === 0 && (
                <p className="payslips-no-payroll">
                  No payroll records are currently available for new
                  payslip generation.
                </p>
              )}

              <div className="payslips-modal-actions">

                <button
                  type="button"
                  className="payslips-cancel"
                  onClick={() => setShowGenerate(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payslips-generate-btn"
                  disabled={generating || !payrollId}
                >
                  {generating ? (
                    "Generating..."
                  ) : (
                    <>
                      <ArrowUpRight size={17} />
                      Generate Payslip
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* PAYSLIP DETAILS MODAL */}
      {selected && (
        <div
          className="payslips-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="payslips-modal details"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="payslips-modal-header">
              <div>
                <span className="payslips-eyebrow">
                  PAYSLIP DETAILS
                </span>

                <h2>{selected.payslipNumber}</h2>

                <p>Generated document information.</p>
              </div>

              <button
                className="payslips-close"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="payslips-detail-icon">
              <Receipt size={30} />
            </div>

            <div className="payslips-detail-row">
              <span>Payslip ID</span>
              <strong>{selected.payslipId}</strong>
            </div>

            <div className="payslips-detail-row">
              <span>Payslip Number</span>
              <strong>{selected.payslipNumber}</strong>
            </div>

            <div className="payslips-detail-row">
              <span>Payroll ID</span>
              <strong>{selected.payrollId}</strong>
            </div>

            <div className="payslips-detail-row">
              <span>Generated Date</span>
              <strong>{selected.generatedDate}</strong>
            </div>

            <div className="payslips-detail-row">
              <span>PDF Status</span>
              <strong>
                {selected.filePath ? "PDF Ready" : "PDF Not Generated"}
              </strong>
            </div>

            {!isEmployee && <div className="payslips-detail-row">
              <span>File Path</span>
              <strong>{selected.filePath || "Not generated"}</strong>
            </div>}

            <div className="payslips-detail-row">
              <span>Created At</span>
              <strong>{selected.createdAt || "—"}</strong>
            </div>

            <div className="payslips-metadata-note">
              <CheckCircle2 size={17} />
              {selected.filePath
                ? "Your payslip PDF is available for download."
                : "The payslip record exists. Generate its PDF using the button below."}
            </div>

            <div className="payslips-modal-actions">

              <button
                className="payslips-cancel"
                onClick={() => setSelected(null)}
              >
                Close Details
              </button>

              <button
                className="payslips-generate-btn"
                onClick={() => downloadPayslip(selected)}
                disabled={downloadingId === selected.payslipId}
              >
                {downloadingId === selected.payslipId ? (
                  <>
                    <Loader2 size={16} className="payslips-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Download PDF
                  </>
                )}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
