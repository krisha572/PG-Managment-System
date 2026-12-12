import { useEffect, useState } from "react";
import {
  BedDouble,
  MapPin,
  Users,
  IndianRupee,
  CalendarDays,
  CheckCircle,
} from "lucide-react";
import API from "../api";

function MyRoom() {
  const [room, setRoom] = useState(null);
  const [admissionDate, setAdmissionDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyRoom = async () => {
      try {
        const response = await API.get("/users/my-room");

        setRoom(response.data.room);
        setAdmissionDate(response.data.admissionDate);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load room details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyRoom();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not updated";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <div className="user-content">Loading room details...</div>;
  }

  if (error) {
    return <div className="user-content">{error}</div>;
  }

  if (!room) {
    return (
      <div className="user-content">
        <div className="user-welcome">
          <div>
            <h1>My Room</h1>
            <p>View your room and accommodation details.</p>
          </div>
        </div>
        <div className="user-room-card">
          <h2>No Room Assigned</h2>
          <p>Please contact the PG owner to get your room assigned.</p>
        </div>
      </div>
    );
  }

  const roomCapacity = room.totalBeds || 0;
  const occupiedBeds = room.occupiedBeds || 0;

  return (
    <div className="user-content">
      <div className="user-welcome">
        <div>
          <h1>My Room</h1>
          <p>View your room and accommodation details.</p>
        </div>
      </div>

      <div className="user-room-card">
        <div className="user-section-heading">
          <div>
            <h2>Room Information</h2>
            <p>Your current room details</p>
          </div>
          <BedDouble size={28} />
        </div>

        <div className="room-detail-grid">
          <div>
            <span>Room Number</span>
            <h3>{room.roomNumber}</h3>
          </div>

          <div>
            <span>Sharing Type</span>
            <h3>{room.roomType}</h3>
          </div>

          <div>
            <span>Monthly Rent</span>
            <h3>
              <IndianRupee size={16} />
              {room.rentPerBed?.toLocaleString("en-IN") || 0}
            </h3>
          </div>

          <div>
            <span>Room Status</span>
            <h3 className="room-status">
              {room.isActive ? "Occupied" : "Inactive"}
            </h3>
          </div>
        </div>
      </div>

      <div className="user-room-card">
        <h2>Accommodation Details</h2>

        <div className="room-detail-grid">
          <div>
            <span><MapPin size={15} /> Location</span>
            <h3>Floor {room.floor}</h3>
          </div>

          <div>
            <span><Users size={15} /> Room Capacity</span>
            <h3>{roomCapacity} Persons</h3>
          </div>

          <div>
            <span><CalendarDays size={15} /> Admission Date</span>
            <h3>{formatDate(admissionDate)}</h3>
          </div>

          <div>
            <span><CheckCircle size={15} /> Status</span>
            <h3 className="room-status">
              {occupiedBeds} / {roomCapacity} Beds Occupied
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyRoom;