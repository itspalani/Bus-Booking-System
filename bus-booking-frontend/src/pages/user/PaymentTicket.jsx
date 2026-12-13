
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "./PaymentTicket.css";

function PaymentTicket() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [selectedBooking, setSelectedBooking] = useState("");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadPaymentDetails();
  }, []);

  const loadPaymentDetails = async () => {
    try {
      setLoading(true);

      const [bookingResponse, paymentResponse, ticketResponse] =
        await Promise.all([
          api.get("/bookings/my-bookings"),
          api.get("/payments/my-payments"),
          api.get("/tickets/my-tickets")
        ]);

      setBookings(bookingResponse.data);
      setPayments(paymentResponse.data);
      setTickets(ticketResponse.data);

    } catch (err) {
      console.error("Payment loading error:", err);
      setError("Unable to load payment details.");
    } finally {
      setLoading(false);
    }
  };

  // Load Razorpay Checkout
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {

      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);

      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // Create Order and Open Razorpay
  const handlePayment = async () => {

    if (!selectedBooking) {
      setError("Please select a booking.");
      return;
    }

    const bookingId = Number(selectedBooking);

    const existingPayment = payments.find(
      (payment) => payment.booking?.bookingId === bookingId
    );

    if (existingPayment) {
      setError("Payment already exists for this booking.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setMessage("");

      // Step 1: Load Razorpay checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setError("Unable to load Razorpay. Check your internet connection.");
        return;
      }

      // Step 2: Create Razorpay Order in backend
      const orderResponse = await api.post("/payments", {
        bookingId: bookingId,
        paymentMethod: "RAZORPAY"
      });

      const orderData = orderResponse.data;

      // Step 3: Open Razorpay Checkout
      const options = {
        key: orderData.keyId,

        amount: orderData.amount,

        currency: orderData.currency,

        name: "Bus Booking System",

        description: "Bus Ticket Payment",

        order_id: orderData.razorpayOrderId,

        handler: async function (response) {

          try {

            // Step 4: Verify payment in backend
            const verifyResponse = await api.post(
              "/payments/verify",
              {
                paymentId: orderData.paymentId,

                razorpayOrderId:
                  response.razorpay_order_id,

                razorpayPaymentId:
                  response.razorpay_payment_id,

                razorpaySignature:
                  response.razorpay_signature
              }
            );

            if (verifyResponse.data.paymentStatus === "SUCCESS") {

              // Step 5: Generate ticket after verification
              await api.post(
                `/tickets/generate/${bookingId}`
              );

              setMessage(
                "Payment successful! Your ticket has been generated."
              );

              setSelectedBooking("");

              await loadPaymentDetails();

            } else {
              setError("Payment verification was not successful.");
            }

          } catch (err) {

            console.error("Payment verification error:", err);

            setError(
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Payment verification failed."
            );

            await loadPaymentDetails();
          }
        },

        modal: {
          ondismiss: function () {
            setMessage(
              "Payment window closed. Payment status is pending until verified."
            );
          }
        },

        theme: {
          color: "#0d6efd"
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Razorpay payment failed:", response.error);

        setError(
          response.error?.description ||
          "Payment failed. Please contact support."
        );
      });

      razorpay.open();

    } catch (err) {

      console.error("Payment error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to create payment order."
      );

    } finally {
      setProcessing(false);
    }
  };

  const getPaymentStatus = (bookingId) => {
    const payment = payments.find(
      (item) => item.booking?.bookingId === bookingId
    );

    return payment?.paymentStatus || "NOT PAID";
  };

  const getTicket = (bookingId) => {
    return tickets.find(
      (ticket) => ticket.booking?.bookingId === bookingId
    );
  };

  if (loading) {
    return (
      <div className="payment-ticket">
        <div className="text-center p-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-ticket">

      <div className="payment-header">
        <div>
          <h2>Payment & Tickets</h2>
          <p>Manage your bus booking payments and tickets.</p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={() => navigate("/user")}
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Dashboard
        </button>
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

      {/* Payment Form */}
      <div className="payment-card">

        <h5>
          <i className="bi bi-credit-card me-2"></i>
          Make Payment
        </h5>

        <div className="row mt-3">

          <div className="col-md-12 mb-3">

            <label className="form-label">
              Select Booking
            </label>

            <select
              className="form-select"
              value={selectedBooking}
              onChange={(e) =>
                setSelectedBooking(e.target.value)
              }
            >
              <option value="">
                Choose Booking
              </option>

              {bookings
                .filter(
                  (booking) =>
                    booking.bookingStatus !== "CANCELLED" &&
                    !payments.some(
                      (payment) =>
                        payment.booking?.bookingId ===
                        booking.bookingId
                    )
                )
                .map((booking) => (
                  <option
                    key={booking.bookingId}
                    value={booking.bookingId}
                  >
                    {booking.bookingNumber} - ₹
                    {booking.totalAmount}
                  </option>
                ))}
            </select>

          </div>

        </div>

        <div className="alert alert-info">
          <i className="bi bi-shield-check me-2"></i>
          Secure payment powered by Razorpay.
          Choose UPI, Card or Net Banking in the payment window.
        </div>

        <button
          className="btn btn-primary"
          onClick={handlePayment}
          disabled={processing || !selectedBooking}
        >
          {processing ? "Please wait..." : "Pay Now"}
        </button>

      </div>

      {/* Payment History */}
      <div className="payment-card">

        <h5>
          <i className="bi bi-wallet2 me-2"></i>
          My Payments
        </h5>

        <div className="table-responsive mt-3">

          <table className="table table-hover">

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Booking Number</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment.paymentId}>

                    <td>{payment.paymentId}</td>

                    <td>
                      {payment.booking?.bookingNumber || "-"}
                    </td>

                    <td>₹{payment.amount}</td>

                    <td>{payment.paymentMethod}</td>

                    <td>
                      <span
                        className={`status-label ${
                          payment.paymentStatus === "SUCCESS"
                            ? "status-success"
                            : payment.paymentStatus === "FAILED"
                            ? "status-failed"
                            : "status-pending"
                        }`}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center">
                    No payments found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Tickets */}
      <div className="payment-card">

        <h5>
          <i className="bi bi-ticket-perforated me-2"></i>
          My Tickets
        </h5>

        <div className="row mt-3">

          {tickets.length > 0 ? (
            tickets.map((ticket) => (
              <div
                className="col-md-6 mb-3"
                key={ticket.ticketId}
              >

                <div className="ticket-box">

                  <h6>Bus Booking Ticket</h6>

                  <p>
                    <strong>Ticket Number:</strong>{" "}
                    {ticket.ticketNumber}
                  </p>

                  <p>
                    <strong>Booking Number:</strong>{" "}
                    {ticket.booking?.bookingNumber || "-"}
                  </p>

                  <p>
                    <strong>Seat Number:</strong>{" "}
                    {ticket.booking?.seatNumber || "-"}
                  </p>

                  <p>
                    <strong>Amount:</strong>{" "}
                    ₹{ticket.booking?.totalAmount || "-"}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    {ticket.ticketStatus}
                  </p>

                  <small>
                    Generated:{" "}
                    {ticket.generatedDate
                      ? new Date(
                          ticket.generatedDate
                        ).toLocaleString()
                      : "-"}
                  </small>

                </div>

              </div>
            ))
          ) : (
            <div className="col-12 text-center text-muted">
              No tickets generated yet.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default PaymentTicket;
