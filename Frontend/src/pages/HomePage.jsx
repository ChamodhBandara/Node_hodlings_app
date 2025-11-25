// src/pages/HomePage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserShield, FaUser, FaUserPlus } from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="home-header">
          <h1 className="home-title">Clients & Employees Management System</h1>
          <p className="home-subtitle">Professional Management Solution for International Companies</p>
        </div>

        <div className="home-cards">
          <div className="home-card" onClick={() => navigate('/admin-login')}>
            <div className="card-icon admin-icon">
              <FaUserShield />
            </div>
            <h2>Admin Login</h2>
            <p>Access administrative dashboard and manage users</p>
          </div>

          <div className="home-card" onClick={() => navigate('/user-login')}>
            <div className="card-icon user-icon">
              <FaUser />
            </div>
            <h2>User Login</h2>
            <p>Access your personal dashboard and profile</p>
          </div>

          <div className="home-card" onClick={() => navigate('/register')}>
            <div className="card-icon register-icon">
              <FaUserPlus />
            </div>
            <h2>Register</h2>
            <p>Create a new account and join our system</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;