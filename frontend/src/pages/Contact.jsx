import { useState } from "react";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import API from "../api";
import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await API.post("/contact", formData);

      alert(
        response.data.message ||
          "Thank you! Your message has been received."
      );

      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (error) {
      console.error("CONTACT FORM ERROR:", error);

      alert(
        error.response?.data?.message ||
          "Failed to send message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <PublicNavbar />

      <section className="contact-hero">
        <span>GET IN TOUCH</span>
        <h1>We Would Love to Hear From You</h1>
        <p>
          Have a question? Send us a message.
          We are happy to help you.
        </p>
      </section>

      <section className="contact-section">
        <div className="contact-info">
          <span>CONTACT US</span>
          <h2>Let's Talk About Your Stay</h2>
          <p>
            Contact us for information about PG
            accommodation and StayManager services.
          </p>

          <div className="contact-info-card">
            <span>📧</span>
            <div>
              <h3>Email Support</h3>
              <p>Contact us through our support team.</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span>📞</span>
            <div>
              <h3>Phone Support</h3>
              <p>Get help with your accommodation queries.</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span>📍</span>
            <div>
              <h3>Our Service</h3>
              <p>PG & Hostel Management Platform</p>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>Send Us a Message</h2>

          <label>Your Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <label>Your Message</label>
          <textarea
            name="message"
            placeholder="Write your message..."
            rows="5"
            value={formData.message}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Message →"}
          </button>
        </form>
      </section>

      <PublicFooter />
    </div>
  );
}

export default Contact;