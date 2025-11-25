import React, { useState, useEffect } from 'react';
import { getChannels, createChannel, updateChannel, deleteChannel } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaFileExport, FaTimes, FaDownload } from 'react-icons/fa';
import ChannelModal from '../components/ChannelModal';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import '../pages/ChannelManagement.css';

const ChannelManagement = () => {
  const navigate = useNavigate();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchChannels();
  }, [currentPage]);

  const fetchChannels = async () => {
    try {
      setLoading(true);
      const response = await getChannels(currentPage, 10);
      setChannels(response.channels);
      setTotalPages(response.totalPages);
      setError('');
    } catch (err) {
      setError('Failed to fetch channels');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportClick = () => {
    setShowOverviewModal(true);
  };

  const exportToZip = async () => {
    try {
      const zip = new JSZip();
      
      // Fetch all channels for export
      const response = await getChannels(0, 10000); // Get all channels
      const allChannels = response.channels || [];
      
      // Create channels.csv
      const channelHeaders = ['Channel Code', 'Channel Name', 'Channel Type', 'Location', 'Status', 'Contact Person', 'Contact Email', 'Contact Phone', 'Notes'];
      const channelRows = allChannels.map(channel => [
        channel.channelCode || '',
        channel.channelName || '',
        channel.channelType || '',
        channel.location || '',
        channel.status || '',
        channel.contactPerson || '',
        channel.contactEmail || '',
        channel.contactPhone || '',
        (channel.notes || '').replace(/,/g, ';').replace(/\n/g, ' ')
      ]);
      
      const channelCSV = [
        channelHeaders.join(','),
        ...channelRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('channels.csv', channelCSV);
      
      // Create summary.txt
      const activeChannels = allChannels.filter(c => c.status === 'Active').length;
      const inactiveChannels = allChannels.filter(c => c.status === 'Inactive').length;
      
      const summary = `Channel Management Export Summary
Generated: ${new Date().toLocaleString()}

Total Channels: ${allChannels.length}
Active Channels: ${activeChannels}
Inactive Channels: ${inactiveChannels}

This export contains all channel data in CSV format.
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `channels_export_${new Date().getTime()}.zip`);
      
      setShowOverviewModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  const handleAddChannel = () => {
    setEditingChannel(null);
    setShowModal(true);
  };

  const handleEditChannel = (channel) => {
    setEditingChannel(channel);
    setShowModal(true);
  };

  const handleDeleteChannel = async (id) => {
    if (window.confirm('Are you sure you want to delete this channel?')) {
      try {
        await deleteChannel(id);
        fetchChannels();
      } catch (err) {
        setError('Failed to delete channel');
        console.error(err);
      }
    }
  };

  const handleSaveChannel = async (channelData) => {
    try {
      if (editingChannel) {
        await updateChannel(editingChannel.id, channelData);
      } else {
        await createChannel(channelData);
      }
      setShowModal(false);
      fetchChannels();
    } catch (err) {
      throw err;
    }
  };

  const filteredChannels = channels.filter(channel =>
    channel.channelId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    channel.channelName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMediumDisplay = (channel) => {
    if (!channel.mediumTypes || channel.mediumTypes.length === 0) {
      return 'N/A';
    }
    
    const mediumType = channel.mediumTypes[0];
    
    // If "Other" is selected, show the description
    if (mediumType === 'Other' && channel.otherDescription) {
      return `Other: ${channel.otherDescription}`;
    }
    
    return mediumType;
  };

  return (
    <div className="channel-management">
      <div className="channel-header">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h2>Channel Management</h2>
        <div className="header-actions">
          <button className="export-button" onClick={handleExportClick}>
            <FaFileExport /> Export Data
          </button>
          <button className="btn-add" onClick={handleAddChannel}>
            <i className="fas fa-plus"></i> Add Channel
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by Channel ID or Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading">Loading channels...</div>
      ) : (
        <>
          <div className="channel-table-container">
            <table className="channel-table">
              <thead>
                <tr>
                  <th>Channel ID</th>
                  <th>Channel Name</th>
                  <th>Medium Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredChannels.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="no-data">No channels found</td>
                  </tr>
                ) : (
                  filteredChannels.map((channel) => (
                    <tr key={channel.id}>
                      <td>{channel.channelId}</td>
                      <td>{channel.channelName}</td>
                      <td>
                        <span className="medium-badge">
                          {getMediumDisplay(channel)}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-edit"
                            onClick={() => handleEditChannel(channel)}
                            title="Edit"
                          >
                            <i className="fas fa-edit"></i> Update
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteChannel(channel.id)}
                            title="Delete"
                          >
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
              >
                Previous
              </button>
              <span>Page {currentPage + 1} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <ChannelModal
          channel={editingChannel}
          onClose={() => setShowModal(false)}
          onSave={handleSaveChannel}
        />
      )}

      {/* Export Overview Modal */}
      {showOverviewModal && (
        <div className="modal-overlay" onClick={() => setShowOverviewModal(false)}>
          <div className="overview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 Channel Data Export Overview</h2>
              <button className="close-button" onClick={() => setShowOverviewModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="overview-content">
              <div className="overview-stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">📡</div>
                  <div className="stat-info">
                    <h3>{channels.length}</h3>
                    <p>Total Channels</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-info">
                    <h3>{channels.filter(c => c.status === 'Active').length}</h3>
                    <p>Active Channels</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">❌</div>
                  <div className="stat-info">
                    <h3>{channels.filter(c => c.status === 'Inactive').length}</h3>
                    <p>Inactive Channels</p>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h3>📦 Files to be exported:</h3>
                <ul className="file-list">
                  <li>
                    <FaFileExport className="file-icon" />
                    <span>channels.csv</span>
                    <span className="file-count">({channels.length} records)</span>
                  </li>
                  <li>
                    <FaFileExport className="file-icon" />
                    <span>summary.txt</span>
                    <span className="file-count">(Summary report)</span>
                  </li>
                </ul>
              </div>

              <div className="export-info">
                <p>💡 The data will be exported as a ZIP file containing CSV files and a summary report.</p>
                <p>📅 Generated: {new Date().toLocaleString()}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-button" onClick={() => setShowOverviewModal(false)}>
                Cancel
              </button>
              <button className="confirm-export-button" onClick={exportToZip}>
                <FaDownload /> Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChannelManagement;