
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/api";
import { AuthContext } from "../../context/AuthContext";

import "./UserDashboard.css";

function UserDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const [schedules, setSchedules] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [seats, setSeats] = useState([]);

  const [selectedSchedule, setSelectedSchedule] = useState("");
  const [selectedSeat, setSelectedSeat] = useState("");

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [scheduleResponse, bookingResponse] = await Promise.all([
        api.get("/schedules"),
        api.get("/bookings/my-bookings")
      ]);

      setSchedules(scheduleResponse.data);
      setBookings(bookingResponse.data);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Unable to load dashboard details.");
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleChange = async (scheduleId) => {
    setSelectedSchedule(scheduleId);
    setSelectedSeat("");
    setSeats([]);
    setError("");
    setMessage("");

    if (!scheduleId) {
      return;
    }

    try {
      const schedule = schedules.find(
        (item) => item.scheduleId === Number(scheduleId)
      );

      if (!schedule || !schedule.bus?.busId) {
        setError("Bus details not available.");
        return;
      }

      const response = await api.get(
        `/seats/bus/${schedule.bus.busId}`
      );

      const bookedSeats = bookings
        .filter(
          (booking) =>
            booking.busSchedule?.scheduleId === Number(scheduleId) &&
            booking.bookingStatus !== "CANCELLED"
        )
        .map((booking) => booking.seatNumber);

      const availableSeats = response.data.filter(
        (seat) =>
          seat.seatStatus === "ACTIVE" &&
          !bookedSeats.includes(seat.seatNumber)
      );

      setSeats(availableSeats);
    } catch (err) {
      console.error("Seat loading error:", err);
      setError("Unable to load seats.");
    }
  };

  const handleBooking = async () => {
    if (!selectedSchedule || !selectedSeat) {
      setError("Please select a schedule and seat.");
      return;
    }

    try {
      setBookingLoading(true);
      setError("");
      setMessage("");

      await api.post("/bookings", {
        scheduleId: Number(selectedSchedule),
        seatNumber: selectedSeat
      });

      setMessage("Bus booking successful!");

      setSelectedSchedule("");
      setSelectedSeat("");
      setSeats([]);

      await loadDashboard();
    } catch (err) {
      console.error("Booking error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Booking failed. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.put(`/bookings/${bookingId}/cancel`);

      setMessage("Booking cancelled successfully.");

      await loadDashboard();
    } catch (err) {
      console.error("Cancellation error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to cancel booking."
      );
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  const activeBookings = bookings.filter(
    (booking) => booking.bookingStatus !== "CANCELLED"
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.bookingStatus === "CANCELLED"
  );

  if (loading) {
    return (
      <div className="user-dashboard">
        <div className="text-center p-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-3">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard">

      {/* Navbar */}
      <nav className="user-navbar">
        <div className="user-brand">
          <i className="bi bi-bus-front-fill"></i>
          Bus Booking
        </div>

        <div className="user-navbar-right">
          <span className="user-navbar-name">
            <i className="bi bi-person-circle me-2"></i>
            {user?.fullName || user?.email || "User"}
          </span>

          <button
            className="user-logout-btn"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>
      </nav>

      <div className="user-container">

        {/* Welcome */}
        <div className="user-welcome">
          <div>
            <h2>
              Welcome, {user?.fullName || "User"}!
            </h2>

            <p>
              Book your bus tickets and manage your journeys.
            </p>
          </div>

          <div className="welcome-icon">
            <i className="bi bi-bus-front"></i>
          </div>
        </div>

        {/* Alerts */}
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

        {/* Dashboard Cards */}
        <div className="user-stats">

          <div className="user-stat-card">
            <div className="stat-icon blue">
              <i className="bi bi-bus-front"></i>
            </div>

            <div>
              <h3>{schedules.length}</h3>
              <p>Available Schedules</p>
            </div>
          </div>

          <div className="user-stat-card">
            <div className="stat-icon green">
              <i className="bi bi-ticket-perforated"></i>
            </div>

            <div>
              <h3>{activeBookings.length}</h3>
              <p>My Bookings</p>
            </div>
          </div>

          <div className="user-stat-card">
            <div className="stat-icon red">
              <i className="bi bi-x-circle"></i>
            </div>

            <div>
              <h3>{cancelledBookings.length}</h3>
              <p>Cancelled Bookings</p>
            </div>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="user-quick-actions">
          <button
            className="payment-navigation-btn"
            onClick={() => navigate("/user/payments")}
          >
            <i className="bi bi-credit-card me-2"></i>
            Payment & Tickets
          </button>

          <button
            className="refresh-navigation-btn"
            onClick={loadDashboard}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh
          </button>
        </div>

        {/* Booking Section */}
        <div className="user-content-card">

          <div className="user-section-title">
            <h4>
              <i className="bi bi-search me-2"></i>
              Book Your Bus
            </h4>

            <p>Select your journey and seat.</p>
          </div>

          <div className="row">

            {/* Schedule */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Select Bus Schedule
              </label>

              <select
                className="form-select"
                value={selectedSchedule}
                onChange={(e) =>
                  handleScheduleChange(e.target.value)
                }
              >
                <option value="">Choose Schedule</option>

                {schedules.map((schedule) => (
                  <option
                    key={schedule.scheduleId}
                    value={schedule.scheduleId}
                  >
                    {schedule.route?.fromLocation} to{" "}
                    {schedule.route?.toLocation} |{" "}
                    {formatDate(schedule.journeyDate)} | ₹
                    {schedule.ticketPrice}
                  </option>
                ))}
              </select>
            </div>

            {/* Seat */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Select Seat
              </label>

              <select
                className="form-select"
                value={selectedSeat}
                onChange={(e) => setSelectedSeat(e.target.value)}
                disabled={!selectedSchedule}
              >
                <option value="">Choose Seat</option>

                {seats.map((seat) => (
                  <option
                    key={seat.seatId}
                    value={seat.seatNumber}
                  >
                    {seat.seatNumber} - {seat.seatType}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {selectedSchedule && (
            <div className="selected-bus-details">
              {(() => {
                const schedule = schedules.find(
                  (item) =>
                    item.scheduleId === Number(selectedSchedule)
                );

                if (!schedule) return null;

                return (
                  <>
                    <h6>Selected Bus Details</h6>

                    <p>
                      <strong>Bus:</strong>{" "}
                      {schedule.bus?.busName}
                    </p>

                    <p>
                      <strong>Bus Number:</strong>{" "}
                      {schedule.bus?.busNumber}
                    </p>

                    <p>
                      <strong>Journey:</strong>{" "}
                      {schedule.route?.fromLocation} to{" "}
                      {schedule.route?.toLocation}
                    </p>

                    <p>
                      <strong>Departure:</strong>{" "}
                      {schedule.departureTime}
                    </p>

                    <p>
                      <strong>Arrival:</strong>{" "}
                      {schedule.arrivalTime}
                    </p>

                    <p>
                      <strong>Ticket Price:</strong>{" "}
                      ₹{schedule.ticketPrice}
                    </p>
                  </>
                );
              })()}
            </div>
          )}

          <button
            className="book-bus-btn"
            onClick={handleBooking}
            disabled={
              bookingLoading ||
              !selectedSchedule ||
              !selectedSeat
            }
          >
            {bookingLoading ? "Booking..." : "Book Now"}

            <i className="bi bi-arrow-right ms-2"></i>
          </button>

        </div>

        {/* My Bookings */}
        <div className="user-content-card">

          <div className="user-section-title">
            <h4>
              <i className="bi bi-ticket-detailed me-2"></i>
              My Bookings
            </h4>

            <p>View and manage your bus bookings.</p>
          </div>

          <div className="table-responsive">

            <table className="table user-booking-table">

              <thead>
                <tr>
                  <th>Booking Number</th>
                  <th>Journey</th>
                  <th>Journey Date</th>
                  <th>Seat</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {bookings.length > 0 ? (
                  bookings.map((booking) => (

                    <tr key={booking.bookingId}>

                      <td>
                        {booking.bookingNumber}
                      </td>

                      <td>
                        {booking.busSchedule?.route?.fromLocation}
                        {" - "}
                        {booking.busSchedule?.route?.toLocation}
                      </td>

                      <td>
                        {formatDate(
                          booking.busSchedule?.journeyDate
                        )}
                      </td>

                      <td>
                        {booking.seatNumber}
                      </td>

                      <td>
                        ₹{booking.totalAmount}
                      </td>

                      <td>
                        <span
                          className={`booking-status ${
                            booking.bookingStatus === "CONFIRMED"
                              ? "confirmed"
                              : booking.bookingStatus === "CANCELLED"
                              ? "cancelled"
                              : "pending"
                          }`}
                        >
                          {booking.bookingStatus}
                        </span>
                      </td>

                      <td>
                        {booking.bookingStatus !== "CANCELLED" ? (
                          <button
                            className="cancel-booking-btn"
                            onClick={() =>
                              handleCancelBooking(booking.bookingId)
                            }
                          >
                            Cancel
                          </button>
                        ) : (
                          <span className="text-muted">
                            Cancelled
                          </span>
                        )}
                      </td>

                    </tr>

                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No bookings found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </div>
  );
}

export default UserDashboard;
