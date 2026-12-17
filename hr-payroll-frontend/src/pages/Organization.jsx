import { useCallback, useEffect, useState } from "react";
import { Building2, Plus, RefreshCw, Trash2 } from "lucide-react";
import api from "../services/api";

const ORGANIZATION_TYPES = {
  branches: {
    endpoint: "/branches",
    title: "Branch Management",
    description: "Maintain the branches associated with your organization.",
    id: "branchId",
    name: "branchName",
    singular: "Branch",
    fields: [
      { name: "branchName", label: "Branch Name", required: true },
      { name: "address", label: "Address" },
      { name: "city", label: "City" },
      { name: "status", label: "Status", type: "status" },
    ],
    columns: ["branchName", "city", "address", "status"],
  },
  departments: {
    endpoint: "/departments",
    title: "Department Management",
    description: "Create and review the departments already supported by HR services.",
    id: "departmentId",
    name: "departmentName",
    singular: "Department",
    fields: [
      { name: "departmentName", label: "Department Name", required: true },
      { name: "description", label: "Description" },
      { name: "status", label: "Status", type: "status" },
    ],
    columns: ["departmentName", "description", "status"],
  },
  designations: {
    endpoint: "/designations",
    title: "Designation Management",
    description: "Create and review the designations already supported by HR services.",
    id: "designationId",
    name: "designationName",
    singular: "Designation",
    fields: [
      { name: "designationName", label: "Designation Name", required: true },
      { name: "description", label: "Description" },
      { name: "status", label: "Status", type: "status" },
    ],
    columns: ["designationName", "description", "status"],
  },
};

const emptyValues = (fields) => Object.fromEntries(
  fields.map(({ name, type }) => [name, type === "status" ? true : ""])
);

function Organization({ section = "branches", role }) {
  const config = ORGANIZATION_TYPES[section] || ORGANIZATION_TYPES.branches;
  const [records, setRecords] = useState([]);
  const [formData, setFormData] = useState(() => emptyValues(config.fields));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchRecords = useCallback(async () => {
    try {
      const response = await api.get(config.endpoint);
      setRecords(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Unable to load ${config.title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.title]);

  useEffect(() => {
    let active = true;
    api.get(config.endpoint)
      .then((response) => {
        if (!active) return;
        setRecords(Array.isArray(response.data) ? response.data : []);
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.response?.data?.message || `Unable to load ${config.title.toLowerCase()}.`);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [config.endpoint, config.title]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: name === "status" ? value === "true" : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      await api.post(config.endpoint, formData);
      setMessage(`${config.singular} added successfully.`);
      setFormData(emptyValues(config.fields));
      await fetchRecords();
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Unable to add ${config.singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const labelFor = (field) => config.fields.find((item) => item.name === field)?.label || field;

  const handleDelete = async (record) => {
    const name = record[config.name];
    if (!window.confirm(`Delete ${config.singular.toLowerCase()} “${name}”? This is allowed only when no employees depend on it.`)) return;
    setError("");
    setMessage("");
    setDeletingId(record[config.id]);
    try {
      await api.delete(`${config.endpoint}/${record[config.id]}`);
      setMessage(`${config.singular} deleted successfully.`);
      await fetchRecords();
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Unable to delete this ${config.singular.toLowerCase()}.`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>{config.title}</h1>
        <p>{config.description}</p>
      </div>

      {message && <div className="success-message" role="status">{message}</div>}
      {error && <div className="error-message" role="alert">{error}</div>}

      <div className="organization-grid">
        <section className="organization-form">
          <h3><Plus size={19} /> Add New {config.singular}</h3>
          <form onSubmit={handleSubmit}>
            {config.fields.map((field) => (
              <div key={field.name}>
                <label htmlFor={`organization-${field.name}`}>{field.label}{field.required ? " *" : ""}</label>
                {field.type === "status" ? (
                  <select
                    id={`organization-${field.name}`}
                    name={field.name}
                    value={String(formData[field.name])}
                    onChange={handleChange}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                ) : (
                  <input
                    id={`organization-${field.name}`}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    required={field.required}
                    maxLength={field.name === "description" || field.name === "address" ? 255 : 100}
                  />
                )}
              </div>
            ))}
            <button type="submit" className="primary-button" disabled={saving}>
              <Plus size={17} /> {saving ? "Saving..." : `Add ${config.singular}`}
            </button>
          </form>
        </section>

        <section className="organization-table">
          <div className="table-heading">
            <h3><Building2 size={20} /> {config.title.replace("Management", "List")}</h3>
            <button onClick={() => { setLoading(true); setError(""); void fetchRecords(); }} className="refresh-button" disabled={loading}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
          {loading ? <p>Loading {config.title.toLowerCase()}...</p> : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>ID</th>{config.columns.map((column) => <th key={column}>{labelFor(column)}</th>)}{role === "ADMIN" && <th>Actions</th>}</tr></thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr><td colSpan={config.columns.length + (role === "ADMIN" ? 2 : 1)}>No records found.</td></tr>
                  ) : records.map((record) => (
                    <tr key={record[config.id]}>
                      <td>{record[config.id]}</td>
                      {config.columns.map((column) => (
                        <td key={column}>
                          {column === "status" ? (
                            <span className={record.status ? "status-active" : "status-inactive"}>
                              {record.status ? "Active" : "Inactive"}
                            </span>
                          ) : (record[column] || "—")}
                        </td>
                      ))}
                      {role === "ADMIN" && <td><button type="button" className="row-danger-button" disabled={deletingId === record[config.id]} onClick={() => handleDelete(record)}><Trash2 size={14} />{deletingId === record[config.id] ? "Deleting..." : "Delete"}</button></td>}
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

export default Organization;
