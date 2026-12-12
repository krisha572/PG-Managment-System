import { Link } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./Facilities.css";

function Facilities() {
  const facilities = [
    {
      icon: "📶",
      title: "High-Speed Wi-Fi",
      description: "Stay connected with reliable internet access."
    },
    {
      icon: "🍽️",
      title: "Food & Mess",
      description: "Enjoy convenient meal facilities every day."
    },
    {
      icon: "🛡️",
      title: "24/7 Security",
      description: "Feel safe in a secure living environment."
    },
    {
      icon: "🧺",
      title: "Laundry",
      description: "Easy laundry facilities for your convenience."
    },
    {
      icon: "🚰",
      title: "Clean Drinking Water",
      description: "Access to clean drinking water."
    },
    {
      icon: "🧹",
      title: "Housekeeping",
      description: "Clean and organized common living spaces."
    }
  ];

  return (
    <div className="facilities-page">
      <PublicNavbar />

      <section className="facilities-hero">
        <span>OUR FACILITIES</span>
        <h1>Everything You Need for Better Living</h1>
        <p>
          Enjoy convenient facilities designed to make
          your PG and hostel experience comfortable.
        </p>
      </section>

      <section className="facilities-section">
        <div className="facilities-heading">
          <span>COMFORT & CONVENIENCE</span>
          <h2>Facilities That Make Life Easier</h2>
          <p>We focus on making everyday living simple.</p>
        </div>

        <div className="facilities-grid">
          {facilities.map((facility, index) => (
            <div className="facility-card" key={index}>
              <div className="facility-icon">
                {facility.icon}
              </div>

              <h3>{facility.title}</h3>
              <p>{facility.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="facilities-contact">
        <h2>Experience Comfortable Living</h2>
        <p>
          Create your account to get started with StayManager.
        </p>
        <Link to="/register">
          Create Your Account →
        </Link>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Facilities;