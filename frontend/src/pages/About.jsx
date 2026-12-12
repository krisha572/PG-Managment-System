import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import "./About.css";

function About() {
  return (
    <div className="about-page">
      <PublicNavbar />

      <section className="about-hero">
        <span>ABOUT STAYMANAGER</span>
        <h1>Making PG Living Simple & Comfortable</h1>
        <p>
          We help students and working professionals find
          a comfortable place to stay with an easy living
          experience.
        </p>
      </section>

      <section className="about-content">
        <div className="about-text">
          <span>WHO WE ARE</span>
          <h2>Your Comfort Is Our Priority</h2>
          <p>
            StayManager is a smart PG and Hostel Management
            platform designed to make accommodation management
            simple, transparent and convenient.
          </p>
          <p>
            From room information to payments and complaints,
            users can manage their stay from one place.
          </p>
        </div>

        <div className="about-highlight">
          <div className="about-icon">⌂</div>
          <h2>Stay Better.</h2>
          <p>Live Smarter with StayManager</p>
        </div>
      </section>

      <section className="about-values">
        <h2>What Makes Us Different?</h2>

        <div className="about-value-grid">
          <div className="about-value-card">
            <span>🛡️</span>
            <h3>Safe Living</h3>
            <p>A comfortable and secure environment.</p>
          </div>

          <div className="about-value-card">
            <span>⚡</span>
            <h3>Easy Management</h3>
            <p>Manage your stay with simple digital tools.</p>
          </div>

          <div className="about-value-card">
            <span>🤝</span>
            <h3>Reliable Support</h3>
            <p>Convenient support for everyday needs.</p>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default About;