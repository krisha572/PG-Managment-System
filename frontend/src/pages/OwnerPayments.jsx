import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  CreditCard,
  IndianRupee,
  CheckCircle,
  Clock,
  X,
} from "lucide-react";
import API from "../api";
import "./OwnerPayments.css";

function OwnerPayments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/payments");
      const data = response.data;

      setPayments(
        Array.isArray(data)
          ? data
          : data.payments || data.data || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Payments load nahi ho paaye."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const updateStatus = async (paymentId, status) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.put(`/payments/${paymentId}`, { status });

      setMessage("Payment status successfully updated.");
      setSelectedPayment(null);
      await fetchPayments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Payment update nahi hua."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const studentName =
      payment.user?.name ||
      payment.student?.name ||
      "";

    const text = search.toLowerCase();

    const matchesSearch =
      studentName.toLowerCase().includes(text) ||
      String(payment.description || "").toLowerCase().includes(text) ||
      String(payment.paymentMethod || "").toLowerCase().includes(text);

    const matchesStatus =
      statusFilter === "All" || payment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalAmount = payments.reduce(
    (sum, payment) =>
      sum + Number(payment.amount || 0),
    0
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  );

  const collectedAmount = paidPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const pendingAmount = pendingPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="owner-payments">
      <div className="payments-header">
        <div>
          <h2>Payments & Rent</h2>
          <p>Manage student rent payments and payment records.</p>
        </div>

        <button
          className="payments-refresh-btn"
          onClick={fetchPayments}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {message && <div className="payments-success">{message}</div>}
      {error && <div className="payments-error">{error}</div>}

      <div className="payments-summary">
        <div className="payments-summary-card">
          <div className="payments-summary-icon purple">
            <CreditCard />
          </div>
          <div>
            <span>Total Payments</span>
            <h3>{payments.length}</h3>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon green">
            <IndianRupee />
          </div>
          <div>
            <span>Collected Amount</span>
            <h3>₹{collectedAmount.toLocaleString("en-IN")}</h3>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon orange">
            <Clock />
          </div>
          <div>
            <span>Pending Amount</span>
            <h3>₹{pendingAmount.toLocaleString("en-IN")}</h3>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon blue">
            <IndianRupee />
          </div>
          <div>
            <span>Total Recorded</span>
            <h3>₹{totalAmount.toLocaleString("en-IN")}</h3>
          </div>
        </div>
      </div>

      <div className="payments-list-card">
        <div className="payments-list-header">
          <h3>Payment Records</h3>

          <div className="payments-filters">
            <div className="payments-search">
              <Search size={17} />
              <input
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="payments-empty">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="payments-empty">
            <CreditCard size={40} />
            <h3>No Payment Records</h3>
            <p>Payment records will appear here.</p>
          </div>
        ) : (
          <div className="payments-table-wrapper">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => {
                  const student =
                    payment.user?.name ||
                    payment.student?.name ||
                    "Student";

                  return (
                    <tr key={payment._id}>
                      <td><strong>{student}</strong></td>
                      <td>₹{Number(payment.amount || 0).toLocaleString("en-IN")}</td>
                      <td>{payment.paymentMethod || "—"}</td>
                      <td>{payment.description || "Rent Payment"}</td>
                      <td>{formatDate(payment.createdAt)}</td>
                      <td>
                        <span
                          className={`payments-status ${String(
                            payment.status || "Pending"
                          ).toLowerCase()}`}
                        >
                          {payment.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="payments-action-btn"
                          onClick={() => setSelectedPayment(payment)}
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPayment && (
        <div className="payments-modal-overlay">
          <div className="payments-modal">
            <div className="payments-modal-header">
              <h3>Update Payment</h3>
              <button
                onClick={() => setSelectedPayment(null)}
                type="button"
              >
                <X />
              </button>
            </div>

            <p>
              Student:{" "}
              <strong>
                {selectedPayment.user?.name ||
                  selectedPayment.student?.name ||
                  "Student"}
              </strong>
            </p>

            <p>
              Amount:{" "}
              <strong>
                ₹{Number(selectedPayment.amount || 0).toLocaleString("en-IN")}
              </strong>
            </p>

            <label className="payments-modal-label">
              Select Payment Status
            </label>

            <div className="payments-modal-actions">
              <button
                disabled={saving}
                className="payments-paid-btn"
                onClick={() =>
                  updateStatus(selectedPayment._id, "Paid")
                }
              >
                <CheckCircle size={16} />
                Mark Paid
              </button>

              <button
                disabled={saving}
                className="payments-pending-btn"
                onClick={() =>
                  updateStatus(selectedPayment._id, "Pending")
                }
              >
                <Clock size={16} />
                Mark Pending
              </button>

              <button
                disabled={saving}
                className="payments-failed-btn"
                onClick={() =>
                  updateStatus(selectedPayment._id, "Failed")
                }
              >
                Mark Failed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerPayments;