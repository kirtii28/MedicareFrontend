
import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="medicare-footer">

      <div className="footer-container">

        {/* Brand Section */}
        <div className="footer-about">
          <h2>Medicare<span>+</span></h2>
          <p>
            Your health, our priority. We provide reliable healthcare
            services to make your medical journey easier and better.
          </p>

          <div className="footer-social">
            <a href="https://facebook.com" aria-label="Facebook">f</a>
            <a href="https://instagram.com" aria-label="Instagram">◎</a>
            <a href="https://linkedin.com" aria-label="LinkedIn">in</a>
            <a href="https://twitter.com" aria-label="Twitter">𝕏</a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="/about">About Us</a>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
        </div>

        {/* Services */}
        <div className="footer-links">
          <h3>Our Services</h3>
          <a href="#">Find Doctors</a>
          <a href="#">Book Appointment</a>
          <a href="#">Medical Records</a>
          <a href="#">Health Reports</a>
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p>📍 Mumbai, Maharashtra, India</p>
          <p>📞 +91 98765 43210</p>
          <p>✉️ support@medicare.com</p>
          <p>🕒 Mon - Sat: 9 AM - 8 PM</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Medicare Life. All Rights Reserved.
        </p>
        <div>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms & Conditions</a>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
