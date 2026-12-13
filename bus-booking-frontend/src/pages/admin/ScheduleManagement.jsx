
import { useEffect, useState } from "react";
import api from "../../api/api";

function ScheduleManagement() {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    busId: "",
    routeId: "",
    journeyDate: "",
    departureTime: "",
    arrivalTime: "",
    ticketPrice: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [scheduleResponse, busResponse, routeResponse] =
        await Promise.all([
          api.get("/admin/schedules"),
          api.get("/admin/buses"),
          api.get("/admin/routes")
        ]);

      setSchedules(scheduleResponse.data);
      setBuses(busResponse.data);
      setRoutes(routeResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load schedule details"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const resetForm = () => {
    setFormData({
      busId: "",
      routeId: "",
      journeyDate: "",
      departureTime: "",
      arrivalTime: "",
      ticketPrice: ""
    });

    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const scheduleData = {
        busId: Number(formData.busId),
        routeId: Number(formData.routeId),
        journeyDate: formData.journeyDate,
        departureTime: formData.departureTime + ":00",
        arrivalTime: formData.arrivalTime + ":00",
        ticketPrice: Number(formData.ticketPrice)
      };

      if (editId) {
        await api.put(`/admin/schedules/${editId}`, scheduleData);
        setMessage("Schedule updated successfully!");
      } else {
        await api.post("/admin/schedules", scheduleData);
        setMessage("Schedule added successfully!");
      }

      resetForm();
      loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong"
      );
    }
  };

  const handleEdit = (schedule) => {
    setEditId(schedule.scheduleId);

    setFormData({
      busId: schedule.bus?.busId || "",
      routeId: schedule.route?.routeId || "",
      journeyDate: schedule.journeyDate || "",
      departureTime: schedule.departureTime?.substring(0, 5) || "",
      arrivalTime: schedule.arrivalTime?.substring(0, 5) || "",
      ticketPrice: schedule.ticketPrice || ""
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleDelete = async (scheduleId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this schedule?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/schedules/${scheduleId}`);

      setMessage("Schedule deleted successfully!");
      setError("");

      loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete schedule"
      );
    }
  };

  return (
    <div className="schedule-management">

      <div className="schedule-heading">
        <h3>Schedule Management</h3>
        <p>Manage bus journey schedules.</p>
      </div>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* ADD / UPDATE FORM */}

      <div className="card schedule-form-card mb-4">
        <div className="card-header bg-white">
          <h5 className="mb-0">
            {editId ? "Update Schedule" : "Add New Schedule"}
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
                <label className="form-label">Select Route</label>

                <select
                  className="form-select"
                  name="routeId"
                  value={formData.routeId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose Route</option>

                  {routes.map((route) => (
                    <option key={route.routeId} value={route.routeId}>
                      {route.fromLocation} - {route.toLocation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Journey Date</label>

                <input
                  type="date"
                  className="form-control"
                  name="journeyDate"
                  value={formData.journeyDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Departure Time</label>

                <input
                  type="time"
                  className="form-control"
                  name="departureTime"
                  value={formData.departureTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Arrival Time</label>

                <input
                  type="time"
                  className="form-control"
                  name="arrivalTime"
                  value={formData.arrivalTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Ticket Price (₹)</label>

                <input
                  type="number"
                  className="form-control"
                  name="ticketPrice"
                  placeholder="Enter ticket price"
                  value={formData.ticketPrice}
                  onChange={handleChange}
                  min="1"
                  step="0.01"
                  required
                />
              </div>

            </div>

            <button type="submit" className="btn btn-primary me-2">
              {editId ? "Update Schedule" : "Add Schedule"}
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

      {/* SCHEDULE TABLE */}

      <div className="card schedule-table-card">

        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Schedule List</h5>

          <button
            className="btn btn-outline-primary btn-sm"
            onClick={loadData}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Refresh
          </button>
        </div>

        <div className="card-body">

          {loading ? (
            <p className="text-center">Loading schedules...</p>
          ) : schedules.length === 0 ? (
            <p className="text-center text-muted">
              No schedules found.
            </p>
          ) : (

            <div className="table-responsive">

              <table className="table table-hover">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Bus</th>
                    <th>Route</th>
                    <th>Journey Date</th>
                    <th>Departure</th>
                    <th>Arrival</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {schedules.map((schedule) => (

                    <tr key={schedule.scheduleId}>

                      <td>{schedule.scheduleId}</td>

                      <td>
                        {schedule.bus?.busName || "-"}
                        <br />
                        <small>
                          {schedule.bus?.busNumber || ""}
                        </small>
                      </td>

                      <td>
                        {schedule.route?.fromLocation || "-"}
                        {" - "}
                        {schedule.route?.toLocation || "-"}
                      </td>

                      <td>{schedule.journeyDate}</td>

                      <td>{schedule.departureTime}</td>

                      <td>{schedule.arrivalTime}</td>

                      <td>₹{schedule.ticketPrice}</td>

                      <td>
                        <span className="badge bg-success">
                          {schedule.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(schedule)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            handleDelete(schedule.scheduleId)
                          }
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

export default ScheduleManagement;
