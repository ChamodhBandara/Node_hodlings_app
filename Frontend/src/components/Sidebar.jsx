import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaHome, FaUsers, FaBuilding, FaClipboardList, FaSignOutAlt, FaChevronDown, FaChevronRight, FaBullhorn, FaBroadcastTower, FaCalendarAlt, FaChartLine, FaFileAlt, FaComments } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';


const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [isCampaignsOpen, setIsCampaignsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleCampaigns = () => {
    setIsCampaignsOpen(!isCampaignsOpen);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Admin Panel</h2>
      </div>

      <nav className="sidebar-nav">
        <Link 
          to="/admin-dashboard" 
          className={`nav-item ${location.pathname === '/admin-dashboard' ? 'active' : ''}`}
        >
          <FaHome className="nav-icon" />
          <span>Home</span>
        </Link>

        <div className="nav-section">
          <button className="nav-toggle" onClick={toggleMenu}>
            {isMenuOpen ? <FaChevronDown /> : <FaChevronRight />}
            <span>Management</span>
          </button>

          {isMenuOpen && (
            <div className="nav-submenu">
              <Link 
                to="/admin/clients" 
                className={`nav-item submenu-item ${location.pathname === '/admin/clients' ? 'active' : ''}`}
              >
                <FaBuilding className="nav-icon" />
                <span>Clients</span>
              </Link>

              <Link 
                to="/admin/employees" 
                className={`nav-item submenu-item ${location.pathname === '/admin/employees' ? 'active' : ''}`}
              >
                <FaUsers className="nav-icon" />
                <span>Employees</span>
              </Link>

              <Link 
                to="/admin/requests" 
                className={`nav-item submenu-item ${location.pathname === '/admin/requests' ? 'active' : ''}`}
              >
                <FaClipboardList className="nav-icon" />
                <span>Requests</span>
              </Link>

            

              <Link 
                to="/admin/channels" 
                className={`nav-item submenu-item ${location.pathname === '/admin/channels' ? 'active' : ''}`}
              >
                <FaBroadcastTower className="nav-icon" />
                <span>Channels</span>
              </Link>

              <div className="nav-section nested">
                <button className="nav-toggle submenu-item" onClick={toggleCampaigns}>
                  {isCampaignsOpen ? <FaChevronDown /> : <FaChevronRight />}
                  <FaBullhorn className="nav-icon" />
                  <span>Campaigns</span>
                </button>

                {isCampaignsOpen && (
                  <div className="nav-submenu nested-submenu">
                    <Link 
                      to="/admin/campaigns" 
                      className={`nav-item submenu-item nested ${location.pathname === '/admin/campaigns' ? 'active' : ''}`}
                    >
                      <FaBullhorn className="nav-icon" />
                      <span>Manage Campaigns</span>
                    </Link>

                    <Link 
                      to="/admin/schedule-summary" 
                      className={`nav-item submenu-item nested ${location.pathname === '/admin/schedule-summary' ? 'active' : ''}`}
                    >
                      <FaCalendarAlt className="nav-icon" />
                      <span>Schedule Summary</span>
                    </Link>

                    <Link 
                      to="/admin/monitoring" 
                      className={`nav-item submenu-item nested ${location.pathname === '/admin/monitoring' ? 'active' : ''}`}
                    >
                      <FaChartLine className="nav-icon" />
                      <span>3rd Party Monitoring</span>
                    </Link>

                    <Link 
                      to="/admin/agency-monitoring" 
                      className={`nav-item submenu-item nested ${location.pathname === '/admin/agency-monitoring' ? 'active' : ''}`}
                    >
                      <FaFileAlt className="nav-icon" />
                      <span>Agency Monitoring</span>
                    </Link>

                    <Link 
                      to="/admin/comments" 
                      className={`nav-item submenu-item nested ${location.pathname === '/admin/comments' ? 'active' : ''}`}
                    >
                      <FaComments className="nav-icon" />
                      <span>Comments</span>
                    </Link>
                  </div>
                )}
              </div>
              
            </div>
          )}
        </div>

        <button className="nav-item logout-btn" onClick={handleLogout}>
          <FaSignOutAlt className="nav-icon" />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default Sidebar;