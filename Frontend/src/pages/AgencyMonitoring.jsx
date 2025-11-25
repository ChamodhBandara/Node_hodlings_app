import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaEdit, FaTrash, FaTimes, FaFileExport, FaDownload } from 'react-icons/fa';
import {
  getAllAgencyMonitoring,
  createAgencyMonitoring,
  updateAgencyMonitoring,
  deleteAgencyMonitoring,
  getAllCampaigns
} from '../services/api';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './AgencyMonitoring.css';

const AgencyMonitoring = () => {
  const navigate = useNavigate();
  const [monitoringData, setMonitoringData] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [availableMedias, setAvailableMedias] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    campaignId: '',
    campaignMediumId: null,
    campaignRefId: '',
    campaignName: '',
    medium: '',
    channel: '',
    type: 'Commercial',
    scheduledSpots: '',
    scheduledSeconds: '',
    airedSpots: '',
    airedSeconds: '',
    varianceSpots: '',
    varianceSeconds: '',
    makegoodsSpots: '',
    makegoodsSeconds: '',
    rescheduledAiredSpots: '',
    rescheduledAiredSeconds: ''
  });

  useEffect(() => {
    fetchMonitoringData();
    fetchCampaigns();
  }, []);

  const fetchMonitoringData = async () => {
    setLoading(true);
    try {
      const data = await getAllAgencyMonitoring();
      setMonitoringData(data);
    } catch (error) {
      console.error('Error fetching agency monitoring data:', error);
      alert('Failed to load agency monitoring data');
    } finally {
      setLoading(false);
    }
  };

  const fetchCampaigns = async () => {
    try {
      const data = await getAllCampaigns();
      setCampaigns(data);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      alert('Failed to load campaigns');
    }
  };

  const handleExportClick = () => {
    setShowOverviewModal(true);
  };

  const exportToZip = async () => {
    try {
      const zip = new JSZip();
      
      // Create agency_monitoring.csv
      const headers = ['Campaign Ref ID', 'Campaign Name', 'Medium', 'Channel', 'Type', 'Scheduled Spots', 'Scheduled Seconds', 'Aired Spots', 'Aired Seconds', 'Variance Spots', 'Variance Seconds', 'Makegoods Spots', 'Makegoods Seconds', 'Rescheduled Aired Spots', 'Rescheduled Aired Seconds'];
      const rows = monitoringData.map(m => [
        m.campaignRefId || '',
        m.campaignName || '',
        m.medium || '',
        m.channel || '',
        m.type || '',
        m.scheduledSpots || '',
        m.scheduledSeconds || '',
        m.airedSpots || '',
        m.airedSeconds || '',
        m.varianceSpots || '',
        m.varianceSeconds || '',
        m.makegoodsSpots || '',
        m.makegoodsSeconds || '',
        m.rescheduledAiredSpots || '',
        m.rescheduledAiredSeconds || ''
      ]);
      
      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('agency_monitoring.csv', csv);
      
      // Create summary.txt
      const totalScheduledSpots = monitoringData.reduce((sum, m) => sum + (parseInt(m.scheduledSpots) || 0), 0);
      const totalAiredSpots = monitoringData.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0);
      const totalVarianceSpots = monitoringData.reduce((sum, m) => sum + (parseInt(m.varianceSpots) || 0), 0);
      const totalMakegoodsSpots = monitoringData.reduce((sum, m) => sum + (parseInt(m.makegoodsSpots) || 0), 0);
      const totalCommercials = monitoringData.filter(m => m.type === 'Commercial').length;
      const totalVAL = monitoringData.filter(m => m.type === 'VAL').length;
      const totalOther = monitoringData.filter(m => m.type === 'Total').length;
      
      const summary = `Agency Monitoring Export Summary
Generated: ${new Date().toLocaleString()}

Total Records: ${monitoringData.length}
Commercial: ${totalCommercials}
VAL: ${totalVAL}
Total: ${totalOther}

Total Scheduled Spots: ${totalScheduledSpots}
Total Aired Spots: ${totalAiredSpots}
Total Variance Spots: ${totalVarianceSpots}
Total Makegoods Spots: ${totalMakegoodsSpots}
Airing Accuracy: ${((totalAiredSpots / totalScheduledSpots) * 100 || 0).toFixed(2)}%
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `agency_monitoring_export_${new Date().getTime()}.zip`);
      
      setShowOverviewModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  const handleCampaignChange = (campaignId) => {
    const campaign = campaigns.find(c => c.id === parseInt(campaignId));
    
    if (campaign) {
      setSelectedCampaign(campaign);
      setAvailableMedias(campaign.campaignMedia || []);
      
      setFormData(prev => ({
        ...prev,
        campaignId: campaign.id,
        campaignRefId: campaign.campaignId, // Use campaignId field from entity
        campaignName: campaign.campaignName,
        campaignMediumId: null,
        medium: '',
        channel: ''
      }));
    } else {
      setSelectedCampaign(null);
      setAvailableMedias([]);
      setFormData(prev => ({
        ...prev,
        campaignId: '',
        campaignRefId: '',
        campaignName: '',
        campaignMediumId: null,
        medium: '',
        channel: ''
      }));
    }
  };

  const handleCampaignMediumChange = (mediumId) => {
    const medium = availableMedias.find(m => m.id === parseInt(mediumId));
    
    if (medium) {
      setFormData(prev => ({
        ...prev,
        campaignMediumId: medium.id,
        medium: medium.mediumType || '',
        channel: '' // Channel is not in CampaignMedium, user can input manually
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        campaignMediumId: null,
        medium: '',
        channel: ''
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Spots') || name.includes('Seconds') ? (value === '' ? '' : parseInt(value)) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.campaignId) {
      alert('Please select a campaign');
      return;
    }

    setLoading(true);
    try {
      if (editingRecord) {
        await updateAgencyMonitoring(editingRecord.id, formData);
        alert('Agency monitoring record updated successfully!');
      } else {
        await createAgencyMonitoring(formData);
        alert('Agency monitoring record created successfully!');
      }
      fetchMonitoringData();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving agency monitoring record:', error);
      alert('Failed to save agency monitoring record');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    
    // Find the campaign to get available mediums
    const campaign = campaigns.find(c => c.id === record.campaignId);
    if (campaign && campaign.campaignMedia) {
      setSelectedCampaign(campaign);
      setAvailableMedias(campaign.campaignMedia);
    }
    
    setFormData({
      campaignId: record.campaignId || '',
      campaignMediumId: record.campaignMediumId || null,
      campaignRefId: record.campaignRefId || '',
      campaignName: record.campaignName || '',
      medium: record.medium || '',
      channel: record.channel || '',
      type: record.type || 'Commercial',
      scheduledSpots: record.scheduledSpots || 0,
      scheduledSeconds: record.scheduledSeconds || 0,
      airedSpots: record.airedSpots || 0,
      airedSeconds: record.airedSeconds || 0,
      varianceSpots: record.varianceSpots || 0,
      varianceSeconds: record.varianceSeconds || 0,
      makegoodsSpots: record.makegoodsSpots || 0,
      makegoodsSeconds: record.makegoodsSeconds || 0,
      rescheduledAiredSpots: record.rescheduledAiredSpots || 0,
      rescheduledAiredSeconds: record.rescheduledAiredSeconds || 0
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setLoading(true);
      try {
        await deleteAgencyMonitoring(id);
        alert('Record deleted successfully!');
        fetchMonitoringData();
      } catch (error) {
        console.error('Error deleting record:', error);
        alert('Failed to delete record');
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      campaignId: '',
      campaignMediumId: null,
      campaignRefId: '',
      campaignName: '',
      medium: '',
      channel: '',
      type: 'Commercial',
      scheduledSpots: 0,
      scheduledSeconds: 0,
      airedSpots: 0,
      airedSeconds: 0,
      varianceSpots: 0,
      varianceSeconds: 0,
      makegoodsSpots: 0,
      makegoodsSeconds: 0,
      rescheduledAiredSpots: 0,
      rescheduledAiredSeconds: 0
    });
    setEditingRecord(null);
    setAvailableMedias([]);
    setSelectedCampaign(null);
  };

  const filteredData = monitoringData.filter(record =>
    record.campaignRefId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.campaignName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.medium?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.channel?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="agency-monitoring-page">
      <div className="monitoring-header">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h2>Agency Monitoring</h2>
        <div className="header-actions">
          <button className="export-button" onClick={handleExportClick}>
            <FaFileExport /> Export Data
          </button>
          <button className="btn-add" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus /> Add Record
          </button>
        </div>
      </div>

      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Search by Campaign ID, Name, Medium, Channel, or Type..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="monitoring-container">
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : filteredData.length > 0 ? (
          <div className="cards-grid">
            {filteredData.map(record => (
              <div key={record.id} className="monitoring-card">
                <div className="card-header-section">
                  <div className="card-title-row">
                    <h3>{record.campaignName}</h3>
                    <span className={`type-badge ${record.type?.toLowerCase()}`}>
                      {record.type}
                    </span>
                  </div>
                  <p className="campaign-id">{record.campaignRefId}</p>
                </div>

                <div className="card-info-row">
                  <div className="info-item">
                    <span className="info-label">Medium:</span>
                    <span className="info-value">{record.medium || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Channel:</span>
                    <span className="info-value">{record.channel || 'N/A'}</span>
                  </div>
                </div>

                <div className="metrics-section">
                  <div className="metric-group">
                    <h4>Scheduled</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.scheduledSeconds || 0}s</strong></span>
                      <span>Spots: <strong>{record.scheduledSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Aired</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.airedSeconds || 0}s</strong></span>
                      <span>Spots: <strong>{record.airedSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Variance</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.varianceSeconds || 0}s</strong></span>
                      <span>Spots: <strong>{record.varianceSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Makegoods</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.makegoodsSeconds || 0}s</strong></span>
                      <span>Spots: <strong>{record.makegoodsSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Rescheduled & Aired</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.rescheduledAiredSeconds || 0}s</strong></span>
                      <span>Spots: <strong>{record.rescheduledAiredSpots || 0}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  <button className="btn-edit" onClick={() => handleEdit(record)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(record.id)}>
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data-message">
            <p>No agency monitoring records found</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content agency-modal">
            <div className="modal-header">
              <h3>{editingRecord ? 'Edit' : 'Add'} Agency Monitoring Record</h3>
              <button className="close-modal" onClick={() => { setShowModal(false); resetForm(); }}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="monitoring-form">
              {/* Campaign Selection */}
              <div className="form-section">
                <h4>Campaign Information</h4>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="campaignId">Campaign *</label>
                    <select
                      id="campaignId"
                      value={formData.campaignId}
                      onChange={(e) => handleCampaignChange(e.target.value)}
                      required
                    >
                      <option value="">Select Campaign</option>
                      {campaigns.map(campaign => (
                        <option key={campaign.id} value={campaign.id}>
                          {campaign.campaignId} - {campaign.campaignName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="campaignRefId">Campaign ID</label>
                    <input
                      type="text"
                      id="campaignRefId"
                      value={formData.campaignRefId}
                      readOnly
                      className="readonly-field"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="campaignName">Campaign Name</label>
                    <input
                      type="text"
                      id="campaignName"
                      value={formData.campaignName}
                      readOnly
                      className="readonly-field"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="medium">Medium</label>
                    <input
                      type="text"
                      id="medium"
                      name="medium"
                      value={formData.medium}
                      onChange={handleInputChange}
                      placeholder="Enter medium (e.g., TV, Radio, Press)"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="channel">Channel</label>
                    <input
                      type="text"
                      id="channel"
                      name="channel"
                      value={formData.channel}
                      onChange={handleInputChange}
                      placeholder="Enter channel name"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="type">Type *</label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Commercial">Commercial</option>
                      <option value="VAL">VAL</option>
                      <option value="Total">Total</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Scheduled Metrics */}
              <div className="form-section">
                <h4>Scheduled</h4>
                <div className="form-grid metrics-grid">
                  <div className="form-group">
                    <label htmlFor="scheduledSpots">Spots</label>
                    <input
                      type="number"
                      id="scheduledSpots"
                      name="scheduledSpots"
                      value={formData.scheduledSpots}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="scheduledSeconds">Duration (Seconds)</label>
                    <input
                      type="number"
                      id="scheduledSeconds"
                      name="scheduledSeconds"
                      value={formData.scheduledSeconds}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Aired Metrics */}
              <div className="form-section">
                <h4>Aired</h4>
                <div className="form-grid metrics-grid">
                  <div className="form-group">
                    <label htmlFor="airedSpots">Spots</label>
                    <input
                      type="number"
                      id="airedSpots"
                      name="airedSpots"
                      value={formData.airedSpots}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="airedSeconds">Duration (Seconds)</label>
                    <input
                      type="number"
                      id="airedSeconds"
                      name="airedSeconds"
                      value={formData.airedSeconds}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Variance Metrics */}
              <div className="form-section">
                <h4>Variance</h4>
                <div className="form-grid metrics-grid">
                  <div className="form-group">
                    <label htmlFor="varianceSpots">Spots</label>
                    <input
                      type="number"
                      id="varianceSpots"
                      name="varianceSpots"
                      value={formData.varianceSpots}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="varianceSeconds">Duration (Seconds)</label>
                    <input
                      type="number"
                      id="varianceSeconds"
                      name="varianceSeconds"
                      value={formData.varianceSeconds}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Makegoods Metrics */}
              <div className="form-section">
                <h4>Makegoods</h4>
                <div className="form-grid metrics-grid">
                  <div className="form-group">
                    <label htmlFor="makegoodsSpots">Spots</label>
                    <input
                      type="number"
                      id="makegoodsSpots"
                      name="makegoodsSpots"
                      value={formData.makegoodsSpots}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="makegoodsSeconds">Duration (Seconds)</label>
                    <input
                      type="number"
                      id="makegoodsSeconds"
                      name="makegoodsSeconds"
                      value={formData.makegoodsSeconds}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Rescheduled & Aired Metrics */}
              <div className="form-section">
                <h4>Rescheduled & Aired</h4>
                <div className="form-grid metrics-grid">
                  <div className="form-group">
                    <label htmlFor="rescheduledAiredSpots">Spots</label>
                    <input
                      type="number"
                      id="rescheduledAiredSpots"
                      name="rescheduledAiredSpots"
                      value={formData.rescheduledAiredSpots}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="rescheduledAiredSeconds">Duration (Seconds)</label>
                    <input
                      type="number"
                      id="rescheduledAiredSeconds"
                      name="rescheduledAiredSeconds"
                      value={formData.rescheduledAiredSeconds}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn-cancel" 
                  onClick={() => { setShowModal(false); resetForm(); }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-submit"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : (editingRecord ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Export Overview Modal */}
      {showOverviewModal && (
        <div className="overview-modal">
          <div className="overview-modal-content">
            <div className="modal-header">
              <h3>Export Agency Monitoring Data</h3>
              <button className="close-button" onClick={() => setShowOverviewModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="overview-content">
              <div className="overview-stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Records</div>
                    <div className="stat-value">{monitoringData.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📺</div>
                  <div className="stat-details">
                    <div className="stat-label">Commercial Type</div>
                    <div className="stat-value">{monitoringData.filter(m => m.type === 'Commercial').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-details">
                    <div className="stat-label">VAL Type</div>
                    <div className="stat-value">{monitoringData.filter(m => m.type === 'VAL').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📈</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Type</div>
                    <div className="stat-value">{monitoringData.filter(m => m.type === 'Total').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📅</div>
                  <div className="stat-details">
                    <div className="stat-label">Scheduled Spots</div>
                    <div className="stat-value">{monitoringData.reduce((sum, m) => sum + (parseInt(m.scheduledSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-details">
                    <div className="stat-label">Aired Spots</div>
                    <div className="stat-value">{monitoringData.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-details">
                    <div className="stat-label">Variance Spots</div>
                    <div className="stat-value">{monitoringData.reduce((sum, m) => sum + (parseInt(m.varianceSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔄</div>
                  <div className="stat-details">
                    <div className="stat-label">Makegoods Spots</div>
                    <div className="stat-value">{monitoringData.reduce((sum, m) => sum + (parseInt(m.makegoodsSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-details">
                    <div className="stat-label">Airing Accuracy</div>
                    <div className="stat-value">
                      {(() => {
                        const totalScheduled = monitoringData.reduce((sum, m) => sum + (parseInt(m.scheduledSpots) || 0), 0);
                        const totalAired = monitoringData.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0);
                        return totalScheduled > 0 ? ((totalAired / totalScheduled) * 100).toFixed(2) + '%' : '0%';
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h4>Files to be exported:</h4>
                <ul className="file-list">
                  <li>
                    <span className="file-name">📄 agency_monitoring.csv</span>
                    <span className="file-count">{monitoringData.length} records</span>
                  </li>
                  <li>
                    <span className="file-name">📄 summary.txt</span>
                    <span className="file-count">Export summary</span>
                  </li>
                </ul>

                <div className="export-info">
                  <p>Export will be saved as: <strong>agency_monitoring_export_{new Date().getTime()}.zip</strong></p>
                </div>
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

export default AgencyMonitoring;
