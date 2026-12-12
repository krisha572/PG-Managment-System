import { useState, useEffect } from "react";
import {
  Wallet,
  IndianRupee,
  CheckCircle,
  Clock,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import API from "../api";
import "./OwnerPayments.css";

function OwnerPayments() {
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    amount: "",
    date: "",
    status: "Pending",
  };

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  // Fetch payments and users
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentResponse, userResponse] = await Promise.all([
        API.get("/payments"),
        API.get("/users"),
      ]);

      const paymentData =
        paymentResponse.data.payments || paymentResponse.data;

      const userData =
        userResponse.data.users || userResponse.data;

      setPayments(Array.isArray(paymentData) ? paymentData : []);
      setUsers(Array.isArray(userData) ? userData : []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load payments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Find resident
  const getResident = (payment) => {
    const userId =
      typeof payment.user === "object"
        ? payment.user?._id
        : payment.user;

    return (
      users.find((user) => user._id === userId) ||
      (typeof payment.user === "object" ? payment.user : null)
    );
  };

  const getResidentName = (payment) =>
    getResident(payment)?.name || "Unknown Resident";

  const getRoomNumber = (payment) => {
    const room = getResident(payment)?.assignedRoom;

    return typeof room === "object"
      ? room?.roomNumber || "-"
      : "-";
  };

  // Statistics
  const paidPayments = payments.filter(
    (p) => p.status === "Paid"
  );

  const pendingPayments = payments.filter(
    (p) => p.status === "Pending"
  );

  const totalCollection = paidPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  const pendingAmount = pendingPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  // Search
  const filteredPayments = payments.filter((payment) => {
    const text = `
      ${getResidentName(payment)}
      ${getRoomNumber(payment)}
      ${payment.status}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  // Open Add Form
  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Open Edit Form
  const openEdit = (payment) => {
    setEditId(payment._id);

    setForm({
      name: getResidentName(payment),
      amount: payment.amount || "",
      date: payment.paymentDate
        ? new Date(payment.paymentDate).toISOString().split("T")[0]
        : "",
      status: payment.status || "Pending",
    });

    setShowForm(true);
  };

  // Save Payment
  const savePayment = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const enteredName = form.name.trim().toLowerCase();

      const matchingUsers = users.filter(
        (user) =>
          user.name?.trim().toLowerCase() === enteredName
      );

      if (matchingUsers.length === 0) {
        alert("Resident name not found. Please enter an existing resident name.");
        return;
      }

      if (matchingUsers.length > 1) {
        alert("Multiple residents have this name. Please use a unique resident name.");
        return;
      }

      const payload = {
        user: matchingUsers[0]._id,
        amount: Number(form.amount),
        paymentDate: form.date,
        paymentMethod: "Cash",
        status: form.status,
        description: "Rent Payment",
      };

      if (editId) {
        await API.put(`/payments/${editId}`, payload);
      } else {
        await API.post("/payments", payload);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);

      await fetchData();

      alert(
        editId
          ? "Payment updated successfully!"
          : "Payment added successfully!"
      );
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message || "Unable to save payment."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Payment
  const deletePayment = async (id) => {
    if (!window.confirm("Delete this payment record?")) return;

    try {
      await API.delete(`/payments/${id}`);

      setPayments((prev) =>
        prev.filter((p) => p._id !== id)
      );

      alert("Payment deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete payment."
      );
    }
  };

  return (
    <div className="owner-payments-page">

      <div className="owner-payments-heading">
        <div>
          <h1>Payment Management</h1>
          <p>Track and manage all resident rent payments.</p>
        </div>

        <button className="owner-payment-add" onClick={openAdd}>
          <Plus size={18} /> Add Payment
        </button>
      </div>

      <div className="owner-payment-stats">

        <div className="owner-payment-stat">
          <div className="owner-payment-icon purple">
            <Wallet />
          </div>
          <div>
            <p>Total Collection</p>
            <h2>₹{totalCollection.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="owner-payment-stat">
          <div className="owner-payment-icon green">
            <CheckCircle />
          </div>
          <div>
            <p>Paid Payments</p>
            <h2>{paidPayments.length}</h2>
          </div>
        </div>

        <div className="owner-payment-stat">
          <div className="owner-payment-icon orange">
            <Clock />
          </div>
          <div>
            <p>Pending Payments</p>
            <h2>{pendingPayments.length}</h2>
          </div>
        </div>

        <div className="owner-payment-stat">
          <div className="owner-payment-icon blue">
            <IndianRupee />
          </div>
          <div>
            <p>Pending Amount</p>
            <h2>₹{pendingAmount.toLocaleString("en-IN")}</h2>
          </div>
        </div>

      </div>

      <div className="owner-payment-card">

        <div className="owner-payment-card-head">
          <div>
            <h2>All Payments</h2>
            <p>Resident payment records and status.</p>
          </div>

          <div className="owner-payment-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resident or room..."
            />
          </div>
        </div>

        <div className="owner-payment-table-wrap">
          <table className="owner-payment-table">

            <thead>
              <tr>
                <th>Resident Name</th>
                <th>Room</th>
                <th>Amount</th>
                <th>Payment Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="owner-payment-empty">
                    Loading payments...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="owner-payment-empty">
                    {error}
                    <button onClick={fetchData}>Retry</button>
                  </td>
                </tr>
              ) : filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment._id}>
                    <td>
                      <strong>{getResidentName(payment)}</strong>
                    </td>

                    <td>Room {getRoomNumber(payment)}</td>

                    <td>
                      ₹{Number(payment.amount).toLocaleString("en-IN")}
                    </td>

                    <td>
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`owner-payment-status ${payment.status?.toLowerCase()}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      <div className="owner-payment-actions">
                        <button
                          className="edit"
                          onClick={() => openEdit(payment)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          className="delete"
                          onClick={() => deletePayment(payment._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="owner-payment-empty">
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="owner-payment-footer">
          Showing {filteredPayments.length} of {payments.length} payments
        </div>

      </div>

      {showForm && (
        <div
          className="owner-payment-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="owner-payment-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="owner-payment-modal-head">
              <div>
                <h2>{editId ? "Edit Payment" : "Add Payment"}</h2>
                <p>Enter resident payment details.</p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={savePayment}>

              <label>Name</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter resident name"
              />

              <label>Amount (₹)</label>
              <input
                required
                type="number"
                min="1"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
                placeholder="Enter amount"
              />

              <label>Payment Date</label>
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({ ...form, date: e.target.value })
                }
              />

              <label>Payment Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>

              <div className="owner-payment-form-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editId
                    ? "Update Payment"
                    : "Save Payment"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default OwnerPayments;