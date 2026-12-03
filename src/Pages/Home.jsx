
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Home.css';

const Home = () => {

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('http://localhost:8080/doctor/viewalldoctors')
      .then((response) => {
        console.log("Doctors:", response.data);

       
        const doctorList = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setDoctors(doctorList);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
        setError('Unable to load doctors. Please try again later.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="home-page">

  
      <section className="hero-section">
        <div className="hero-content">

          <span className="hero-tag">
            YOUR HEALTH, OUR PRIORITY
          </span>

          <h1>
            Your Health Is Our
            <span> Greatest Priority</span>
          </h1>

          <p>
            Experience quality healthcare with trusted doctors.
            We are here to take care of you and your family's health
            with compassion and excellence.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn">
              Book Appointment →
            </button>

            <button className="secondary-btn"
              onClick={() => document.getElementById('doctors')
              .scrollIntoView({ behavior: 'smooth' })}>
              Explore Doctors
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <h2>100+</h2>
              <p>Expert Doctors</p>
            </div>
            <div>
              <h2>10K+</h2>
              <p>Happy Patients</p>
            </div>
            <div>
              <h2>24/7</h2>
              <p>Support</p>
            </div>
          </div>

        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700"
            alt="Professional Doctor"
          />

          <div className="floating-card">
            <span>✚</span>
            <div>
              <h4>Professional Care</h4>
              <p>Trusted Medical Experts</p>
            </div>
          </div>
        </div>
      </section>

     
      <section className="services-section">
        <div className="section-heading">
          <span>OUR SERVICES</span>
          <h2>Healthcare Made Simple</h2>
          <p>Everything you need for better healthcare.</p>
        </div>

        <div className="services-grid">

          <div className="service-card">
            <div className="service-icon">🩺</div>
            <h3>Expert Doctors</h3>
            <p>Consult experienced doctors for your healthcare needs.</p>
          </div>

          <div className="service-card">
            <div className="service-icon">📅</div>
            <h3>Easy Appointments</h3>
            <p>Book appointments with doctors at your convenience.</p>
          </div>

          <div className="service-card">
            <div className="service-icon">🏥</div>
            <h3>Quality Healthcare</h3>
            <p>Get reliable and quality medical services.</p>
          </div>

          <div className="service-card">
            <div className="service-icon">💊</div>
            <h3>Patient Care</h3>
            <p>Personalized healthcare support for every patient.</p>
          </div>

        </div>
      </section>

     
      <section className="doctors-section" id="doctors">

        <div className="section-heading">
          <span>MEET OUR EXPERTS</span>
          <h2>Our Best Doctors</h2>
          <p>Meet our experienced medical professionals.</p>
        </div>

        {loading && (
          <p className="loading-text">Loading doctors...</p>
        )}

        {error && (
          <p className="error-text">{error}</p>
        )}

        {!loading && !error && doctors.length === 0 && (
          <p className="loading-text">No doctors available currently.</p>
        )}

        <div className="doctors-grid">

          {doctors.slice(0, 4).map((doctor, index) => (

            <div className="doctor-card" key={doctor.id || index}>

              <div className="doctor-image">
                <img
                  src={
                    doctor.image ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name || 'Doctor')}&background=e0f5f2&color=087f78&size=300`
                  }
                  alt={doctor.name || 'Doctor'}
                />
              </div>

              <div className="doctor-info">

                <span className="doctor-label">
                  <span>●</span> Available for Consultation
                </span>

                <h3>{doctor.name}</h3>

                <p className="specialization">
                  {doctor.specialization || 'Medical Specialist'}
                </p>

                <div className="doctor-details">
                  <p>🎓 {doctor.qualification || 'Qualified Doctor'}</p>
                  <p>⭐ {doctor.experience || 'Experienced'} Experience</p>
                </div>

                <button className="doctor-btn">
                  View Profile →
                </button>

              </div>
            </div>

          ))}

        </div>

      </section>

    
      <section className="appointment-section">
        <div>
          <h2>Your Health Deserves The Best Care!</h2>
          <p>Take the first step towards a healthier and happier life.</p>
        </div>

        <button>Get Started →</button>
      </section>

      
      <footer className="home-footer">
        <h2>✚ Medicare+</h2>
        <p>Your Health, Our Responsibility.</p>
        <p>© 2026 Medicare. All Rights Reserved.</p>
      </footer>

    </div>
  );
};

export default Home;
