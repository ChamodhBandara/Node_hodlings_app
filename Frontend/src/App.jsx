// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import HomePage from './pages/HomePage';
import AdminLogin from './pages/AdminLogin';
import UserLogin from './pages/UserLogin';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeManagement from './pages/EmployeeManagement';
import RequestManagement from './pages/RequestManagement';
import UserDashboard from './pages/UserDashboard';
import ClientManagement from './pages/ClientManagement';
import CampaignManagement from './pages/CampaignManagement';
import ChannelManagement from './pages/ChannelManagement';
import ScheduleSummary from './pages/ScheduleSummary';
import ThirdPartyMonitoring from './pages/ThirdPartyMonitoring';
import AgencyMonitoring from './pages/AgencyMonitoring';
import Comment from './pages/Comment';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/register" element={<Register />} />
            
            {/* Admin routes with layout */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin-dashboard" replace />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="requests" element={<RequestManagement />} />
              <Route path="clients" element={<ClientManagement />} />
              <Route path="/admin/channels" element={<ChannelManagement />} />
              <Route path="campaigns" element={<CampaignManagement />} />
              <Route path="schedule-summary" element={<ScheduleSummary />} />
              <Route path="monitoring" element={<ThirdPartyMonitoring />} />
              <Route path="agency-monitoring" element={<AgencyMonitoring />} />
              <Route path="comments" element={<Comment />} />
              
              
            </Route>

            {/* Keep old routes for backward compatibility */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
            </Route>

            <Route
              path="/user-dashboard"
              element={
                <ProtectedRoute role="USER">
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Redirect old clients route to new one */}
            <Route path="/clients" element={<Navigate to="/admin/clients" replace />} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;