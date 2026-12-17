
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  FilePlus,
  RefreshCw,
  Search,
  FolderOpen,
  Trash2
} from "lucide-react";
import api from "../services/api";
import "./EmployeeDocuments.css";

const initialForm = {
  employeeId: "",
  documentType: "",
  documentName: "",
  filePath: ""
};

function EmployeeDocuments({ role }) {
  const isEmployee = role === "EMPLOYEE";
  const [documents, setDocuments] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchDocuments = useCallback(async () => {
    try {
      const response = await api.get(
        isEmployee ? "/employee-documents/me" : "/employee-documents"
      );
      setDocuments(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      console.error("Document loading error:", err);
      setError("Unable to load documents. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    let active = true;
    api.get(isEmployee ? "/employee-documents/me" : "/employee-documents")
      .then((response) => {
        if (!active) return;
        setDocuments(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Document loading error:", err);
        setError("Unable to load documents. Check whether the backend is running.");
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
        employeeId: Number(formData.employeeId),
        documentType: formData.documentType,
        documentName: formData.documentName,
        filePath: formData.filePath
      };

      await api.post("/employee-documents", payload);

      setMessage("Employee document record added successfully.");
      setFormData(initialForm);
      setShowForm(false);
      setSearchId("");

      await fetchDocuments();
    } catch (err) {
      console.error("Document creation error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save document. Check the employee ID and entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchId.trim()) {
      fetchDocuments();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get(
        `/employee-documents/employee/${encodeURIComponent(searchId.trim())}`
      );

      setDocuments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Document search error:", err);
      setDocuments([]);
      setError("Unable to find documents for this employee.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (document) => {
    const label = document.documentName || document.documentType || `document #${document.documentId}`;
    if (!window.confirm(`Delete ${label} for employee #${document.employeeId}? This removes the document record only; this system does not manage the physical file.`)) return;
    setError("");
    setMessage("");
    setDeletingId(document.documentId);
    try {
      await api.delete(`/employee-documents/${document.documentId}`);
      setMessage(`${label} record deleted.`);
      await fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete this document record.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="employee-documents-page">
      <div className="documents-header">
        <div>
          <h1>{isEmployee ? "My Documents" : "Employee Documents"}</h1>
          <p>{isEmployee ? "Review your registered employee documents." : "Maintain employee identity and other document records."}</p>
        </div>

        <div className="documents-header-actions">
          <button
            className="documents-refresh-btn"
            onClick={() => { setLoading(true); setError(""); void fetchDocuments(); }}
            type="button"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          {!isEmployee && <button
            className="documents-add-btn"
            onClick={() => {
              setShowForm(!showForm);
              setMessage("");
              setError("");
            }}
            type="button"
          >
            <FilePlus size={17} />
            {showForm ? "Close Form" : "Add Document"}
          </button>}
        </div>
      </div>

      {message && <div className="documents-success">{message}</div>}
      {error && <div className="documents-error">{error}</div>}

      {showForm && !isEmployee && (
        <div className="documents-form-card">
          <h2>Register Employee Document</h2>

          <form onSubmit={handleSubmit}>
            <div className="documents-form-grid">
              <div className="documents-field">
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

              <div className="documents-field">
                <label>Document Type *</label>
                <select
                  name="documentType"
                  value={formData.documentType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select document type</option>
                  <option value="AADHAAR">Aadhaar Card</option>
                  <option value="PAN">PAN Card</option>
                  <option value="PASSPORT">Passport</option>
                  <option value="RESUME">Resume</option>
                  <option value="EDUCATION">Education Certificate</option>
                  <option value="EXPERIENCE">Experience Certificate</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="documents-field">
                <label>Document Name</label>
                <input
                  type="text"
                  name="documentName"
                  value={formData.documentName}
                  onChange={handleChange}
                  placeholder="Example: Aadhaar Front Copy"
                  maxLength="150"
                />
              </div>

              <div className="documents-field">
                <label>File Path</label>
                <input
                  type="text"
                  name="filePath"
                  value={formData.filePath}
                  onChange={handleChange}
                  placeholder="Enter document file path"
                  maxLength="255"
                />
              </div>
            </div>

            <div className="documents-form-note">
              <FolderOpen size={17} />
              This version stores document information and a file path.
              It does not upload the actual file.
            </div>

            <div className="documents-form-actions">
              <button
                type="button"
                className="documents-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setFormData(initialForm);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="documents-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Document"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="documents-summary-card">
        <div className="documents-summary-icon">
          <FileText size={25} />
        </div>

        <div>
          <p>Total Documents</p>
          <h2>{loading ? "..." : documents.length}</h2>
        </div>
      </div>

      <div className="documents-table-card">
        <div className="documents-table-heading">
          <div>
            <h2>Document Records</h2>
            <p>Registered employee documents</p>
          </div>

          {!isEmployee && <form className="documents-search" onSubmit={handleSearch}>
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
          <p className="documents-loading">Loading documents...</p>
        ) : (
          <div className="documents-table-scroll">
            <table className="documents-table">
              <thead>
                <tr>
                  <th>Document ID</th>
                  <th>Employee ID</th>
                  <th>Document Type</th>
                  <th>Document Name</th>
                  <th>File Path</th>
                  <th>Uploaded At</th>
                  {!isEmployee && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan={isEmployee ? 6 : 7} className="documents-empty">
                      No document records found.
                    </td>
                  </tr>
                ) : (
                  documents.map((document) => (
                    <tr key={document.documentId}>
                      <td>{document.documentId}</td>
                      <td>{document.employeeId}</td>
                      <td>{document.documentType}</td>
                      <td>{document.documentName || "-"}</td>
                      <td className="document-path">
                        {document.filePath || "-"}
                      </td>
                      <td>
                        {document.uploadedAt
                          ? new Date(document.uploadedAt).toLocaleString()
                          : "-"}
                      </td>
                      {!isEmployee && <td><button type="button" className="row-danger-button" disabled={deletingId === document.documentId} onClick={() => handleDelete(document)}><Trash2 size={14} />{deletingId === document.documentId ? "Deleting..." : "Delete"}</button></td>}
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

export default EmployeeDocuments;
