
import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './Forgotpassword.css';

const Forgotpassword = () => {

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const API = 'http://localhost:8080/medicare/users';

  const showMessage = (msg, type = 'error') => {
    setMessage(msg);
    setMessageType(type);
  };

  const getErrorMessage = (error) => {
    const data = error.response?.data;

    if (typeof data === 'string') return data;
    return data?.message || 'Something went wrong. Please try again.';
  };

  // STEP 1: Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!email.trim()) {
      showMessage('Please enter your registered email.');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/forgot-password`,
        { email: email.trim() }
      );

      showMessage(response.data, 'success');
      setStep(2);

    } catch (error) {
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!/^\d{6}$/.test(otp)) {
      showMessage('Please enter a valid 6-digit OTP.');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/verify-otp`,
        {
          email: email.trim(),
          otp: otp
        }
      );

      showMessage(response.data, 'success');
      setStep(3);

    } catch (error) {
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // RESEND OTP
  const handleResendOtp = async () => {
    setMessage('');

    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/forgot-password`,
        { email: email.trim() }
      );

      setOtp('');
      showMessage(response.data, 'success');

    } catch (error) {
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!newPassword || !confirmPassword) {
      showMessage('Please enter both password fields.');
      return;
    }

    if (newPassword.length < 8) {
      showMessage('Password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/reset-password`,
        {
          email: email.trim(),
          otp: otp,
          newPassword: newPassword
        }
      );

      showMessage(response.data, 'success');

      setEmail('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);

    } catch (error) {
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">

      <div className="forgot-card">

        {/* Logo */}
        <div className="forgot-logo">
          <span>✚</span>
          <h2>Medicare<span>+</span></h2>
        </div>

        <div className="forgot-heading">
          <h1>Forgot Password?</h1>
          <p>
            Don't worry! Follow the steps below to reset your password.
          </p>
        </div>

        {/* Step Progress */}
        <div className="forgot-progress">

          <div className={`progress-step ${step >= 1 ? 'completed' : ''}`}>
            <span>1</span>
            <small>Email</small>
          </div>

          <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>

          <div className={`progress-step ${step >= 2 ? 'completed' : ''}`}>
            <span>2</span>
            <small>Verify OTP</small>
          </div>

          <div className={`progress-line ${step >= 3 ? 'active' : ''}`}></div>

          <div className={`progress-step ${step >= 3 ? 'completed' : ''}`}>
            <span>3</span>
            <small>New Password</small>
          </div>

        </div>

        {/* STEP 1 */}
        {step === 1 && (

          <form onSubmit={handleSendOtp}>

            <div className="forgot-icon">📧</div>

            <h3>Enter Your Email</h3>

            <p className="step-description">
              Enter your registered email address. We will send you
              an OTP to verify your identity.
            </p>

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>

          </form>

        )}

        {/* STEP 2 */}
        {step === 2 && (

          <form onSubmit={handleVerifyOtp}>

            <div className="forgot-icon">🔐</div>

            <h3>Verify Your OTP</h3>

            <p className="step-description">
              We have sent a 6-digit OTP to
              <strong> {email}</strong>.
              Please check your inbox.
            </p>

            <label>Enter OTP</label>

            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              inputMode="numeric"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="resend-section">
              Didn't receive OTP?
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
              >
                Resend OTP
              </button>
            </div>

          </form>

        )}

        {/* STEP 3 */}
        {step === 3 && (

          <form onSubmit={handleResetPassword}>

            <div className="forgot-icon">🔒</div>

            <h3>Create New Password</h3>

            <p className="step-description">
              OTP verified successfully! Create a new password
              for your Medicare account.
            </p>

            <label>New Password</label>

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <label>Confirm Password</label>

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <label className="show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />
              Show Password
            </label>

            <button type="submit" disabled={loading}>
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>

          </form>

        )}

        {/* Messages */}
        {message && (
          <div className={`forgot-message ${messageType}`}>
            {message}
          </div>
        )}

        <div className="back-login">
          <Link to="/login">← Back to Login</Link>
        </div>

      </div>

    </div>
  );
};

export default Forgotpassword;
