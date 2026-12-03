
import React, { useState } from 'react';
import axios from 'axios';
import './Register.css';

const Register = () => {

    const [user, setUser] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'PATIENT'
    });

    const [patient, setPatient] = useState({
        age: '',
        gender: '',
        address: '',
        bloodgroup: '',
        medicalhistory: '',
        emergencycontact: ''
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // User fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setUser({
            ...user,
            [name]: value
        });
    };

    // Patient fields
    const handlePatientChange = (e) => {
        const { name, value } = e.target;

        setPatient({
            ...patient,
            [name]: value
        });
    };

    // Image upload
    const handleImageChange = (e) => {

        const file = e.target.files[0];

        if (file) {

            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image.');
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                setError('Image size should be less than 2 MB.');
                return;
            }

            setError('');
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    // Registration
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        if (!image) {
            setError('Please upload your profile image.');
            return;
        }

        try {

            setLoading(true);

            // STEP 1: Register User
            const formData = new FormData();

            formData.append('name', user.name);
            formData.append('email', user.email);
            formData.append('password', user.password);
            formData.append('phone', user.phone);
            formData.append('role', user.role);
            formData.append('profileImage', image);

            const response = await axios.post(
                'http://localhost:8080/medicare/users/add',
                formData
            );

            // STEP 2: Create Patient profile
            if (user.role === 'PATIENT') {

                const patientData = {

                    name: user.name,
                    email: user.email,
                    contact: user.phone,

                    age: Number(patient.age),
                    gender: patient.gender,
                    address: patient.address,
                    bloodgroup: patient.bloodgroup,
                    medicalhistory: patient.medicalhistory,
                    emergencycontact: patient.emergencycontact
                };

                await axios.post(
                    'http://localhost:8080/patient/add',
                    patientData
                );
            }

            setMessage(
                user.role === 'PATIENT'
                    ? 'Registration and patient profile created successfully!'
                    : response.data
            );

            // Reset form
            setUser({
                name: '',
                email: '',
                password: '',
                phone: '',
                role: 'PATIENT'
            });

            setPatient({
                age: '',
                gender: '',
                address: '',
                bloodgroup: '',
                medicalhistory: '',
                emergencycontact: ''
            });

            setImage(null);
            setPreview(null);

        } catch (err) {

            console.log(err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                'Registration failed. Please try again.'
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="register-page">

            <div className="register-container">

                <div className="register-left">

                    <div className="register-brand">
                        <span>✚</span> Medicare+
                    </div>

                    <h1>
                        Your Health,
                        <br />
                        Our Priority.
                    </h1>

                    <p>
                        Join Medicare and experience better
                        healthcare with trusted doctors
                        and personalized patient care.
                    </p>

                    <div className="register-benefits">
                        <p>✓ Easy appointment booking</p>
                        <p>✓ Connect with expert doctors</p>
                        <p>✓ Manage your health records</p>
                        <p>✓ Secure patient information</p>
                    </div>

                    <div className="register-decoration">
                        🩺
                    </div>

                </div>

                <div className="register-right">

                    <div className="form-heading">
                        <span>CREATE YOUR ACCOUNT</span>
                        <h2>Get Started with Medicare</h2>
                        <p>Please fill in your details to register.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* Profile Image */}
                        <div className="profile-upload">

                            <div className="profile-preview">

                                {preview ? (
                                    <img src={preview} alt="Profile Preview" />
                                ) : (
                                    <span>👤</span>
                                )}

                            </div>

                            <label htmlFor="profileImage">
                                Upload Profile Photo
                            </label>

                            <input
                                type="file"
                                id="profileImage"
                                accept="image/*"
                                onChange={handleImageChange}
                            />

                            <small>PNG, JPG (Maximum 2 MB)</small>

                        </div>

                        {/* User Details */}
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={user.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={user.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={user.password}
                                onChange={handleChange}
                                minLength="8"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={user.phone}
                                onChange={handleChange}
                                pattern="[0-9]{10}"
                                maxLength="10"
                                required
                            />
                        </div>

                        {/* Role */}
                        <div className="form-group">
                            <label>Register As</label>

                            <select
                                name="role"
                                value={user.role}
                                onChange={handleChange}
                                required
                            >
                                <option value="PATIENT">Patient</option>
                                <option value="DOCTOR">Doctor</option>
                            </select>
                        </div>

                        {/* Patient Details */}
                        {user.role === 'PATIENT' && (
                            <>
                                <h3>Patient Information</h3>

                                <div className="form-group">
                                    <label>Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        min="1"
                                        value={patient.age}
                                        onChange={handlePatientChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Gender</label>
                                    <select
                                        name="gender"
                                        value={patient.gender}
                                        onChange={handlePatientChange}
                                        required
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={patient.address}
                                        onChange={handlePatientChange}
                                        placeholder="Enter address"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Blood Group</label>
                                    <select
                                        name="bloodgroup"
                                        value={patient.bloodgroup}
                                        onChange={handlePatientChange}
                                        required
                                    >
                                        <option value="">Select Blood Group</option>
                                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                                            <option key={group} value={group}>
                                                {group}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Medical History</label>
                                    <textarea
                                        name="medicalhistory"
                                        value={patient.medicalhistory}
                                        onChange={handlePatientChange}
                                        placeholder="Enter medical history"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Emergency Contact</label>
                                    <input
                                        type="tel"
                                        name="emergencycontact"
                                        value={patient.emergencycontact}
                                        onChange={handlePatientChange}
                                        placeholder="Emergency contact number"
                                        pattern="[0-9]{10}"
                                        maxLength="10"
                                        required
                                    />
                                </div>
                            </>
                        )}

                        {/* Messages */}
                        {message && (
                            <div className="success-message">
                                ✓ {message}
                            </div>
                        )}

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="register-submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Registering...'
                                : 'Create Account →'}
                        </button>

                    </form>

                </div>

            </div>

        </div>
    );
};

export default Register;

