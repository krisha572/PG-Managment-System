import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      <PublicNavbar />

      {/* Hero Section */}
      <section className="home-hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO STAYMANAGER</span>

          <h1>
            Find Your Perfect Place
            <span> To Feel At Home.</span>
          </h1>

          <p>
            Discover comfortable PG accommodation and
            manage your stay easily with StayManager.
            Your comfort and convenience are our priority.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary-btn">
              Get Started →
            </Link>

            <a href="#about" className="hero-secondary-btn">
              Explore More
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <h2>Comfort</h2>
              <p>Better Living</p>
            </div>
            <div>
              <h2>Secure</h2>
              <p>Safe Environment</p>
            </div>
            <div>
              <h2>24/7</h2>
              <p>Support</p>
            </div>
          </div>
        </div>

        <div className="hero-design">
          <div className="hero-circle">
            <div className="hero-house">⌂</div>
            <h2>Stay Better.</h2>
            <p>Live Smarter.</p>
          </div>

          <div className="floating-card">
            <span>✓</span>
            <div>
              <strong>Smart Living</strong>
              <p>Easy PG Management</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="home-about" id="about">
        <span className="section-tag">ABOUT US</span>
        <h2>Everything You Need in One Place</h2>
        <p>
          StayManager makes PG and hostel living simple,
          organized and comfortable for everyone.
        </p>
      </section>

      {/* Rooms Section */}
      <section className="home-rooms" id="rooms">
        <span className="section-tag">OUR ROOMS</span>
        <h2>Find Your Comfortable Space</h2>

        <div className="home-card-container">
          <div className="home-feature-card">
            <span>🛏️</span>
            <h3>Single Sharing</h3>
            <p>Personal space and comfortable living.</p>
          </div>

          <div className="home-feature-card">
            <span>🏠</span>
            <h3>Double Sharing</h3>
            <p>Comfortable shared accommodation.</p>
          </div>

          <div className="home-feature-card">
            <span>🏢</span>
            <h3>Triple Sharing</h3>
            <p>Affordable and convenient living.</p>
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="home-facilities" id="facilities">
        <span className="section-tag">OUR FACILITIES</span>
        <h2>Facilities For Better Living</h2>

        <div className="home-card-container">
          <div className="home-feature-card">
            <span>📶</span>
            <h3>High-Speed Wi-Fi</h3>
            <p>Stay connected every day.</p>
          </div>

          <div className="home-feature-card">
            <span>🍽️</span>
            <h3>Food & Mess</h3>
            <p>Convenient meal facilities.</p>
          </div>

          <div className="home-feature-card">
            <span>🛡️</span>
            <h3>Security</h3>
            <p>A safe and secure environment.</p>
          </div>

          <div className="home-feature-card">
            <span>🧺</span>
               <h3>Laundry</h3>
            <p>Easy laundry facilities.</p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="home-contact" id="contact">
        <h2>Ready To Find Your New Home?</h2>
        <p>
          Create your account and explore the
          StayManager experience.
        </p>
        <Link to="/register">
          Create Your Account →
        </Link>
      </section>

      <PublicFooter />

    </div>
  );
}

export default Home;