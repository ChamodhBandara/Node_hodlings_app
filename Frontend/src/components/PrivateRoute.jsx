import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    // Not logged in, redirect to home page
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // User doesn't have the required role, redirect to appropriate dashboard
    if (user?.role === 'ADMIN') {
      return <Navigate to="/admin-dashboard" replace />;
    } else if (user?.role === 'USER') {
      return <Navigate to="/user-dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  // User is authenticated and has the required role
  return <Outlet />;
};

export default PrivateRoute;