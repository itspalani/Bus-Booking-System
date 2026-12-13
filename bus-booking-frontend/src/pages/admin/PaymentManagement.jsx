
import { useEffect, useState } from "react";
import api from "../../api/api";
import "./PaymentManagement.css";

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments/admin/all");
      setPayments(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load payments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const successCount = payments.filter(
    (payment) => payment.paymentStatus === "SUCCESS"
  ).length;

  const pendingCount = payments.filter(
    (payment) => payment.paymentStatus === "PENDING"
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.paymentStatus === "FAILED"
  ).length;

  const totalAmount = payments
    .filter((payment) => payment.paymentStatus === "SUCCESS")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const getStatusClass = (status) => {
    if (status === "SUCCESS") return "payment-success";
    if (status === "FAILED") return "payment-failed";
    return "payment-pending";
  };

  return (
    <div className="payment-management">

      <div className="payment-heading">
        <div>
          <h2>Payment Management</h2>
          <p>View and monitor all customer payments</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadPayments}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>

      <div className="payment-summary">

        <div className="payment-summary-card">
          <h6>Total Payments</h6>
          <h3>{payments.length}</h3>
        </div>

        <div className="payment-summary-card">
          <h6>Successful</h6>
          <h3>{successCount}</h3>
        </div>

        <div className="payment-summary-card">
          <h6>Pending</h6>
          <h3>{pendingCount}</h3>
        </div>

        <div className="payment-summary-card">
          <h6>Failed</h6>
          <h3>{failedCount}</h3>
        </div>

        <div className="payment-summary-card">
          <h6>Successful Amount</h6>
          <h3>₹{totalAmount.toFixed(2)}</h3>
        </div>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="payment-table-card">
        <h5>All Payments</h5>

        {loading ? (
          <p className="payment-message">Loading payments...</p>
        ) : payments.length === 0 ? (
          <p className="payment-message">No payments found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table payment-table">

              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Booking Number</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Payment Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>{payment.paymentId}</td>

                    <td>
                      {payment.booking?.bookingNumber || "-"}
                    </td>

                    <td>
                      {payment.user?.fullName ||
                        payment.user?.email ||
                        "-"}
                    </td>

                    <td>
                      ₹{Number(payment.amount || 0).toFixed(2)}
                    </td>

                    <td>
                      {payment.paymentMethod || "-"}
                    </td>

                    <td>
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleString()
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`payment-status ${getStatusClass(
                          payment.paymentStatus
                        )}`}
                      >
                        {payment.paymentStatus}
                      </span>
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

export default PaymentManagement;
