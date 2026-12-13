
import { useEffect, useState } from "react";
import api from "../../api/api";

function BusManagement() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    busName: "",
    busNumber: "",
    busType: "AC",
    totalSeats: "",
    amenities: ""
  });

  // Get all buses
  const getBuses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/buses");

      setBuses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Get Buses Error:", error);
      showMessage(
        error.response?.data?.message || "Unable to load buses",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBuses();
  }, []);

  // Show message
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Handle input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Clear form
  const resetForm = () => {
    setFormData({
      busName: "",
      busNumber: "",
      busType: "AC",
      totalSeats: "",
      amenities: ""
    });

    setEditId(null);
  };

  // Add or Update bus
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const busData = {
      busName: formData.busName.trim(),
      busNumber: formData.busNumber.trim(),
      busType: formData.busType,
      totalSeats: Number(formData.totalSeats),
      amenities: formData.amenities.trim()
    };

    try {
      if (editId) {
        await api.put(`/admin/buses/${editId}`, busData);
        showMessage("Bus updated successfully!");
      } else {
        await api.post("/admin/buses", busData);
        showMessage("Bus added successfully!");
      }

      resetForm();
      getBuses();
    } catch (error) {
      console.error("Save Bus Error:", error);

      showMessage(
        error.response?.data?.message || "Unable to save bus",
        "danger"
      );
    }
  };

  // Edit bus
  const handleEdit = (bus) => {
    setEditId(bus.busId);

    setFormData({
      busName: bus.busName || "",
      busNumber: bus.busNumber || "",
      busType: bus.busType || "AC",
      totalSeats: bus.totalSeats || "",
      amenities: bus.amenities || ""
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete bus
  const handleDelete = async (busId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this bus?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/buses/${busId}`);

      showMessage("Bus deleted successfully!");
      getBuses();
    } catch (error) {
      console.error("Delete Bus Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to delete bus. It may be linked to schedules.",
        "danger"
      );
    }
  };

  return (
    <div className="bus-management">

      {/* Page Heading */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h3>Bus Management</h3>
          <p className="text-muted mb-0">
            Add, update and manage buses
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
          Add New Bus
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

      {/* Bus Form */}
      <div className="card bus-form-card mb-4">
        <div className="card-body p-4">

          <h5 className="mb-3">
            {editId ? "Update Bus" : "Add New Bus"}
          </h5>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">Bus Name</label>

                <input
                  type="text"
                  className="form-control"
                  name="busName"
                  value={formData.busName}
                  onChange={handleChange}
                  placeholder="Enter bus name"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Bus Number</label>

                <input
                  type="text"
                  className="form-control"
                  name="busNumber"
                  value={formData.busNumber}
                  onChange={handleChange}
                  placeholder="TN30AB1234"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Bus Type</label>

                <select
                  className="form-select"
                  name="busType"
                  value={formData.busType}
                  onChange={handleChange}
                  required
                >
                  <option value="AC">AC</option>
                  <option value="NON_AC">NON AC</option>
                  <option value="SLEEPER">SLEEPER</option>
                  <option value="SEATER">SEATER</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Total Seats</label>

                <input
                  type="number"
                  className="form-control"
                  name="totalSeats"
                  value={formData.totalSeats}
                  onChange={handleChange}
                  placeholder="Enter total seats"
                  min="1"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">Amenities</label>

                <textarea
                  className="form-control"
                  name="amenities"
                  value={formData.amenities}
                  onChange={handleChange}
                  placeholder="AC, WiFi, Charging Point"
                  rows="3"
                ></textarea>
              </div>

              <div className="col-12 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <i className={`bi ${editId ? "bi-pencil-square" : "bi-plus-circle"} me-2`}></i>
                  {editId ? "Update Bus" : "Save Bus"}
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

      {/* Bus Table */}
      <div className="card bus-table-card">
        <div className="card-body p-4">

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Bus List</h5>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={getBuses}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2 mb-0">Loading buses...</p>
            </div>
          ) : buses.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-bus-front display-4 text-secondary"></i>
              <h6 className="mt-3">No buses found</h6>
              <p className="text-muted">
                Add your first bus using the form above.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Bus Name</th>
                    <th>Bus Number</th>
                    <th>Bus Type</th>
                    <th>Total Seats</th>
                    <th>Amenities</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {buses.map((bus) => (
                    <tr key={bus.busId}>
                      <td>{bus.busId}</td>
                      <td>{bus.busName}</td>
                      <td>{bus.busNumber}</td>
                      <td>{bus.busType}</td>
                      <td>{bus.totalSeats}</td>
                      <td>{bus.amenities || "-"}</td>

                      <td>
                        <span
                          className={`badge ${
                            bus.status === "ACTIVE"
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {bus.status}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(bus)}
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(bus.busId)}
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

export default BusManagement;
