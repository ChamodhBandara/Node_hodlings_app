// src/pages/UserLogin.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { FaArrowLeft, FaUser } from 'react-icons/fa';
import './AuthPages.css';

const UserLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authHeader = 'Basic ' + btoa(`${username}:${password}`);
      const response = await authAPI.loginSuccess(authHeader);
      
      login(response.data, authHeader);
      navigate('/user-dashboard');
    } catch (err) {
      setError('Invalid credentials or account not approved yet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <button className="back-button" onClick={() => navigate('/')}>
        <FaArrowLeft /> Back to Home
      </button>

      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-icon user-gradient">
            <FaUser />
          </div>
          <h1>User Login</h1>
          <p>Access your personal dashboard</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <span onClick={() => navigate('/register')}>Register here</span></p>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;