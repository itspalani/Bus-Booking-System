
import { useEffect, useState } from "react";
import api from "../../api/api";
import "./CancellationManagement.css";

const CancellationManagement = () => {
  const [cancellations, setCancellations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadCancellations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/cancellations/admin/all");
      setCancellations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load cancellations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCancellations();
  }, []);

  const updateRefundStatus = async (cancellationId, refundStatus) => {
    try {
      setUpdatingId(cancellationId);
      setError("");
      setMessage("");

      await api.put(
        `/cancellations/admin/${cancellationId}/refund-status`,
        { refundStatus }
      );

      setMessage("Refund status updated successfully!");
      await loadCancellations();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update refund status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getRefundClass = (status) => {
    if (status === "COMPLETED") return "refund-completed";
    if (status === "PENDING") return "refund-pending";
    if (status === "NOT_APPLICABLE") return "refund-na";
    return "refund-default";
  };

  const pendingCount = cancellations.filter(
    (item) => item.refundStatus === "PENDING"
  ).length;

  const completedCount = cancellations.filter(
    (item) => item.refundStatus === "COMPLETED"
  ).length;

  const notApplicableCount = cancellations.filter(
    (item) => item.refundStatus === "NOT_APPLICABLE"
  ).length;

  return (
    <div className="cancellation-management">

      <div className="cancellation-heading">
        <div>
          <h2>Cancellation Management</h2>
          <p>Manage cancelled bookings and refund status</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadCancellations}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>

      <div className="cancellation-summary">

        <div className="cancellation-summary-card">
          <h6>Total Cancellations</h6>
          <h3>{cancellations.length}</h3>
        </div>

        <div className="cancellation-summary-card">
          <h6>Refund Pending</h6>
          <h3>{pendingCount}</h3>
        </div>

        <div className="cancellation-summary-card">
          <h6>Refund Completed</h6>
          <h3>{completedCount}</h3>
        </div>

        <div className="cancellation-summary-card">
          <h6>No Refund Required</h6>
          <h3>{notApplicableCount}</h3>
        </div>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      <div className="cancellation-table-card">
        <h5>All Cancellations</h5>

        {loading ? (
          <p className="cancellation-message">
            Loading cancellations...
          </p>
        ) : cancellations.length === 0 ? (
          <p className="cancellation-message">
            No cancellations found.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table cancellation-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Booking Number</th>
                  <th>Customer</th>
                  <th>Reason</th>
                  <th>Cancellation Date</th>
                  <th>Refund Status</th>
                  <th>Update Refund</th>
                </tr>
              </thead>

              <tbody>
                {cancellations.map((item) => (
                  <tr key={item.cancellationId}>

                    <td>{item.cancellationId}</td>

                    <td>
                      {item.booking?.bookingNumber || "-"}
                    </td>

                    <td>
                      {item.user?.fullName ||
                        item.user?.email ||
                        "-"}
                    </td>

                    <td className="cancellation-reason">
                      {item.reason || "-"}
                    </td>

                    <td>
                      {item.cancellationDate
                        ? new Date(item.cancellationDate).toLocaleString()
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`refund-status ${getRefundClass(
                          item.refundStatus
                        )}`}
                      >
                        {item.refundStatus}
                      </span>
                    </td>

                    <td>
                      {item.refundStatus === "NOT_APPLICABLE" ? (
                        <span className="text-muted">
                          Not required
                        </span>
                      ) : (
                        <select
                          className="form-select refund-select"
                          value={item.refundStatus || "PENDING"}
                          disabled={updatingId === item.cancellationId}
                          onChange={(e) =>
                            updateRefundStatus(
                              item.cancellationId,
                              e.target.value
                            )
                          }
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="FAILED">FAILED</option>
                        </select>
                      )}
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

export default CancellationManagement;
