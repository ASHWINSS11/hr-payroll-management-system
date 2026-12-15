
import { useEffect, useState } from "react";
import { Plus, RefreshCw, Building2 } from "lucide-react";
import api from "../services/api";

function Organization() {

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    branchName: "",
    address: "",
    city: "",
    status: true
  });

  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/branches");
      setBranches(response.data);

    } catch (err) {
      console.error(err);
      setError("Unable to load branches. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: name === "status" ? value === "true" : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setMessage("");
      setError("");

      await api.post("/branches", formData);

      setMessage("Branch added successfully!");

      setFormData({
        branchName: "",
        address: "",
        city: "",
        status: true
      });

      fetchBranches();

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to add branch."
      );
    }
  };

  return (
    <div className="dashboard">

      <div className="welcome-section">
        <h1>Organization Management</h1>
        <p>Manage your organization's branches.</p>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <div className="organization-grid">

        <div className="organization-form">

          <h3><Plus size={19} /> Add New Branch</h3>

          <form onSubmit={handleSubmit}>

            <label>Branch Name</label>
            <input
              type="text"
              name="branchName"
              value={formData.branchName}
              onChange={handleChange}
              placeholder="Enter branch name"
              required
            />

            <label>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter address"
            />

            <label>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
            />

            <label>Status</label>
            <select
              name="status"
              value={String(formData.status)}
              onChange={handleChange}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <button type="submit" className="primary-button">
              <Plus size={18} /> Add Branch
            </button>

          </form>

        </div>

        <div className="organization-table">

          <div className="table-heading">
            <h3><Building2 size={20} /> Branch List</h3>

            <button onClick={fetchBranches} className="refresh-button">
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading branches...</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Branch Name</th>
                    <th>City</th>
                    <th>Address</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {branches.length === 0 ? (
                    <tr>
                      <td colSpan="5">No branches found.</td>
                    </tr>
                  ) : (
                    branches.map((branch) => (
                      <tr key={branch.branchId}>
                        <td>{branch.branchId}</td>
                        <td>{branch.branchName}</td>
                        <td>{branch.city || "-"}</td>
                        <td>{branch.address || "-"}</td>
                        <td>
                          <span className={
                            branch.status ? "status-active" : "status-inactive"
                          }>
                            {branch.status ? "Active" : "Inactive"}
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

    </div>
  );
}

export default Organization;
