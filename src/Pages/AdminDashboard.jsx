
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {

  const navigate = useNavigate();

  // Dashboard statistics
  const statistics = [
    {
      title: 'Total Users',
      value: '—',
      icon: '👥',
      color: 'blue',
      path: '/admin/users'
    },
    {
      title: 'Total Patients',
      value: '—',
      icon: '🧑‍⚕️',
      color: 'green',
      path: '/admin/patients'
    },
    {
      title: 'Total Doctors',
      value: '—',
      icon: '🩺',
      color: 'purple',
      path: '/admin/doctors'
    },
    {
      title: 'Appointments',
      value: '—',
      icon: '📅',
      color: 'orange',
      path: '/admin/appointments'
    }
  ];

  // Entity management modules
  const modules = [
    {
      title: 'User Management',
      description: 'Manage registered users and their roles.',
      icon: '👥',
      color: 'blue',
      path: '/admin/users'
    },
    {
      title: 'Patient Management',
      description: 'View and manage patient information.',
      icon: '🧑‍⚕️',
      color: 'green',
      path: '/admin/patients'
    },
    {
      title: 'Doctor Management',
      description: 'Manage doctor profiles and details.',
      icon: '🩺',
      color: 'purple',
      path: '/admin/doctors'
    },
    {
      title: 'Appointment Management',
      description: 'Monitor and manage appointments.',
      icon: '📅',
      color: 'orange',
      path: '/admin/appointments'
    },
    {
      title: 'Medicine Management',
      description: 'Manage medicines and availability.',
      icon: '💊',
      color: 'pink',
      path: '/admin/medicines'
    },
    {
      title: 'Lab Test Management',
      description: 'Manage laboratory tests and services.',
      icon: '🧪',
      color: 'cyan',
      path: '/admin/labtests'
    },
    {
      title: 'Order Management',
      description: 'View and manage customer orders.',
      icon: '📦',
      color: 'yellow',
      path: '/admin/orders'
    },
    {
      title: 'Cart Management',
      description: 'View cart items and shopping activity.',
      icon: '🛒',
      color: 'red',
      path: '/admin/cart'
    }
  ];

  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <div className="admin-logo">
          <span>✚</span>
          <h2>Medicare</h2>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <h4>Administrator</h4>
            <p>System Admin</p>
          </div>
        </div>

        <nav className="admin-nav">

          <p className="nav-heading">MAIN MENU</p>

          <button className="nav-item active">
            <span>▦</span> Dashboard
          </button>

          <p className="nav-heading">MANAGEMENT</p>

          <button className="nav-item"
            onClick={() => navigate('/admin/users')}>
            <span>👥</span> Users
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/patients')}>
            <span>🧑‍⚕️</span> Patients
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/doctors')}>
            <span>🩺</span> Doctors
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/appointments')}>
            <span>📅</span> Appointments
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/medicines')}>
            <span>💊</span> Medicines
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/labtests')}>
            <span>🧪</span> Lab Tests
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/orders')}>
            <span>📦</span> Orders
          </button>

          <button className="nav-item"
            onClick={() => navigate('/admin/cart')}>
            <span>🛒</span> Cart Items
          </button>

          <div className="admin-sidebar-bottom">
            <button className="nav-item"
              onClick={() => {
                localStorage.removeItem('user');
                navigate('/login');
              }}>
              <span>↪</span> Logout
            </button>
          </div>

        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">

        {/* Topbar */}
        <header className="admin-topbar">
          <div>
            <h2>Admin Dashboard</h2>
            <p>Welcome back! Here's your Medicare overview.</p>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-status">● System Overview</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="admin-content">

          {/* Welcome Banner */}
          <section className="admin-welcome">
            <div>
              <span>MEDICARE ADMINISTRATION</span>
              <h1>Welcome to Medicare! 👋</h1>
              <p>
                Manage your healthcare platform, monitor activities
                and keep everything running smoothly.
              </p>
            </div>

            <div className="welcome-icon">✚</div>
          </section>

          {/* Statistics */}
          <section className="admin-section">

            <div className="section-heading">
              <div>
                <h2>Platform Overview</h2>
                <p>Quick summary of your Medicare platform.</p>
              </div>
            </div>

            <div className="statistics-grid">

              {statistics.map((item, index) => (
                <div className="stat-card" key={index}>
                  <div className={`stat-icon ${item.color}`}>
                    {item.icon}
                  </div>

                  <div>
                    <p>{item.title}</p>
                    <h2>{item.value}</h2>
                    <span>Connect API to load records</span>
                  </div>
                </div>
              ))}

            </div>
          </section>

          {/* Management Modules */}
          <section className="admin-section">

            <div className="section-heading">
              <div>
                <h2>Manage Medicare</h2>
                <p>Access and manage all platform modules.</p>
              </div>
            </div>

            <div className="modules-grid">

              {modules.map((module, index) => (
                <div className="module-card" key={index}>

                  <div className={`module-icon ${module.color}`}>
                    {module.icon}
                  </div>

                  <h3>{module.title}</h3>

                  <p>{module.description}</p>

                  <button
                    className="module-link"
                    onClick={() => navigate(module.path)}
                  >
                    Manage Module <span>→</span>
                  </button>

                </div>
              ))}

            </div>
          </section>

          {/* Recent Activity */}
          <section className="admin-section">

            <div className="section-heading">
              <div>
                <h2>Recent Activity</h2>
                <p>Recent platform updates will appear here.</p>
              </div>
            </div>

            <div className="activity-empty">
              <div>📋</div>
              <h3>No activity available</h3>
              <p>
                Recent registrations, appointments and orders
                will be displayed here once connected to the backend.
              </p>
            </div>

          </section>

        </div>

        <footer className="admin-footer">
          © 2026 Medicare Management System. All rights reserved.
        </footer>

      </main>
    </div>
  );
};

export default AdminDashboard;
