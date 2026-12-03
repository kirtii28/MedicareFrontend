import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Header from './Components/Header';
import Home from './Pages/Home';
import About from './Pages/About';
import Login from './Pages/Login';
import Register from './Pages/Register';

import PatientDashboard from './Pages/PatientDashboard';
import DoctorDashboard from './Pages/DoctorDashboard';
import AdminDashboard from './Pages/AdminDashboard';
import Footer from './Components/Footer';
import Forgotpassword from './Pages/Forgotpassword';

function App() {
  return (
    <BrowserRouter>

      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path='/forgotpassword' element={<Forgotpassword/>} />

      
        <Route
          path="/patient-dashboard"
          element={<PatientDashboard />}
        />

        
        <Route
          path="/doctor-dashboard"
          element={<DoctorDashboard />}
        />

        
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

      </Routes>

     <Footer />
    </BrowserRouter>
  );
}

export default App;