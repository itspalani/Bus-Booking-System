
import { useEffect, useState } from "react";
import api from "../../api/api";

function SeatManagement() {
  const [seats, setSeats] = useState([]);
  const [buses, setBuses] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    busId: "",
    seatNumber: "",
    seatType: "NORMAL",
    seatStatus: "ACTIVE"
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [seatResponse, busResponse] = await Promise.all([
        api.get("/admin/seats"),
        api.get("/admin/buses")
      ]);

      setSeats(seatResponse.data);
      setBuses(busResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load seat details"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      busId: "",
      seatNumber: "",
      seatType: "NORMAL",
      seatStatus: "ACTIVE"
    });

    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setMessage("");
      setError("");

      const seatData = {
        busId: Number(formData.busId),
        seatNumber: formData.seatNumber.trim(),
        seatType: formData.seatType,
        seatStatus: formData.seatStatus
      };

      if (editId) {
        await api.put(`/admin/seats/${editId}`, seatData);
        setMessage("Seat updated successfully!");
      } else {
        await api.post("/admin/seats", seatData);
        setMessage("Seat added successfully!");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save seat"
      );
    }
  };

  const handleEdit = (seat) => {
    setEditId(seat.seatId);

    setFormData({
      busId: String(seat.bus?.busId || ""),
      seatNumber: seat.seatNumber || "",
      seatType: seat.seatType || "NORMAL",
      seatStatus: seat.seatStatus || "ACTIVE"
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleDelete = async (seatId) => {
    if (!window.confirm("Are you sure you want to delete this seat?")) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await api.delete(`/admin/seats/${seatId}`);

      setMessage("Seat deleted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete seat"
      );
    }
  };

  return (
    <div className="seat-management">

      {/* Heading */}
      <div className="seat-heading">
        <h3>Seat Management</h3>
        <p>Manage bus seats and seat availability status.</p>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Seat Form */}
      <div className="card seat-form-card mb-4">

        <div className="card-header bg-white">
          <h5 className="mb-0">
            {editId ? "Update Seat" : "Add New Seat"}
          </h5>
        </div>

        <div className="card-body">

          <form onSubmit={handleSubmit}>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label className="form-label">Select Bus</label>

                <select
                  className="form-select"
                  name="busId"
                  value={formData.busId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose Bus</option>

                  {buses.map((bus) => (
                    <option key={bus.busId} value={bus.busId}>
                      {bus.busName} - {bus.busNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Seat Number</label>

                <input
                  type="text"
                  className="form-control"
                  name="seatNumber"
                  placeholder="Example: A1, A2, B1"
                  value={formData.seatNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Seat Type</label>

                <select
                  className="form-select"
                  name="seatType"
                  value={formData.seatType}
                  onChange={handleChange}
                  required
                >
                  <option value="NORMAL">NORMAL</option>
                  <option value="WINDOW">WINDOW</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Seat Status</label>

                <select
                  className="form-select"
                  name="seatStatus"
                  value={formData.seatStatus}
                  onChange={handleChange}
                  required
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

            </div>

            <button type="submit" className="btn btn-primary me-2">
              {editId ? "Update Seat" : "Add Seat"}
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

          </form>

        </div>
      </div>

      {/* Seat List */}
      <div className="card seat-table-card">

        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Seat List</h5>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={loadData}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Refresh
          </button>
        </div>

        <div className="card-body">

          {loading ? (
            <p className="text-center">Loading seats...</p>
          ) : seats.length === 0 ? (
            <p className="text-center text-muted">
              No seats found.
            </p>
          ) : (

            <div className="table-responsive">

              <table className="table table-hover">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Bus Name</th>
                    <th>Bus Number</th>
                    <th>Seat Number</th>
                    <th>Seat Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {seats.map((seat) => (

                    <tr key={seat.seatId}>

                      <td>{seat.seatId}</td>

                      <td>{seat.bus?.busName || "-"}</td>

                      <td>{seat.bus?.busNumber || "-"}</td>

                      <td>{seat.seatNumber}</td>

                      <td>{seat.seatType}</td>

                      <td>
                        <span
                          className={`badge ${
                            seat.seatStatus === "ACTIVE"
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {seat.seatStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(seat)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(seat.seatId)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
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

export default SeatManagement;
