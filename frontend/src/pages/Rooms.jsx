import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BedDouble,
  Users,
  Bath,
  Wifi,
  Wind,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import API from "../api";
import "./Rooms.css";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await API.get("/rooms");
        const data = response.data.rooms || response.data;
        setRooms(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Rooms fetch error:", err);
        setError("Unable to load rooms right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const roomTypes = ["Single", "Double", "Triple", "Sharing"];

  const getAvailableBeds = (room) =>
    Math.max(
      0,
      Number(room.totalBeds || 0) - Number(room.occupiedBeds || 0)
    );

  const getRoomPrice = (room) =>
    Number(room.rentPerBed || 0).toLocaleString("en-IN");

  const getRoomDescription = (type) => {
    const descriptions = {
      Single: "Private and comfortable space for one person.",
      Double: "Spacious room suitable for two residents.",
      Triple: "Comfortable shared accommodation for three residents.",
      Sharing: "Affordable shared accommodation with essential facilities.",
    };

    return descriptions[type] || "Comfortable accommodation at StayEase PG.";
  };

  const filteredRooms = rooms.filter(
    (room) =>
      room.isActive !== false &&
      getAvailableBeds(room) > 0
  );

  return (
    <div className="public-rooms-page">
      <section className="rooms-hero">
        <div className="rooms-hero-content">
          <span className="rooms-tag">STAYEASE PG</span>
          <h1>Find Your Perfect Room</h1>
          <p>
            Comfortable, secure and affordable accommodation
            designed to make you feel at home.
          </p>
          <a href="#available-rooms" className="rooms-hero-btn">
            Explore Rooms <ArrowRight size={18} />
          </a>
        </div>
      </section>

      <section className="rooms-intro" id="available-rooms">
        <span>OUR ACCOMMODATION</span>
        <h2>Available Rooms</h2>
        <p>
          Choose the room that matches your comfort and budget.
        </p>
      </section>

      {loading ? (
        <div className="rooms-status">Loading available rooms...</div>
      ) : error ? (
        <div className="rooms-status rooms-error">{error}</div>
      ) : filteredRooms.length === 0 ? (
        <div className="rooms-status">
          <BedDouble size={42} />
          <h3>No Rooms Available</h3>
          <p>Please check again later for room availability.</p>
        </div>
      ) : (
        <section className="public-room-grid">
          {filteredRooms.map((room) => (
            <article className="public-room-card" key={room._id}>
              <div className="public-room-card-top">
                <div className="public-room-icon">
                  <BedDouble size={30} />
                </div>
                <span className="room-available-badge">
                  <CheckCircle size={14} /> Available
                </span>
              </div>

              <div className="public-room-card-body">
                <span className="public-room-type">
                  {room.roomType || "Room"}
                </span>

                <h3>Room {room.roomNumber}</h3>

                <p className="public-room-description">
                  {getRoomDescription(room.roomType)}
                </p>

                <div className="public-room-info">
                  <div>
                    <Users size={17} />
                    <span>{room.totalBeds || 0} Beds</span>
                  </div>
                  <div>
                    <CheckCircle size={17} />
                    <span>{getAvailableBeds(room)} Available</span>
                  </div>
                </div>

                <div className="public-room-floor">
                  Floor: {room.floor || "Not specified"}
                </div>

                <div className="public-room-price">
                  <div>
                    <strong>₹{getRoomPrice(room)}</strong>
                    <span>/ bed / month</span>
                  </div>
                  <Link to="/login" className="public-room-book-btn">
                    Login to Enquire <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="rooms-facilities">
        <div className="rooms-intro">
          <span>COMFORT & CONVENIENCE</span>
          <h2>Our Facilities</h2>
          <p>Essential facilities for a comfortable stay.</p>
        </div>

        <div className="rooms-facility-grid">
          <div><Wifi /><h3>Wi-Fi</h3><p>Internet connectivity</p></div>
          <div><Wind /><h3>Ventilation</h3><p>Comfortable living space</p></div>
          <div><Bath /><h3>Clean Bathrooms</h3><p>Clean and hygienic facilities</p></div>
          <div><ShieldCheck /><h3>Security</h3><p>Safe accommodation</p></div>
        </div>
      </section>

      <section className="rooms-bottom-cta">
        <h2>Looking for a Comfortable Stay?</h2>
        <p>Create your account and get started with StayEase PG.</p>
        <Link to="/register">
          Create Account <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}

export default Rooms;