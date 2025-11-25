// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI, clientAPI, getAllChannels, getAllCampaigns } from '../services/api';
import { FaUsers, FaUserClock, FaBuilding, FaArrowRight, FaBullhorn, FaBroadcastTower } from 'react-icons/fa';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    employees: 0,
    requests: 0,
    clients: 0,
    channels: 0,
    campaigns: 0
  });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [employeesRes, requestsRes, clientsRes, channelsRes, campaignsRes] = await Promise.all([
        adminAPI.getEmployees().catch(() => ({ data: [] })),
        adminAPI.getRequests().catch(() => ({ data: [] })),
        clientAPI.getAllClients().catch(() => ({ data: [] })),
        getAllChannels().catch(() => []),
        getAllCampaigns().catch(() => [])
      ]);

      // Helper function to safely get array length
      const getCount = (data) => {
        if (Array.isArray(data)) return data.length;
        if (data && Array.isArray(data.data)) return data.data.length;
        if (typeof data === 'string') {
          try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed.length : 0;
          } catch {
            return 0;
          }
        }
        return 0;
      };

      setStats({
        employees: getCount(employeesRes.data),
        requests: getCount(requestsRes.data),
        clients: getCount(clientsRes.data),
        channels: getCount(channelsRes),
        campaigns: getCount(campaignsRes)
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set all stats to 0 on error
      setStats({
        employees: 0,
        requests: 0,
        clients: 0,
        channels: 0,
        campaigns: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const DashboardCard = ({ icon, title, count, color, onClick }) => (
    <div className="dashboard-card" style={{ borderTopColor: color }} onClick={onClick}>
      <div className="card-icon" style={{ background: color }}>
        {icon}
      </div>
      <div className="card-content">
        <h3>{title}</h3>
        <p className="card-count">{count}</p>
        <button className="card-button">
          View All <FaArrowRight />
        </button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <h2>Welcome back, {user?.username}!</h2>
        <p>Here's an overview of your admin dashboard</p>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="dashboard-cards">
          <DashboardCard
            icon={<FaUsers />}
            title="Employees"
            count={stats.employees}
            color="#60a5fa"
            onClick={() => navigate('/admin/employees')}
          />
          <DashboardCard
            icon={<FaUserClock />}
            title="Pending Requests"
            count={stats.requests}
            color="#a78bfa"
            onClick={() => navigate('/admin/requests')}
          />
          <DashboardCard
            icon={<FaBuilding />}
            title="Clients"
            count={stats.clients}
            color="#34d399"
            onClick={() => navigate('/admin/clients')}
          />
          <DashboardCard
            icon={<FaBroadcastTower />}
            title="Channels"
            count={stats.channels}
            color="#ec4899"
            onClick={() => navigate('/admin/channels')}
          />
          <DashboardCard
            icon={<FaBullhorn />}
            title="Campaigns"
            count={stats.campaigns}
            color="#f59e0b"
            onClick={() => navigate('/admin/campaigns')}
          />
        </div>
      )}

      <div className="dashboard-info">
        <div className="info-card">
          <h3>Quick Actions</h3>
          <ul>
            <li>• Review pending registration requests</li>
            <li>• Manage employee accounts</li>
            <li>• View and update client information</li>
            <li>• Configure and monitor channels</li>
            <li>• Create and manage marketing campaigns</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;