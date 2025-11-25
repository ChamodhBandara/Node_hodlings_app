// src/pages/UserDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { FaSignOutAlt, FaUser, FaEdit } from 'react-icons/fa';
import './UserDashboard.css';

const UserDashboard = () => {
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(null);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const fetchUserDetails = async () => {
    try {
      const response = await userAPI.getDetails();
      setUserDetails(response.data);
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) {
      alert('Username cannot be empty');
      return;
    }

    try {
      await userAPI.updateUsername(newUsername);
      alert('Username updated successfully! Please login again with your new username.');
      logout();
      navigate('/user-login');
    } catch (error) {
      alert('Failed to update username');
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword.trim()) {
      alert('Password cannot be empty');
      return;
    }

    try {
      await userAPI.updatePassword(newPassword);
      alert('Password updated successfully!');
      setEditMode(null);
      setNewPassword('');
    } catch (error) {
      alert('Failed to update password');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>User Dashboard</h2>
        </div>
        <div className="nav-actions">
          <span className="user-info">Welcome, {user?.username}</span>
          <button className="logout-button" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>

      <div className="user-dashboard-container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-icon">
              <FaUser />
            </div>
            <h2>My Profile</h2>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <label>Name</label>
              <div className="detail-value">{userDetails?.name}</div>
            </div>

            <div className="detail-item">
              <label>Username</label>
              <div className="detail-value-editable">
                {editMode === 'username' ? (
                  <div className="edit-form">
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="Enter new username"
                    />
                    <div className="edit-actions">
                      <button className="save-button" onClick={handleUpdateUsername}>
                        Save
                      </button>
                      <button className="cancel-button" onClick={() => setEditMode(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span>{userDetails?.username}</span>
                    <button
                      className="edit-icon-button"
                      onClick={() => {
                        setEditMode('username');
                        setNewUsername(userDetails?.username || '');
                      }}
                    >
                      <FaEdit /> Edit
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="detail-item">
              <label>Email</label>
              <div className="detail-value">{userDetails?.email}</div>
            </div>

            <div className="detail-item">
              <label>Password</label>
              <div className="detail-value-editable">
                {editMode === 'password' ? (
                  <div className="edit-form">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                    />
                    <div className="edit-actions">
                      <button className="save-button" onClick={handleUpdatePassword}>
                        Save
                      </button>
                      <button className="cancel-button" onClick={() => setEditMode(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span>••••••••</span>
                    <button
                      className="edit-icon-button"
                      onClick={() => setEditMode('password')}
                    >
                      <FaEdit /> Change Password
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;