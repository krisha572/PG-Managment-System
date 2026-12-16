import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Rooms.css";

function Rooms() {
  const roomTypes = [
    {
      icon: "🛏️",
      name: "Single Sharing",
      description: "Enjoy your personal space with privacy and comfort.",
      features: [
        "Private Space",
        "Comfortable Bed",
        "Personal Storage",
      ],
      label: "Maximum Privacy",
    },
    {
      icon: "🏠",
      name: "Double Sharing",
      description: "A comfortable room shared with one other person.",
      features: [
        "Shared Room",
        "Comfortable Beds",
        "Storage Space",
      ],
      label: "Popular Choice",
    },
    {
      icon: "🏢",
      name: "Triple Sharing",
      description: "Affordable accommodation with a friendly environment.",
      features: [
        "Shared Room",
        "Comfortable Beds",
        "Budget Friendly",
      ],
      label: "Budget Friendly",
    },
  ];

  return (
    <div className="rooms-page">
      <PublicNavbar />

      <section className="rooms-hero">
        <span>OUR ACCOMMODATION</span>
        <h1>Find a Room That Feels Like Home</h1>
        <p>
          Explore comfortable accommodation options designed
          for your convenience and lifestyle.
        </p>
      </section>

      <section className="rooms-section">
        <div className="rooms-heading">
          <span>ROOM OPTIONS</span>
          <h2>Choose Your Perfect Space</h2>
          <p>Find the right room according to your needs.</p>
        </div>

        <div className="rooms-grid">
          {roomTypes.map((room, index) => (
            <div className="room-card" key={index}>
              <div className="room-card-top">
                <span className="room-icon">{room.icon}</span>
                <span className="room-label">{room.label}</span>
              </div>

              <h3>{room.name}</h3>
              <p>{room.description}</p>

              <div className="room-features">
                {room.features.map((feature, i) => (
                  <div key={i}>
                    <span>✓</span>
                    {feature}
                  </div>
                ))}
              </div>

              <Link to="/register" className="room-button">
                Get Started →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="rooms-contact">
        <h2>Looking for Your Perfect Stay?</h2>
        <p>Create an account and explore StayManager.</p>

        <Link to="/register">
          Create Your Account →
        </Link>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Rooms;