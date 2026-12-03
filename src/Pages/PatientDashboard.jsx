import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './PatientDashboard.css';

const PATIENT_API = 'http://localhost:8080/patient';
const DOCTOR_API = 'http://localhost:8080/medicare/doctors';
const APPOINTMENT_API = 'http://localhost:8080/medicare/appointments';

const PatientDashboard = () => {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsProfile, setNeedsProfile] = useState(false);

  // Navigation & UI states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Doctors state (from GET /medicare/doctors/viewalldoctors)
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [searchCity, setSearchCity] = useState('');
  const [searchSpec, setSearchSpec] = useState('');

  // Appointments state (from GET /medicare/appointments/patient/{patientId})
  const [appointments, setAppointments] = useState([]);

  // Booking Form State (matches AppointmentRequest DTO)
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    date: '',
    timeslot: '10:00 AM',
    reason: ''
  });

  // Patient Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    gender: 'Female',
    contact: '',
    bloodgroup: 'O+',
    address: '',
    medicalhistory: '',
    emergencycontact: ''
  });

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'profile', label: 'My Profile', icon: '👤' },
    { id: 'doctors', label: 'View Doctors', subLabel: 'Book Appointment', icon: '🩺' },
    { id: 'appointments', label: 'My Appointments', icon: '📅' },
    { id: 'records', label: 'Medical Records', icon: '📋' },
    { id: 'reports', label: 'Lab Reports', icon: '🧪' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  // Fetch Patient, Doctors, and Appointments
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user || !user.id) {
      setError('Session expired or not logged in. Please log in first.');
      setLoading(false);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      name: user.name || '',
      email: user.email || ''
    }));

    const initDashboard = async () => {
      try {
        // 1. Fetch Patient by User ID
        const patientRes = await axios.get(`${PATIENT_API}/user/${user.id}`);
        const patientData = patientRes.data;
        setPatient(patientData);

        setFormData({
          name: patientData.name || user.name || '',
          email: patientData.email || user.email || '',
          age: patientData.age || '',
          gender: patientData.gender || 'Female',
          contact: patientData.contact || '',
          bloodgroup: patientData.bloodgroup || 'O+',
          address: patientData.address || '',
          medicalhistory: patientData.medicalhistory || '',
          emergencycontact: patientData.emergencycontact || ''
        });
        setNeedsProfile(false);

        // 2. Fetch All Doctors
        fetchAllDoctors();

        // 3. Fetch Patient Appointments (if GET endpoint is added)
        if (patientData.id) {
          fetchPatientAppointments(patientData.id);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setNeedsProfile(true);
        } else {
          setError('Unable to connect to Medicare server. Please try again later.');
        }
        console.error('Init dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    initDashboard();
  }, []);

  const fetchAllDoctors = async () => {
    setLoadingDoctors(true);
    try {
      const res = await axios.get(`${DOCTOR_API}/viewalldoctors`);
      setDoctors(res.data || []);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const fetchPatientAppointments = async (patientId) => {
    try {
      const res = await axios.get(`${APPOINTMENT_API}/patient/${patientId}`);
      setAppointments(res.data || []);
    } catch (err) {
      // Silently ignore if GET /patient/{patientId} isn't added to AppointmentController yet
      console.warn('Could not load saved appointments:', err.message);
    }
  };

  // Search Doctors by City or Specialization using your DoctorController endpoints
  const handleDoctorFilter = async (e) => {
    e.preventDefault();
    setLoadingDoctors(true);
    try {
      if (searchCity.trim()) {
        const res = await axios.get(`${DOCTOR_API}/city/${encodeURIComponent(searchCity.trim())}`);
        setDoctors(res.data || []);
      } else if (searchSpec.trim()) {
        const res = await axios.get(`${DOCTOR_API}/specialization/${encodeURIComponent(searchSpec.trim())}`);
        setDoctors(res.data || []);
      } else {
        await fetchAllDoctors();
      }
    } catch (err) {
      console.error('Doctor search error:', err);
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleResetFilters = () => {
    setSearchCity('');
    setSearchSpec('');
    fetchAllDoctors();
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // POST /patient/create/{userId}
  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const payload = { ...formData, age: Number(formData.age) };
      const response = await axios.post(`${PATIENT_API}/create/${user.id}`, payload);
      setPatient(response.data);
      setNeedsProfile(false);
      fetchAllDoctors();
      showToast('Profile created successfully!');
    } catch (err) {
      console.error('Create profile error:', err);
      alert(err.response?.data?.message || 'Failed to create patient profile.');
    } finally {
      setSaving(false);
    }
  };

  // PUT /patient/update/{id}
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData, age: Number(formData.age) };
      const response = await axios.put(`${PATIENT_API}/update/${patient.id}`, payload);
      setPatient(response.data);
      setIsEditing(false);
      showToast('Profile updated successfully!');
    } catch (err) {
      console.error('Update profile error:', err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  // POST /medicare/appointments/book (Matches AppointmentRequest DTO)
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.date) {
      alert('Please select an appointment date.');
      return;
    }

    setBookingLoading(true);
    try {
      // Convert "YYYY-MM-DD" to ISO LocalDateTime string "YYYY-MM-DDT09:00:00"
      const formattedDateTime = `${bookingForm.date}T09:00:00`;

      const requestPayload = {
        patientId: patient.id,
        doctorId: selectedDoctor.id,
        timeslot: bookingForm.timeslot,
        appointmentdate: formattedDateTime,
        reason: bookingForm.reason || 'General Consultation'
      };

      const response = await axios.post(`${APPOINTMENT_API}/book`, requestPayload);
      console.log("Appointment res: ",response.data);
      
      // Add newly created Appointment from backend response to state
      setAppointments((prev) => [response.data, ...prev]);
      showToast(`Appointment booked with ${selectedDoctor.name}!`);

      setSelectedDoctor(null);
      setBookingForm({ date: '', timeslot: '10:00 AM', reason: '' });
      setActiveTab('appointments');
    } catch (err) {
      console.error('Booking failed:', err);
      alert(err.response?.data?.message || 'Failed to book appointment. Check console for details.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="dashboard-status-screen">
        <h3>Loading Patient Dashboard...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-status-screen">
        <h2>{error}</h2>
        <button className="primary-btn" onClick={() => (window.location.href = '/login')}>
          Go to Login
        </button>
      </div>
    );
  }

  if (needsProfile) {
    return (
      <div className="complete-profile-wrapper">
        <div className="dashboard-panel complete-profile-card">
          <h2>Complete Your Patient Profile</h2>
          <p>Welcome to Medicare+! Please fill in your details to activate your dashboard.</p>

          <form onSubmit={handleCreateProfile} className="profile-form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="name" value={formData.name} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Age *</label>
              <input type="number" name="age" min="0" max="120" value={formData.age} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleInputChange}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Contact Number *</label>
              <input name="contact" value={formData.contact} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Blood Group *</label>
              <select name="bloodgroup" value={formData.bloodgroup} onChange={handleInputChange}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Emergency Contact</label>
              <input name="emergencycontact" value={formData.emergencycontact} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input name="address" value={formData.address} onChange={handleInputChange} />
            </div>
            <div className="form-group full-width">
              <label>Medical History / Allergies</label>
              <textarea name="medicalhistory" rows="3" value={formData.medicalhistory} onChange={handleInputChange} />
            </div>
            <div className="form-actions full-width">
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? 'Saving Profile...' : 'Save & Continue'}
              </button>
              <button type="button" className="secondary-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const displayEmail = patient.email || patient.user?.email || 'Not provided';

  return (
    <div className="patient-dashboard">
      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      {/* Sidebar */}
      <aside className="patient-sidebar">
        <h2 className="sidebar-logo">
          Medicare<span>+</span>
        </h2>

        <nav className="sidebar-menu">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setIsEditing(false);
                setSelectedDoctor(null);
              }}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <div className="sidebar-label-wrap">
                <span>{item.label}</span>
                {item.subLabel && <small className="sidebar-sublabel">{item.subLabel}</small>}
              </div>
            </button>
          ))}
        </nav>

        <button type="button" className="logout-btn" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="patient-main">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h2>Patient Dashboard</h2>
            <p>Welcome back to Medicare Life!</p>
          </div>

          <div
            className="patient-header-profile"
            onClick={() => setActiveTab('profile')}
            style={{ cursor: 'pointer' }}
          >
            <div className="patient-avatar">
              {patient.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4>{patient.name}</h4>
              <small>Patient • ID #{patient.id}</small>
            </div>
          </div>
        </header>

        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === 'dashboard' && (
          <>
            <section className="welcome-banner">
              <div>
                <h1>Hello, {patient.name}!</h1>
                <p>Take care of your health. Your wellness is our priority.</p>
                <button type="button" onClick={() => setActiveTab('doctors')}>
                  Book Appointment
                </button>
              </div>
              <div className="welcome-icon">🩺</div>
            </section>

            <section className="dashboard-stats">
              <div className="stat-card" onClick={() => setActiveTab('appointments')}>
                <div className="stat-icon blue">📅</div>
                <div>
                  <h3>{String(appointments.length).padStart(2, '0')}</h3>
                  <p>My Appointments</p>
                </div>
              </div>

              <div className="stat-card" onClick={() => setActiveTab('doctors')}>
                <div className="stat-icon orange">🩺</div>
                <div>
                  <h3>{String(doctors.length).padStart(2, '0')}</h3>
                  <p>Available Doctors</p>
                </div>
              </div>

              <div className="stat-card" onClick={() => setActiveTab('records')}>
                <div className="stat-icon green">📋</div>
                <div>
                  <h3>08</h3>
                  <p>Medical Records</p>
                </div>
              </div>

              <div className="stat-card" onClick={() => setActiveTab('reports')}>
                <div className="stat-icon purple">🧪</div>
                <div>
                  <h3>05</h3>
                  <p>Lab Reports</p>
                </div>
              </div>
            </section>

            <section className="dashboard-content">
              <div className="dashboard-panel">
                <div className="panel-heading">
                  <h3>Upcoming Appointments</h3>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setActiveTab('appointments')}
                  >
                    View All
                  </button>
                </div>

                {appointments.length === 0 ? (
                  <div>
                    <p>No upcoming appointments scheduled.</p>
                    <button
                      type="button"
                      className="primary-btn"
                      style={{ marginTop: '12px' }}
                      onClick={() => setActiveTab('doctors')}
                    >
                      Find a Doctor & Book
                    </button>
                  </div>
                ) : (
                  <div className="appointment-mini-list">
                    {appointments.slice(0, 3).map((apt) => (
                      <div key={apt.id} className="appointment-row">
                        <div>
                          <strong>{apt.doctor?.name || 'Doctor'}</strong> ({apt.doctor?.specialization})
                          <p>
                            {apt.appointmentdate ? apt.appointmentdate.split('T')[0] : ''} at {apt.timeslot}
                          </p>
                        </div>
                        <span className="status-badge">{apt.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Profile Card */}
              <div className="dashboard-panel profile-panel">
                <h3>My Profile</h3>
                <div className="profile-avatar">
                  {patient.name?.charAt(0).toUpperCase()}
                </div>
                <h3>{patient.name}</h3>
                <p>{displayEmail}</p>

                <div className="profile-info">
                  <p><strong>Age:</strong> {patient.age || 'N/A'}</p>
                  <p><strong>Gender:</strong> {patient.gender || 'N/A'}</p>
                  <p><strong>Contact:</strong> {patient.contact || 'N/A'}</p>
                  <p><strong>Blood Group:</strong> {patient.bloodgroup || 'N/A'}</p>
                  <p><strong>Emergency:</strong> {patient.emergencycontact || 'N/A'}</p>
                  <p><strong>Account:</strong> Active</p>
                </div>

                <button
                  type="button"
                  className="profile-btn"
                  onClick={() => setActiveTab('profile')}
                >
                  View Profile
                </button>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="dashboard-panel quick-actions">
              <h3>Quick Actions</h3>
              <div className="quick-action-list">
                <button type="button" onClick={() => setActiveTab('doctors')}>
                  🩺 View Doctors & Book
                </button>
                <button type="button" onClick={() => setActiveTab('appointments')}>
                  📅 My Appointments
                </button>
                <button type="button" onClick={() => setActiveTab('records')}>
                  📋 Medical Records
                </button>
                <button type="button" onClick={() => setActiveTab('reports')}>
                  🧪 Lab Reports
                </button>
              </div>
            </section>
          </>
        )}

        {/* 2. MY PROFILE */}
        {activeTab === 'profile' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>{isEditing ? 'Edit My Profile' : 'My Profile'}</h3>
              {!isEditing && (
                <button type="button" className="primary-btn" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="profile-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Contact</label>
                  <input name="contact" value={formData.contact} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select name="bloodgroup" value={formData.bloodgroup} onChange={handleInputChange}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Emergency Contact</label>
                  <input name="emergencycontact" value={formData.emergencycontact} onChange={handleInputChange} />
                </div>
                <div className="form-group full-width">
                  <label>Address</label>
                  <input name="address" value={formData.address} onChange={handleInputChange} />
                </div>
                <div className="form-group full-width">
                  <label>Medical History</label>
                  <textarea name="medicalhistory" rows="3" value={formData.medicalhistory} onChange={handleInputChange} />
                </div>
                <div className="form-actions full-width">
                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving ? 'Updating...' : 'Save Changes'}
                  </button>
                  <button type="button" className="secondary-btn" onClick={() => setIsEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-details-grid">
                <p><strong>Full Name:</strong> {patient.name}</p>
                <p><strong>Email:</strong> {displayEmail}</p>
                <p><strong>Age:</strong> {patient.age}</p>
                <p><strong>Gender:</strong> {patient.gender}</p>
                <p><strong>Contact:</strong> {patient.contact}</p>
                <p><strong>Blood Group:</strong> {patient.bloodgroup}</p>
                <p><strong>Emergency Contact:</strong> {patient.emergencycontact || 'Not set'}</p>
                <p><strong>Address:</strong> {patient.address || 'Not set'}</p>
                <p className="full-width"><strong>Medical History:</strong> {patient.medicalhistory || 'None recorded'}</p>
              </div>
            )}
          </section>
        )}

        {/* 3. VIEW DOCTORS - BOOK APPOINTMENT */}
        {activeTab === 'doctors' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>View Doctors & Book Appointment</h3>
            </div>

            {selectedDoctor ? (
              <div className="booking-box">
                <h4>
                  Book Appointment with {selectedDoctor.name} ({selectedDoctor.specialization})
                </h4>
                <p style={{ color: '#64748b', marginBottom: '12px' }}>
                  City: {selectedDoctor.city} • Consultation Fee: ₹{selectedDoctor.fees}
                </p>

                <form onSubmit={handleConfirmBooking} className="profile-form-grid">
                  <div className="form-group">
                    <label>Appointment Date *</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingForm.date}
                      onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Time Slot *</label>
                    <select
                      value={bookingForm.timeslot}
                      onChange={(e) => setBookingForm({ ...bookingForm, timeslot: e.target.value })}
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="04:30 PM">04:30 PM</option>
                      <option value="06:00 PM">06:00 PM</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label>Reason / Symptoms</label>
                    <input
                      placeholder="e.g., Routine checkup, fever, consultation..."
                      value={bookingForm.reason}
                      onChange={(e) => setBookingForm({ ...bookingForm, reason: e.target.value })}
                    />
                  </div>
                  <div className="form-actions full-width">
                    <button type="submit" className="primary-btn" disabled={bookingLoading}>
                      {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                    </button>
                    <button type="button" className="secondary-btn" onClick={() => setSelectedDoctor(null)}>
                      Back to Doctors
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* Filter Bar connected to /city/{city} and /specialization/{specialization} */}
                <form onSubmit={handleDoctorFilter} className="doctor-search-bar">
                  <input
                    placeholder="Filter by City (e.g., Mumbai)"
                    value={searchCity}
                    onChange={(e) => {
                      setSearchCity(e.target.value);
                      if (e.target.value) setSearchSpec('');
                    }}
                  />
                  <input
                    placeholder="Or Specialization (e.g., Cardiologist)"
                    value={searchSpec}
                    onChange={(e) => {
                      setSearchSpec(e.target.value);
                      if (e.target.value) setSearchCity('');
                    }}
                  />
                  <button type="submit" className="primary-btn">Search</button>
                  {(searchCity || searchSpec) && (
                    <button type="button" className="secondary-btn" onClick={handleResetFilters}>
                      Reset
                    </button>
                  )}
                </form>

                {loadingDoctors ? (
                  <p>Loading doctors...</p>
                ) : doctors.length === 0 ? (
                  <p>No doctors found.</p>
                ) : (
                  <div className="doctors-grid">
                    {doctors.map((doc) => (
                      <div key={doc.id} className="doctor-card">
                        {doc.image ? (
                          <img src={doc.image} alt={doc.name} className="doctor-img" />
                        ) : (
                          <div className="doctor-avatar">
                            {doc.name?.replace(/^Dr\.?\s*/i, '').charAt(0).toUpperCase() || 'D'}
                          </div>
                        )}
                        <h4>{doc.name}</h4>
                        <p className="doc-specialty">{doc.specialization}</p>
                        <p><small>📍 {doc.city} • {doc.experience} yrs exp</small></p>
                        <p><small>Consultation Fee: <strong>₹{doc.fees}</strong></small></p>
                        {doc.description && (
                          <p className="doc-desc">{doc.description}</p>
                        )}
                        <button
                          type="button"
                          className="primary-btn"
                          style={{ marginTop: '12px', width: '100%' }}
                          onClick={() => setSelectedDoctor(doc)}
                        >
                          Book Appointment
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* 4. MY APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>My Appointments</h3>
              <button type="button" className="primary-btn" onClick={() => setActiveTab('doctors')}>
                + Book New Appointment
              </button>
            </div>

            {appointments.length === 0 ? (
              <p>You have no appointments yet. Click "+ Book New Appointment" to schedule one.</p>
            ) : (
              <div className="appointments-list">
                {appointments.map((apt) => (
                  <div key={apt.id} className="appointment-row">
                    <div>
                      <h4>
                        {apt.doctor?.name || 'Doctor'} — <small>{apt.doctor?.specialization}</small>
                      </h4>
                      <p>
                        Date: <strong>{apt.appointmentdate ? apt.appointmentdate.split('T')[0] : 'N/A'}</strong> | Time:{' '}
                        <strong>{apt.timeslot}</strong>
                      </p>
                      <small>
                        Reason: {apt.reason} • Payment: <strong>{apt.paymentstatus || 'UNPAID'}</strong>
                      </small>
                    </div>
                    <span className="status-badge">{apt.status || 'PENDING'}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 5. MEDICAL RECORDS */}
        {activeTab === 'records' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>Medical Records</h3>
            </div>
            <p><strong>Recorded Medical History:</strong> {patient.medicalhistory || 'No medical records uploaded yet.'}</p>
          </section>
        )}

        {/* 6. LAB REPORTS */}
        {activeTab === 'reports' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>Lab Reports</h3>
            </div>
            <p>No lab reports available yet.</p>
          </section>
        )}

        {/* 7. SETTINGS */}
        {activeTab === 'settings' && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h3>Settings</h3>
            </div>
            <div className="settings-list">
              <p><strong>Account Email:</strong> {displayEmail}</p>
              <p><strong>Patient ID:</strong> #{patient.id}</p>
              <button
                type="button"
                className="primary-btn"
                style={{ marginTop: '12px' }}
                onClick={() => {
                  setActiveTab('profile');
                  setIsEditing(true);
                }}
              >
                Update Profile Details
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default PatientDashboard;