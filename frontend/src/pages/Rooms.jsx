import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../api";
import "./Rooms.css";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await API.get("/rooms");
        const data = response.data.rooms || response.data;
        setRooms(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Rooms Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const availableRooms = rooms.filter(
    (room) =>
      room.isActive !== false &&
      Number(room.totalBeds || 0) > Number(room.occupiedBeds || 0)
  );

  return (
    <div className="rooms-page">

      <PublicNavbar />

      {/* HERO SECTION */}
      <section className="rooms-hero">
        <span>STAYEASE PG</span>

        <h1>Find Your Perfect Room</h1>

        <p>
          Discover comfortable, secure and affordable rooms
          designed to make your stay peaceful and enjoyable.
        </p>
      </section>

      {/* ROOMS SECTION */}
      <section className="rooms-section">

        <div className="rooms-heading">
          <span>OUR ACCOMMODATION</span>

          <h2>Explore Our Rooms</h2>

          <p>
            Choose the perfect accommodation according to
            your comfort and budget.
          </p>
        </div>

        {loading ? (
          <p style={{ textAlign: "center" }}>
            Loading rooms...
          </p>
        ) : availableRooms.length === 0 ? (
          <p style={{ textAlign: "center" }}>
            No rooms are currently available.
          </p>
        ) : (
          <div className="rooms-grid">

            {availableRooms.map((room) => {
              const availableBeds =
                Number(room.totalBeds || 0) -
                Number(room.occupiedBeds || 0);

              return (
                <div className="room-card" key={room._id}>

                  <div className="room-card-top">
                    <div className="room-icon">🛏️</div>

                    <span className="room-label">
                      {room.roomType || "Room"}
                    </span>
                  </div>

                  <h3>Room {room.roomNumber}</h3>

                  <p>
                    Comfortable and well-maintained accommodation
                    for a peaceful living experience.
                  </p>

                  <div className="room-features">

                    <div>
                      <span>✓</span>
                      Room Type: {room.roomType}
                    </div>

                    <div>
                      <span>✓</span>
                      Total Beds: {room.totalBeds}
                    </div>

                    <div>
                      <span>✓</span>
                      Available Beds: {availableBeds}
                    </div>

                    <div>
                      <span>✓</span>
                      Floor: {room.floor || "Not specified"}
                    </div>

                  </div>

                  <h3>
                    ₹{Number(room.rentPerBed || 0).toLocaleString("en-IN")}
                    <small style={{ fontSize: "13px", color: "#64748b" }}>
                      {" "}/ bed / month
                    </small>
                  </h3>

                  <Link to="/login" className="room-button">
                    Enquire Now
                  </Link>

                </div>
              );
            })}

          </div>
        )}

      </section>

      {/* CONTACT SECTION */}
      <section className="rooms-contact">

        <h2>Looking for Your Perfect Stay?</h2>

        <p>
          Join StayEase PG and enjoy a comfortable and secure
          living experience.
        </p>

        <Link to="/register">
          Create Your Account
        </Link>

      </section>

      <PublicFooter />

    </div>
  );
}

export default Rooms;