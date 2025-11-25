import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaEdit, FaTrash, FaTimes, FaSearch, FaFileExport, FaDownload } from 'react-icons/fa';
import {
  getAllMonitoring,
  createMonitoring,
  updateMonitoring,
  deleteMonitoring,
  getAllCampaigns
} from '../services/api';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './ThirdPartyMonitoring.css';

const ThirdPartyMonitoring = () => {
  const navigate = useNavigate();
  const [monitoring, setMonitoring] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [availableMedias, setAvailableMedias] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editingMonitoring, setEditingMonitoring] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    campaignId: '',
    campaignMediumId: null,
    campaignRefId: '',
    campaignName: '',
    medium: '',
    channel: '',
    type: 'Commercial',
    commercialDurationSec: '',
    commercialSpots: '',
    plannedDurationSec: '',
    plannedSpots: '',
    airedDurationSec: '',
    airedSpots: '',
    missedDurationSec: '',
    missedSpots: ''
  });

  useEffect(() => {
    fetchMonitoring();
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const data = await getAllCampaigns();
      setCampaigns(data);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const fetchMonitoring = async () => {
    setLoading(true);
    try {
      const data = await getAllMonitoring();
      setMonitoring(data);
    } catch (error) {
      console.error('Error fetching monitoring:', error);
      alert('Failed to fetch monitoring records');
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
      
      // Create third_party_monitoring.csv
      const headers = ['Campaign Ref ID', 'Campaign Name', 'Medium', 'Channel', 'Type', 'Commercial Duration (sec)', 'Commercial Spots', 'Planned Duration (sec)', 'Planned Spots', 'Aired Duration (sec)', 'Aired Spots', 'Missed Duration (sec)', 'Missed Spots'];
      const rows = monitoring.map(m => [
        m.campaignRefId || '',
        m.campaignName || '',
        m.medium || '',
        m.channel || '',
        m.type || '',
        m.commercialDurationSec || '',
        m.commercialSpots || '',
        m.plannedDurationSec || '',
        m.plannedSpots || '',
        m.airedDurationSec || '',
        m.airedSpots || '',
        m.missedDurationSec || '',
        m.missedSpots || ''
      ]);
      
      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('third_party_monitoring.csv', csv);
      
      // Create summary.txt
      const totalPlannedSpots = monitoring.reduce((sum, m) => sum + (parseInt(m.plannedSpots) || 0), 0);
      const totalAiredSpots = monitoring.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0);
      const totalMissedSpots = monitoring.reduce((sum, m) => sum + (parseInt(m.missedSpots) || 0), 0);
      const totalCommercials = monitoring.filter(m => m.type === 'Commercial').length;
      const totalVAL = monitoring.filter(m => m.type === 'VAL').length;
      
      const summary = `3rd Party Monitoring Export Summary
Generated: ${new Date().toLocaleString()}

Total Records: ${monitoring.length}
Commercial: ${totalCommercials}
VAL: ${totalVAL}

Total Planned Spots: ${totalPlannedSpots}
Total Aired Spots: ${totalAiredSpots}
Total Missed Spots: ${totalMissedSpots}
Airing Accuracy: ${((totalAiredSpots / totalPlannedSpots) * 100 || 0).toFixed(2)}%
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `third_party_monitoring_export_${new Date().getTime()}.zip`);
      
      setShowOverviewModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  const handleCampaignChange = (e) => {
    const selectedCampaignId = e.target.value;
    const selectedCampaign = campaigns.find(c => c.id === parseInt(selectedCampaignId));
    
    if (selectedCampaign) {
      setSelectedCampaign(selectedCampaign);
      const mediums = selectedCampaign.campaignMedia || [];
      setAvailableMedias(mediums);

      const firstMedium = mediums.length > 0 ? mediums[0] : null;

      setFormData(prev => ({
        ...prev,
        campaignId: selectedCampaign.id,
        campaignRefId: selectedCampaign.campaignId,
        campaignName: selectedCampaign.campaignName,
        medium: firstMedium ? firstMedium.mediumType : '',
        channel: firstMedium ? getChannelDescription(firstMedium, selectedCampaign) : '',
        campaignMediumId: firstMedium ? firstMedium.id : null
      }));
    } else {
      setSelectedCampaign(null);
      setAvailableMedias([]);
    }
  };

  const handleMediumChange = (e) => {
    const selectedMediumId = e.target.value;
    const selectedMedium = availableMedias.find(m => m.id === parseInt(selectedMediumId));
    
    if (selectedMedium) {
      setFormData(prev => ({
        ...prev,
        campaignMediumId: selectedMedium.id,
        medium: selectedMedium.mediumType,
        channel: getChannelDescription(selectedMedium, selectedCampaign)
      }));
    }
  };

  const getChannelDescription = (medium, campaign = selectedCampaign) => {
    if (!medium) return '';
    
    switch (medium.mediumType) {
      case 'TV':
      case 'RADIO':
        return medium.commercialDuration ? `${medium.commercialDuration}s` : '';
      case 'PRESS':
        return medium.columns && medium.centimeters 
          ? `${medium.columns} cols × ${medium.centimeters} cm` 
          : 'PRESS';
      case 'MAGAZINE':
        return medium.pageType || 'MAGAZINE';
      case 'OTHER':
        return campaign && campaign.other ? `OTHER - ${campaign.other}` : 'OTHER';
      default:
        return medium.mediumType || '';
    }
  };

  const getMediumDisplayText = (medium, campaign) => {
    const channelDesc = getChannelDescription(medium, campaign);
    return `${medium.mediumType} - ${channelDesc}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const dataToSubmit = {
        ...formData,
        commercialDurationSec: formData.commercialDurationSec ? parseInt(formData.commercialDurationSec) : 0,
        commercialSpots: formData.commercialSpots ? parseInt(formData.commercialSpots) : 0,
        plannedDurationSec: formData.plannedDurationSec ? parseInt(formData.plannedDurationSec) : 0,
        plannedSpots: formData.plannedSpots ? parseInt(formData.plannedSpots) : 0,
        airedDurationSec: formData.airedDurationSec ? parseInt(formData.airedDurationSec) : 0,
        airedSpots: formData.airedSpots ? parseInt(formData.airedSpots) : 0,
        missedDurationSec: formData.missedDurationSec ? parseInt(formData.missedDurationSec) : 0,
        missedSpots: formData.missedSpots ? parseInt(formData.missedSpots) : 0
      };

      if (editingMonitoring) {
        await updateMonitoring(editingMonitoring.id, dataToSubmit);
        alert('Monitoring record updated successfully!');
      } else {
        await createMonitoring(dataToSubmit);
        alert('Monitoring record created successfully!');
      }
      
      setShowModal(false);
      resetForm();
      fetchMonitoring();
    } catch (error) {
      console.error('Error saving monitoring:', error);
      alert('Failed to save monitoring record: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (monitoringRecord) => {
    setEditingMonitoring(monitoringRecord);
    setFormData({
      campaignId: monitoringRecord.campaignId,
      campaignMediumId: monitoringRecord.campaignMediumId,
      campaignRefId: monitoringRecord.campaignRefId,
      campaignName: monitoringRecord.campaignName,
      medium: monitoringRecord.medium,
      channel: monitoringRecord.channel,
      type: monitoringRecord.type || 'Commercial',
      commercialDurationSec: monitoringRecord.commercialDurationSec || '',
      commercialSpots: monitoringRecord.commercialSpots || '',
      plannedDurationSec: monitoringRecord.plannedDurationSec || '',
      plannedSpots: monitoringRecord.plannedSpots || '',
      airedDurationSec: monitoringRecord.airedDurationSec || '',
      airedSpots: monitoringRecord.airedSpots || '',
      missedDurationSec: monitoringRecord.missedDurationSec || '',
      missedSpots: monitoringRecord.missedSpots || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this monitoring record?')) {
      try {
        await deleteMonitoring(id);
        alert('Monitoring record deleted successfully!');
        fetchMonitoring();
      } catch (error) {
        console.error('Error deleting monitoring:', error);
        alert('Failed to delete monitoring record');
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
      commercialDurationSec: '',
      commercialSpots: '',
      plannedDurationSec: '',
      plannedSpots: '',
      airedDurationSec: '',
      airedSpots: '',
      missedDurationSec: '',
      missedSpots: ''
    });
    setEditingMonitoring(null);
    setSelectedCampaign(null);
    setAvailableMedias([]);
  };

  const filteredMonitoring = monitoring.filter(record =>
    record.campaignRefId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.campaignName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.medium?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="monitoring-page">
      <div className="monitoring-header">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
        <h2>3rd Party Monitoring</h2>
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
        <div className="search-wrapper">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by Campaign ID, Name, Medium, or Type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="monitoring-container">
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : filteredMonitoring.length > 0 ? (
          <div className="cards-grid">
            {filteredMonitoring.map(record => (
              <div key={record.id} className="monitoring-card">
                <div className="card-header-section">
                  <div className="card-title-row">
                    <h3>{record.campaignName}</h3>
                    <span className={`type-badge ${record.type?.toLowerCase()}`}>{record.type}</span>
                  </div>
                  <p className="campaign-id">{record.campaignRefId}</p>
                </div>

                <div className="card-info-row">
                  <div className="info-item">
                    <span className="info-label">Medium:</span>
                    <span className="info-value">{record.medium}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Channel:</span>
                    <span className="info-value">{record.channel}</span>
                  </div>
                </div>

                <div className="metrics-section">
                  <div className="metric-group">
                    <h4>Commercial</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.commercialDurationSec || 0}s</strong></span>
                      <span>Spots: <strong>{record.commercialSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Planned</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.plannedDurationSec || 0}s</strong></span>
                      <span>Spots: <strong>{record.plannedSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Aired</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.airedDurationSec || 0}s</strong></span>
                      <span>Spots: <strong>{record.airedSpots || 0}</strong></span>
                    </div>
                  </div>

                  <div className="metric-group">
                    <h4>Missed</h4>
                    <div className="metric-row">
                      <span>Duration: <strong>{record.missedDurationSec || 0}s</strong></span>
                      <span>Spots: <strong>{record.missedSpots || 0}</strong></span>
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
            <p>No monitoring records found</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingMonitoring ? 'Edit Monitoring Record' : 'Add Monitoring Record'}</h3>
              <button className="close-btn" onClick={() => { setShowModal(false); resetForm(); }}>
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="monitoring-form">
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Campaign <span className="required">*</span></label>
                  <select
                    name="campaignId"
                    value={formData.campaignId}
                    onChange={handleCampaignChange}
                    required
                    disabled={editingMonitoring}
                  >
                    <option value="">Select Campaign</option>
                    {campaigns.map(campaign => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.campaignId} - {campaign.campaignName}
                      </option>
                    ))}
                  </select>
                </div>

                {formData.campaignId && availableMedias.length > 0 && (
                  <div className="form-group full-width">
                    <label>Select Medium <span className="required">*</span></label>
                    <select
                      name="campaignMediumId"
                      value={formData.campaignMediumId || ''}
                      onChange={handleMediumChange}
                      required
                    >
                      <option value="">Select Medium</option>
                      {availableMedias.map(medium => (
                        <option key={medium.id} value={medium.id}>
                          {getMediumDisplayText(medium, selectedCampaign)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label>Campaign ID (Display Only)</label>
                  <div className="display-field">
                    {formData.campaignRefId || 'N/A'}
                  </div>
                </div>
                <div className="form-group">
                  <label>Campaign Name (Display Only)</label>
                  <div className="display-field">
                    {formData.campaignName || 'N/A'}
                  </div>
                </div>

                <div className="form-group">
                  <label>Medium (Display Only)</label>
                  <div className="display-field">
                    {formData.medium || 'Select a medium first'}
                  </div>
                </div>
                <div className="form-group">
                  <label>Channel (Display Only)</label>
                  <div className="display-field">
                    {formData.channel || 'Select a medium first'}
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Type <span className="required">*</span></label>
                  <select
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

                <div className="form-group">
                  <label>Commercial Duration (Sec.)</label>
                  <input
                    type="number"
                    name="commercialDurationSec"
                    placeholder="Duration in seconds"
                    value={formData.commercialDurationSec}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Commercial Spots</label>
                  <input
                    type="number"
                    name="commercialSpots"
                    placeholder="Number of spots"
                    value={formData.commercialSpots}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Planned Duration (Sec.)</label>
                  <input
                    type="number"
                    name="plannedDurationSec"
                    placeholder="Duration in seconds"
                    value={formData.plannedDurationSec}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Planned Spots</label>
                  <input
                    type="number"
                    name="plannedSpots"
                    placeholder="Number of spots"
                    value={formData.plannedSpots}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Aired Duration (Sec.)</label>
                  <input
                    type="number"
                    name="airedDurationSec"
                    placeholder="Duration in seconds"
                    value={formData.airedDurationSec}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Aired Spots</label>
                  <input
                    type="number"
                    name="airedSpots"
                    placeholder="Number of spots"
                    value={formData.airedSpots}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Missed Duration (Sec.)</label>
                  <input
                    type="number"
                    name="missedDurationSec"
                    placeholder="Duration in seconds"
                    value={formData.missedDurationSec}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Missed Spots</label>
                  <input
                    type="number"
                    name="missedSpots"
                    placeholder="Number of spots"
                    value={formData.missedSpots}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingMonitoring ? 'Update' : 'Create'}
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
              <h3>Export 3rd Party Monitoring Data</h3>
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
                    <div className="stat-value">{monitoring.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📺</div>
                  <div className="stat-details">
                    <div className="stat-label">Commercial Type</div>
                    <div className="stat-value">{monitoring.filter(m => m.type === 'Commercial').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-details">
                    <div className="stat-label">VAL Type</div>
                    <div className="stat-value">{monitoring.filter(m => m.type === 'VAL').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📅</div>
                  <div className="stat-details">
                    <div className="stat-label">Planned Spots</div>
                    <div className="stat-value">{monitoring.reduce((sum, m) => sum + (parseInt(m.plannedSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-details">
                    <div className="stat-label">Aired Spots</div>
                    <div className="stat-value">{monitoring.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">❌</div>
                  <div className="stat-details">
                    <div className="stat-label">Missed Spots</div>
                    <div className="stat-value">{monitoring.reduce((sum, m) => sum + (parseInt(m.missedSpots) || 0), 0)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-details">
                    <div className="stat-label">Airing Accuracy</div>
                    <div className="stat-value">
                      {(() => {
                        const totalPlanned = monitoring.reduce((sum, m) => sum + (parseInt(m.plannedSpots) || 0), 0);
                        const totalAired = monitoring.reduce((sum, m) => sum + (parseInt(m.airedSpots) || 0), 0);
                        return totalPlanned > 0 ? ((totalAired / totalPlanned) * 100).toFixed(2) + '%' : '0%';
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h4>Files to be exported:</h4>
                <ul className="file-list">
                  <li>
                    <span className="file-name">📄 third_party_monitoring.csv</span>
                    <span className="file-count">{monitoring.length} records</span>
                  </li>
                  <li>
                    <span className="file-name">📄 summary.txt</span>
                    <span className="file-count">Export summary</span>
                  </li>
                </ul>

                <div className="export-info">
                  <p>Export will be saved as: <strong>third_party_monitoring_export_{new Date().getTime()}.zip</strong></p>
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

export default ThirdPartyMonitoring;
