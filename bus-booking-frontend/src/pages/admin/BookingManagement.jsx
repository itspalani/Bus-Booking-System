
import { useEffect, useState } from "react";
import api from "../../api/api";
import "./BookingManagement.css";

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/admin/all");
      setBookings(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const getStatusClass = (status) => {
    if (status === "CONFIRMED") return "booking-status-confirmed";
    if (status === "CANCELLED") return "booking-status-cancelled";
    return "booking-status-pending";
  };

  return (
    <div className="booking-management">
      <div className="booking-heading">
        <div>
          <h2>Booking Management</h2>
          <p>View all customer bus bookings</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadBookings}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>

      <div className="booking-summary">
        <div className="booking-summary-card">
          <h6>Total Bookings</h6>
          <h3>{bookings.length}</h3>
        </div>

        <div className="booking-summary-card">
          <h6>Confirmed</h6>
          <h3>
            {bookings.filter(
              (booking) => booking.bookingStatus === "CONFIRMED"
            ).length}
          </h3>
        </div>

        <div className="booking-summary-card">
          <h6>Cancelled</h6>
          <h3>
            {bookings.filter(
              (booking) => booking.bookingStatus === "CANCELLED"
            ).length}
          </h3>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="booking-table-card">
        <h5>All Bookings</h5>

        {loading ? (
          <p className="booking-message">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="booking-message">No bookings found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table booking-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Booking Number</th>
                  <th>Customer</th>
                  <th>Bus</th>
                  <th>Route</th>
                  <th>Journey Date</th>
                  <th>Seat</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Booking Date</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.bookingId}>
                    <td>{booking.bookingId}</td>

                    <td>{booking.bookingNumber || "-"}</td>

                    <td>
                      {booking.user?.fullName ||
                        booking.user?.email ||
                        "-"}
                    </td>

                    <td>
                      {booking.busSchedule?.bus?.busName || "-"}
                    </td>

                    <td>
                      {booking.busSchedule?.route?.source ||
                        booking.busSchedule?.route?.fromLocation ||
                        "-"}
                      {" - "}
                      {booking.busSchedule?.route?.destination ||
                        booking.busSchedule?.route?.toLocation ||
                        "-"}
                    </td>

                    <td>
                      {booking.busSchedule?.journeyDate || "-"}
                    </td>

                    <td>{booking.seatNumber || "-"}</td>

                    <td>
                      ₹{booking.totalAmount ?? 0}
                    </td>

                    <td>
                      <span
                        className={`booking-status ${getStatusClass(
                          booking.bookingStatus
                        )}`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </td>

                    <td>
                      {booking.bookingDate
                        ? new Date(booking.bookingDate).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingManagement;
