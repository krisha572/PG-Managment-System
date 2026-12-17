import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  BedDouble,
  UserRound,
  CalendarDays,
  CheckCircle,
  LogOut,
} from "lucide-react";
import API from "../api";
import "./OwnerAdmissions.css";

function OwnerAdmissions({ selectedPG = "" }) {
  const [admissions, setAdmissions] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState({});
  const [selectedBed, setSelectedBed] = useState({});
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchAdmissions = useCallback(async () => {
    if (!selectedPG) {
      setAdmissions([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/admissions?pgId=${selectedPG}`
      );

      setAdmissions(response.data?.admissions || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Admissions load nahi ho paaye."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedPG]);

  const fetchRooms = useCallback(async () => {
    if (!selectedPG) {
      setRooms([]);
      return;
    }

    try {
      const response = await API.get(
        `/admissions/available-rooms?pgId=${selectedPG}`
      );

      setRooms(response.data?.rooms || []);
    } catch (err) {
      console.error("ROOM FETCH ERROR:", err);
      setRooms([]);
    }
  }, [selectedPG]);

  useEffect(() => {
    fetchAdmissions();
    fetchRooms();
  }, [fetchAdmissions, fetchRooms]);

  const handleRoomChange = (admissionId, roomId) => {
    setSelectedRoom((prev) => ({
      ...prev,
      [admissionId]: roomId,
    }));

    setSelectedBed((prev) => ({
      ...prev,
      [admissionId]: "",
    }));
  };

  const handleAssign = async (admissionId) => {
    const roomId = selectedRoom[admissionId];
    const bedId = selectedBed[admissionId];

    if (!roomId || !bedId) {
      setError("Please room aur bed select karein.");
      return;
    }

    try {
      setAssigning(admissionId);
      setError("");
      setMessage("");

      const response = await API.post(
        `/admissions/${admissionId}/assign`,
        {
          pgId: selectedPG,
          roomId,
          bedId,
        }
      );

      setMessage(
        response.data?.message || "Admission successfully completed."
      );

      await fetchAdmissions();
      await fetchRooms();

      setSelectedRoom((prev) => ({
        ...prev,
        [admissionId]: "",
      }));

      setSelectedBed((prev) => ({
        ...prev,
        [admissionId]: "",
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Room/bed assignment failed."
      );
      await fetchRooms();
    } finally {
      setAssigning("");
    }
  };

  const handleCheckout = async (admissionId) => {
    const confirmed = window.confirm(
      "Kya aap is student ka checkout complete karna chahte hain?"
    );

    if (!confirmed) return;

    try {
      setAssigning(admissionId);
      setError("");
      setMessage("");

      const response = await API.put(
        `/admissions/${admissionId}/checkout`,
        { pgId: selectedPG }
      );

      setMessage(
        response.data?.message || "Student checkout completed."
      );

      await fetchAdmissions();
      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message || "Checkout failed."
      );
    } finally {
      setAssigning("");
    }
  };

  if (!selectedPG) {
    return (
      <div className="admission-empty">
        <ClipboardList size={42} />
        <h2>Select a PG First</h2>
        <p>Admissions dekhne ke liye Owner ko PG select karna hoga.</p>
      </div>
    );
  }

  const enquiries = admissions.filter(
    (item) => item.status === "Enquiry"
  );

  const admitted = admissions.filter(
    (item) => item.status === "Admitted"
  );

  const checkedOut = admissions.filter(
    (item) => item.status === "Checked Out"
  );

  const getSelectedRoom = (admissionId) =>
    rooms.find(
      (room) => room._id === selectedRoom[admissionId]
    );

  return (
    <div className="owner-admissions">
      <div className="admission-header">
        <div>
          <h2>Admissions Management</h2>
          <p>Selected PG ki student enquiries aur admissions manage karein.</p>
        </div>

        <button
          className="admission-refresh"
          onClick={() => {
            fetchAdmissions();
            fetchRooms();
          }}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="admission-success">{message}</div>
      )}

      {error && (
        <div className="admission-error">{error}</div>
      )}

      <div className="admission-stats">
        <div className="admission-stat-card">
          <ClipboardList />
          <div>
            <span>Total Enquiries</span>
            <h3>{enquiries.length}</h3>
          </div>
        </div>

        <div className="admission-stat-card">
          <CheckCircle />
          <div>
            <span>Admitted Students</span>
            <h3>{admitted.length}</h3>
          </div>
        </div>

        <div className="admission-stat-card">
          <LogOut />
          <div>
            <span>Checked Out</span>
            <h3>{checkedOut.length}</h3>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="admission-loading">
          Loading admissions...
        </div>
      ) : admissions.length === 0 ? (
        <div className="admission-empty">
          <ClipboardList size={42} />
          <h3>No Admissions Found</h3>
          <p>Is PG ke liye abhi koi enquiry available nahi hai.</p>
        </div>
      ) : (
        <div className="admission-list">
          {admissions.map((item) => {
            const room = getSelectedRoom(item._id);

            return (
              <div className="admission-card" key={item._id}>
                <div className="admission-card-top">
                  <div className="admission-student">
                    <div className="admission-avatar">
                      <UserRound />
                    </div>

                    <div>
                      <h3>{item.student?.name || "Student"}</h3>
                      <p>{item.student?.email || "No email"}</p>
                      <p>{item.student?.phone || "No phone"}</p>
                    </div>
                  </div>

                  <span
                    className={`admission-status ${item.status.toLowerCase().replace(" ", "-")}`}
                  >
                    {item.status}
                  </span>
                </div>

                {item.enquiryMessage && (
                  <div className="admission-message">
                    <strong>Enquiry:</strong> {item.enquiryMessage}
                  </div>
                )}

                {item.status === "Enquiry" && (
                  <div className="admission-assignment">
                    <h4>
                      <BedDouble size={18} />
                      Assign Room & Bed
                    </h4>

                    <div className="admission-fields">
                      <select
                        value={selectedRoom[item._id] || ""}
                        onChange={(e) =>
                          handleRoomChange(item._id, e.target.value)
                        }
                      >
                        <option value="">Select Room</option>

                        {rooms.map((roomOption) => (
                          <option
                            key={roomOption._id}
                            value={roomOption._id}
                          >
                            Room {roomOption.roomNumber} - {roomOption.roomType}
                          </option>
                        ))}
                      </select>

                      <select
                        value={selectedBed[item._id] || ""}
                        onChange={(e) =>
                          setSelectedBed((prev) => ({
                            ...prev,
                            [item._id]: e.target.value,
                          }))
                        }
                        disabled={!room || !room.availableBeds?.length}
                      >
                        <option value="">Select Bed</option>

                        {(room?.availableBeds || []).map((bed) => (
                          <option key={bed._id} value={bed._id}>
                            Bed {bed.bedNumber}
                          </option>
                        ))}
                      </select>

                      <button
                        className="admission-assign-btn"
                        onClick={() => handleAssign(item._id)}
                        disabled={assigning === item._id}
                      >
                        {assigning === item._id
                          ? "Assigning..."
                          : "Assign & Admit"}
                      </button>
                    </div>

                    {room && (
                      <p className="admission-rent">
                        Monthly Rent: ₹{room.rentPerBed}
                      </p>
                    )}

                    {rooms.length === 0 && (
                      <p className="admission-warning">
                        Is PG mein available beds nahi hain.
                      </p>
                    )}
                  </div>
                )}

                {item.status === "Admitted" && (
                  <div className="admission-details">
                    <p>
                      <BedDouble size={16} />
                      Room: {item.room?.roomNumber || "-"} |
                      Bed: {item.bed?.bedNumber || "-"}
                    </p>

                    <p>
                      Monthly Rent: ₹{item.monthlyRent}
                    </p>

                    <p>
                      <CalendarDays size={16} />
                      Admission Date:{" "}
                      {item.admissionDate
                        ? new Date(item.admissionDate).toLocaleDateString("en-IN")
                        : "-"}
                    </p>

                    <button
                      className="admission-checkout-btn"
                      onClick={() => handleCheckout(item._id)}
                      disabled={assigning === item._id}
                    >
                      {assigning === item._id
                        ? "Processing..."
                        : "Check Out Student"}
                    </button>
                  </div>
                )}

                {item.status === "Checked Out" && (
                  <p className="admission-checkout-date">
                    Checkout Date:{" "}
                    {item.checkOutDate
                      ? new Date(item.checkOutDate).toLocaleDateString("en-IN")
                      : "-"}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OwnerAdmissions;