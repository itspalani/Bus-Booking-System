
import { useEffect, useState } from "react";
import api from "../../api/api";

function RouteManagement() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    fromLocation: "",
    toLocation: "",
    distanceKm: "",
    estimatedDuration: ""
  });

  // Show message
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Get all routes
  const getRoutes = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/routes");

      setRoutes(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Get Routes Error:", error);
      showMessage("Unable to load routes. Please check backend.", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getRoutes();
  }, []);

  // Handle input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      fromLocation: "",
      toLocation: "",
      distanceKm: "",
      estimatedDuration: ""
    });

    setEditId(null);
  };

  // Add or Update route
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const routeData = {
      fromLocation: formData.fromLocation.trim(),
      toLocation: formData.toLocation.trim(),
      distanceKm: Number(formData.distanceKm),
      estimatedDuration: formData.estimatedDuration.trim()
    };

    try {
      if (editId) {
        await api.put(`/admin/routes/${editId}`, routeData);
        showMessage("Route updated successfully!");
      } else {
        await api.post("/admin/routes", routeData);
        showMessage("Route added successfully!");
      }

      resetForm();
      await getRoutes();

    } catch (error) {
      console.error("Save Route Error:", error);

      showMessage(
        error.response?.data?.message || "Unable to save route.",
        "danger"
      );
    }
  };

  // Edit route
  const handleEdit = (route) => {
    setEditId(route.routeId);

    setFormData({
      fromLocation: route.fromLocation || "",
      toLocation: route.toLocation || "",
      distanceKm: route.distanceKm ?? "",
      estimatedDuration: route.estimatedDuration || ""
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete route
  const handleDelete = async (routeId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this route?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/routes/${routeId}`);

      showMessage("Route deleted successfully!");
      await getRoutes();

    } catch (error) {
      console.error("Delete Route Error:", error);

      showMessage(
        error.response?.data?.message ||
        "Unable to delete route. It may be linked to bus schedules.",
        "danger"
      );
    }
  };

  return (
    <div className="route-management">

      {/* Heading */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h3>Route Management</h3>
          <p className="text-muted mb-0">
            Add, update and manage bus routes
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setMessage("");
          }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Add New Route
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className={`alert alert-${messageType} alert-dismissible`}>
          {message}

          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
          ></button>
        </div>
      )}

      {/* Route Form */}
      <div className="card route-form-card mb-4">
        <div className="card-body p-4">

          <h5 className="mb-3">
            {editId ? "Update Route" : "Add New Route"}
          </h5>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">From Location</label>

                <input
                  type="text"
                  className="form-control"
                  name="fromLocation"
                  value={formData.fromLocation}
                  onChange={handleChange}
                  placeholder="Example: Salem"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">To Location</label>

                <input
                  type="text"
                  className="form-control"
                  name="toLocation"
                  value={formData.toLocation}
                  onChange={handleChange}
                  placeholder="Example: Bangalore"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Distance (KM)</label>

                <input
                  type="number"
                  className="form-control"
                  name="distanceKm"
                  value={formData.distanceKm}
                  onChange={handleChange}
                  placeholder="Example: 220"
                  min="0.1"
                  step="0.1"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Estimated Duration</label>

                <input
                  type="text"
                  className="form-control"
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  placeholder="Example: 4 Hours"
                  required
                />
              </div>

              <div className="col-12 d-flex gap-2">

                <button type="submit" className="btn btn-primary">
                  <i className={`bi ${editId ? "bi-pencil-square" : "bi-plus-circle"} me-2`}></i>
                  {editId ? "Update Route" : "Save Route"}
                </button>

                {editId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}

              </div>
            </div>
          </form>

        </div>
      </div>

      {/* Route Table */}
      <div className="card route-table-card">
        <div className="card-body p-4">

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Route List</h5>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={getRoutes}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2">Loading routes...</p>
            </div>
          ) : routes.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-signpost-2 display-4 text-secondary"></i>
              <h6 className="mt-3">No Routes Found</h6>
              <p className="text-muted">
                Add your first route using the form above.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Distance (KM)</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {routes.map((route) => (
                    <tr key={route.routeId}>
                      <td>{route.routeId}</td>
                      <td>{route.fromLocation}</td>
                      <td>{route.toLocation}</td>
                      <td>{route.distanceKm} KM</td>
                      <td>{route.estimatedDuration}</td>

                      <td>
                        <div className="d-flex gap-2">

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(route)}
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(route.routeId)}
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}

export default RouteManagement;
