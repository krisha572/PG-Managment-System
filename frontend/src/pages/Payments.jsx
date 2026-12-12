import { useEffect, useState } from "react";
import API from "../api";
import {
  Wallet,
  IndianRupee,
  CheckCircle,
  Clock,
  Receipt
} from "lucide-react";

import "./Payments.css";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/payments/my");

      setPayments(response.data.payments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load payment details."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalPaid = payments
    .filter((p) => p.status === "Paid")
    .reduce((total, p) => total + Number(p.amount || 0), 0);

  const pendingAmount = payments
    .filter((p) => p.status === "Pending")
    .reduce((total, p) => total + Number(p.amount || 0), 0);

  const latestPayment = payments[0];

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getMonth = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });
  };

  return (
    <section className="user-content">

      <div className="user-welcome">
        <div>
          <h1>My Payments</h1>
          <p>Manage your rent payments and payment history.</p>
        </div>
      </div>

      <div className="user-stat-grid">

        <div className="user-stat-card">
          <div className="user-stat-icon purple">
            <IndianRupee />
          </div>
          <h2>{formatAmount(
            payments.length
              ? payments.reduce((sum, p) => sum + Number(p.amount || 0), 0) /
                payments.length
              : 0
          )}</h2>
          <p>Average Payment</p>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green">
            <CheckCircle />
          </div>
          <h2>{formatAmount(totalPaid)}</h2>
          <p>Total Paid</p>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon orange">
            <Clock />
          </div>
          <h2>{formatAmount(pendingAmount)}</h2>
          <p>Pending Amount</p>
        </div>

      </div>

      <div className="user-room-card">

        <div className="user-section-heading">
          <div>
            <h2>Current Payment</h2>
            <p>Your latest rent information.</p>
          </div>
          <Wallet size={26} />
        </div>

        {loading ? (
          <p>Loading payment details...</p>
        ) : latestPayment ? (
          <div className="room-detail-grid">

            <div>
              <span>Payment Month</span>
              <h3>{getMonth(latestPayment.paymentDate)}</h3>
            </div>

            <div>
              <span>Amount</span>
              <h3>{formatAmount(latestPayment.amount)}</h3>
            </div>

            <div>
              <span>Payment Date</span>
              <h3>{formatDate(latestPayment.paymentDate)}</h3>
            </div>

            <div>
              <span>Payment Status</span>
              <h3 style={{
                color: latestPayment.status === "Paid"
                  ? "#16a34a"
                  : latestPayment.status === "Failed"
                  ? "#dc2626"
                  : "#ea580c"
              }}>
                {latestPayment.status}
              </h3>
            </div>

          </div>
        ) : (
          <p>No payment record available yet.</p>
        )}

      </div>

      <div className="user-activity-card">

        <div className="user-section-heading">
          <div>
            <h2>Payment History</h2>
            <p>Check your previous rent payments.</p>
          </div>
          <Receipt size={25} />
        </div>

        {error && (
          <p style={{ color: "#dc2626", padding: "12px" }}>
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading payment history...</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "650px"
            }}>
              <thead>
                <tr style={{
                  textAlign: "left",
                  background: "#f8fafc"
                }}>
                  <th style={{ padding: "14px" }}>Payment ID</th>
                  <th style={{ padding: "14px" }}>Month</th>
                  <th style={{ padding: "14px" }}>Amount</th>
                  <th style={{ padding: "14px" }}>Date</th>
                  <th style={{ padding: "14px" }}>Method</th>
                  <th style={{ padding: "14px" }}>Status</th>
                </tr>
              </thead>

              <tbody>
                {payments.length > 0 ? (
                  payments.map((payment) => (
                    <tr key={payment._id}>
                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        {payment._id.slice(-6).toUpperCase()}
                      </td>

                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        {getMonth(payment.paymentDate)}
                      </td>

                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        {formatAmount(payment.amount)}
                      </td>

                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        {formatDate(payment.paymentDate)}
                      </td>

                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        {payment.paymentMethod}
                      </td>

                      <td style={{
                        padding: "14px",
                        borderBottom: "1px solid #eee"
                      }}>
                        <span style={{
                          color:
                            payment.status === "Paid"
                              ? "#16a34a"
                              : payment.status === "Failed"
                              ? "#dc2626"
                              : "#ea580c",
                          fontWeight: "bold"
                        }}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{
                      padding: "25px",
                      textAlign: "center"
                    }}>
                      No payment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </section>
  );
}

export default Payments;