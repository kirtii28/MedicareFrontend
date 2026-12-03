
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!loginData.email || !loginData.password) {
      setMessage('Please enter email and password.');
      return;
    }

    try {
      setLoading(true);

     
      const response = await axios.post(
        'http://localhost:8080/medicare/users/login',
        loginData
      );

      if (response.status === 200 &&
          response.data === 'Login successful') {

       
        const userResponse = await axios.get(
          'http://localhost:8080/medicare/users/all'
        );

      
        const user = userResponse.data.find(
          (u) =>
            u.email.toLowerCase() === loginData.email.toLowerCase()
        );

        if (!user) {
          setMessage('User details not found!');
          return;
        }

       
        localStorage.setItem('user', JSON.stringify(user));

        setMessage('Login successful!');
       

        window.dispatchEvent(new Event("authChange"));

       
        switch (user.role?.toUpperCase()) {

            
          case 'PATIENT':
            navigate('/patient-dashboard');
            break;

          case 'DOCTOR':
            navigate('/doctor-dashboard');
            break;

          case 'ADMIN':
            navigate('/admin-dashboard');
            break;

          default:
            setMessage('Invalid user role!');
        }
      }

    } catch (error) {
      setMessage(
        error.response?.data || 'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      <div className="login-left">
        <div className="login-brand">
          <span className="brand-icon">✚</span>
          <h2>Medicare</h2>
        </div>

        <div className="login-welcome">
          <h1>Your Health,<br />Our Priority.</h1>
          <p>
            Welcome to Medicare. Access your healthcare
            services, connect with doctors and manage
            your appointments with ease.
          </p>
        </div>

        <div className="login-decoration">
          <span>♥</span>
          <p>Care that makes a difference.</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">

          <div className="login-heading">
            <h2>Welcome Back!</h2>
            <p>Please login to your Medicare account.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={loginData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={loginData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {message && (
              <p className={
                message === 'Login successful!'
                  ? 'login-message success'
                  : 'login-message error'
              }>
                {message}
              </p>
            )}

             <div className="register-link">
            Forgot your password?
            <Link to="/forgotpassword"> Reset Now</Link>
          </div>

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <div className="register-link">
            Don't have an account?
            <Link to="/register"> Register Now</Link>
          </div>

          <div className="login-footer">
            Secure healthcare access with Medicare
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
