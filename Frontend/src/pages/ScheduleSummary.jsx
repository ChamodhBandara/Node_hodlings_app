import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaEdit, FaTrash, FaTimes, FaFileExport, FaDownload } from 'react-icons/fa';
import {
  getAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getAllCampaigns
} from '../services/api';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './ScheduleSummary.css';

const ScheduleSummary = () => {
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [availableMedias, setAvailableMedias] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    campaignId: '',
    campaignMediumId: null,
    campaignRefId: '',
    campaignName: '',
    medium: '',
    channel: '',
    sponsorship: '',
    frequency: '',
    rateCardValue: '',
    actualValue: '',
    saving: '',
    url: '',
    estimateNumber: '',
    status: 'Pending',
    isOtherMedium: false
  });

  useEffect(() => {
    fetchSchedules();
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

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const data = await getAllSchedules();
      setSchedules(data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      alert('Failed to fetch schedules');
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
      
      // Create schedules.csv
      const scheduleHeaders = ['Campaign Ref ID', 'Campaign Name', 'Medium', 'Channel', 'Sponsorship', 'Frequency', 'Rate Card Value', 'Actual Value', 'Saving', 'URL', 'Estimate Number', 'Status'];
      const scheduleRows = schedules.map(schedule => [
        schedule.campaignRefId || '',
        schedule.campaignName || '',
        schedule.medium || '',
        schedule.channel || '',
        schedule.sponsorship || '',
        schedule.frequency || '',
        schedule.rateCardValue || '',
        schedule.actualValue || '',
        schedule.saving || '',
        schedule.url || '',
        schedule.estimateNumber || '',
        schedule.status || ''
      ]);
      
      const scheduleCSV = [
        scheduleHeaders.join(','),
        ...scheduleRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('schedules.csv', scheduleCSV);
      
      // Create summary.txt
      const totalRateCardValue = schedules.reduce((sum, s) => sum + (parseFloat(s.rateCardValue) || 0), 0);
      const totalActualValue = schedules.reduce((sum, s) => sum + (parseFloat(s.actualValue) || 0), 0);
      const totalSaving = schedules.reduce((sum, s) => sum + (parseFloat(s.saving) || 0), 0);
      const pendingCount = schedules.filter(s => s.status === 'Pending').length;
      const approvedCount = schedules.filter(s => s.status === 'Approved').length;
      const rejectedCount = schedules.filter(s => s.status === 'Rejected').length;
      
      const summary = `Schedule Summary Export
Generated: ${new Date().toLocaleString()}

Total Schedules: ${schedules.length}
Pending: ${pendingCount}
Approved: ${approvedCount}
Rejected: ${rejectedCount}

Total Rate Card Value: $${totalRateCardValue.toFixed(2)}
Total Actual Value: $${totalActualValue.toFixed(2)}
Total Saving: $${totalSaving.toFixed(2)}
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `schedules_export_${new Date().getTime()}.zip`);
      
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
      // Store selected campaign for accessing its 'other' field
      setSelectedCampaign(selectedCampaign);
      
      // Store all available mediums for this campaign
      const mediums = selectedCampaign.campaignMedia || [];
      setAvailableMedias(mediums);

      // Check if campaign has OTHER medium type
      const hasOtherMedium = mediums.some(m => m.mediumType === 'OTHER');
      
      console.log('🔍 Campaign Selected:', selectedCampaign.campaignName);
      console.log('📋 All Mediums:', mediums.map(m => m.mediumType));
      console.log('✅ Has OTHER?', hasOtherMedium);

      // Get first campaign medium if exists
      const firstMedium = mediums.length > 0 ? mediums[0] : null;

      setFormData(prev => ({
        ...prev,
        campaignId: selectedCampaign.id,
        campaignRefId: selectedCampaign.campaignId,
        campaignName: selectedCampaign.campaignName,
        // Auto-fill medium and channel from first campaign medium
        medium: firstMedium ? firstMedium.mediumType : '',
        channel: firstMedium ? getChannelDescription(firstMedium, selectedCampaign) : '',
        campaignMediumId: firstMedium ? firstMedium.id : null,
        // If campaign has OTHER medium, make fields editable
        isOtherMedium: hasOtherMedium
      }));
      
      console.log('🎯 isOtherMedium set to:', hasOtherMedium);
    } else {
      setSelectedCampaign(null);
      setAvailableMedias([]);
    }
  };

  const handleMediumChange = (e) => {
    const selectedMediumId = e.target.value;
    const selectedMedium = availableMedias.find(m => m.id === parseInt(selectedMediumId));
    
    console.log('🔄 Medium Changed - Selected:', selectedMedium?.mediumType);
    console.log('🔄 Current isOtherMedium before update:', formData.isOtherMedium);
    
    if (selectedMedium) {
      setFormData(prev => ({
        ...prev,
        campaignMediumId: selectedMedium.id,
        medium: selectedMedium.mediumType,
        channel: getChannelDescription(selectedMedium, selectedCampaign)
        // Don't change isOtherMedium - it's set by campaign and should persist
      }));
      
      console.log('🔄 isOtherMedium should still be:', formData.isOtherMedium);
    } else {
      setFormData(prev => ({
        ...prev,
        campaignMediumId: null,
        medium: '',
        channel: ''
        // Don't change isOtherMedium - it's set by campaign and should persist
      }));
    }
  };

  // Helper to get channel description from medium
  const getChannelDescription = (medium, campaign = selectedCampaign) => {
    if (!medium) return '';
    
    switch (medium.mediumType) {
      case 'TV':
      case 'RADIO':
      case 'CINEMA':
      case 'DIGITAL':
      case 'LCD_SCREEN':
        return medium.commercialDuration ? `${medium.commercialDuration}s` : medium.mediumType;
      case 'PRESS':
        return medium.columns && medium.centimeters 
          ? `${medium.columns} cols × ${medium.centimeters} cm` 
          : 'PRESS';
      case 'MAGAZINE':
        return medium.pageType || 'MAGAZINE';
      case 'OTHER':
        // For OTHER type, show the campaign's 'other' field value
        return campaign && campaign.other ? `OTHER - ${campaign.other}` : 'OTHER';
      default:
        // For any other custom medium types
        return medium.mediumType || 'Custom Medium';
    }
  };

  // Helper to format medium display in dropdown
  const getMediumDisplayText = (medium, campaign = selectedCampaign) => {
    if (!medium) return '';
    
    const channelDesc = getChannelDescription(medium, campaign);
    
    // For OTHER type, the channelDesc already contains "OTHER - gbb", so just return it
    if (medium.mediumType === 'OTHER') {
      return campaign && campaign.other ? `OTHER - ${campaign.other}` : 'OTHER Medium';
    }
    
    // If medium type is same as channel description, avoid redundancy
    if (medium.mediumType === channelDesc) {
      return `${medium.mediumType} Medium${medium.spends ? ' (Budget: ' + medium.spends + ')' : ''}`;
    }
    
    // Otherwise show: "MediumType - Channel Description"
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
    
    if (!formData.campaignId) {
      alert('Please select a campaign');
      return;
    }

    setLoading(true);
    try {
      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, formData);
        alert('Schedule updated successfully!');
      } else {
        await createSchedule(formData);
        alert('Schedule created successfully!');
      }
      fetchSchedules();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving schedule:', error);
      alert('Failed to save schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    
    // Find the campaign to get available mediums
    const campaign = campaigns.find(c => c.id === schedule.campaignId);
    if (campaign && campaign.campaignMedia) {
      setSelectedCampaign(campaign);
      setAvailableMedias(campaign.campaignMedia);
    }
    
    setFormData({
      campaignId: schedule.campaignId || '',
      campaignMediumId: schedule.campaignMediumId || null,
      campaignRefId: schedule.campaignRefId || '',
      campaignName: schedule.campaignName || '',
      medium: schedule.medium || '',
      channel: schedule.channel || '',
      sponsorship: schedule.sponsorship || '',
      frequency: schedule.frequency || '',
      rateCardValue: schedule.rateCardValue || '',
      actualValue: schedule.actualValue || '',
      saving: schedule.saving || '',
      url: schedule.url || '',
      estimateNumber: schedule.estimateNumber || '',
      status: schedule.status || 'Pending'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this schedule?')) {
      setLoading(true);
      try {
        await deleteSchedule(id);
        alert('Schedule deleted successfully!');
        fetchSchedules();
      } catch (error) {
        console.error('Error deleting schedule:', error);
        alert('Failed to delete schedule');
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
      sponsorship: '',
      frequency: '',
      rateCardValue: '',
      actualValue: '',
      saving: '',
      url: '',
      estimateNumber: '',
      status: 'Pending',
      isOtherMedium: false
    });
    setEditingSchedule(null);
    setAvailableMedias([]);
    setSelectedCampaign(null);
  };

  const filteredSchedules = schedules.filter(schedule =>
    schedule.campaignRefId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    schedule.campaignName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    schedule.medium?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    schedule.channel?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="schedule-summary-page">
      <div className="schedule-header">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h2>Schedule Summary</h2>
        <div className="header-actions">
          <button className="export-button" onClick={handleExportClick}>
            <FaFileExport /> Export Data
          </button>
          <button className="btn-add" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus /> Add Schedule
          </button>
        </div>
      </div>

      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Search by Campaign ID, Name, Medium, or Channel..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="schedule-container">
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : filteredSchedules.length > 0 ? (
          <div className="schedule-grid">
            {filteredSchedules.map(schedule => (
              <div key={schedule.id} className="schedule-card">
                <div className="card-header">
                  <div className="card-title">
                    <h3>{schedule.campaignName}</h3>
                    <span className="campaign-id">{schedule.campaignRefId}</span>
                  </div>
                  <span className={`status-badge status-${schedule.status?.toLowerCase()}`}>
                    {schedule.status}
                  </span>
                </div>
                
                <div className="card-body">
                  <div className="info-row">
                    <div className="info-item">
                      <span className="info-label">Medium:</span>
                      <span className="info-value">{schedule.medium || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Channel:</span>
                      <span className="info-value">{schedule.channel || 'N/A'}</span>
                    </div>
                  </div>
                  
                  <div className="info-row">
                    <div className="info-item">
                      <span className="info-label">Sponsorship:</span>
                      <span className="info-value">{schedule.sponsorship || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Frequency:</span>
                      <span className="info-value">{schedule.frequency || 'N/A'}</span>
                    </div>
                  </div>
                  
                  <div className="financial-section">
                    <div className="financial-item">
                      <span className="financial-label">Rate Card</span>
                      <span className="financial-value">Rs. {schedule.rateCardValue || '0'}</span>
                    </div>
                    <div className="financial-item">
                      <span className="financial-label">Actual Value</span>
                      <span className="financial-value actual">Rs. {schedule.actualValue || '0'}</span>
                    </div>
                    <div className="financial-item saving-item">
                      <span className="financial-label">Saving</span>
                      <span className="financial-value saving">Rs. {schedule.saving || '0'}</span>
                    </div>
                  </div>
                  
                  {schedule.url && (
                    <div className="info-row">
                      <div className="info-item full-width">
                        <span className="info-label">URL:</span>
                        <a href={schedule.url} target="_blank" rel="noopener noreferrer" className="info-link">
                          {schedule.url}
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {schedule.estimateNumber && (
                    <div className="info-row">
                      <div className="info-item">
                        <span className="info-label">Estimate Number:</span>
                        <span className="info-value">{schedule.estimateNumber}</span>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="card-actions">
                  <button className="btn-edit-card" onClick={() => handleEdit(schedule)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="btn-delete-card" onClick={() => handleDelete(schedule.id)}>
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data-card">
            <p>No schedules found</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingSchedule ? 'Edit Schedule' : 'Add Schedule'}</h3>
              <button className="close-btn" onClick={() => { setShowModal(false); resetForm(); }}>
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="schedule-form">
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Campaign <span className="required">*</span></label>
                  <select
                    name="campaignId"
                    value={formData.campaignId}
                    onChange={handleCampaignChange}
                    required
                    disabled={editingSchedule} // Don't allow changing campaign when editing
                  >
                    <option value="">Select Campaign</option>
                    {campaigns.map(campaign => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.campaignId} - {campaign.campaignName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Medium Selector - Show if campaign has mediums */}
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
                
                {/* If campaign has OTHER medium OR no mediums, show Medium/Channel as editable */}
                {availableMedias.length > 0 ? (
                  <>
                    {formData.isOtherMedium ? (
                      <>
                        {/* Campaign has OTHER medium - make fields EDITABLE */}
                        <div className="form-group">
                          <label>Medium</label>
                          <input
                            type="text"
                            name="medium"
                            placeholder="Enter medium details"
                            value={formData.medium}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="form-group">
                          <label>Channel</label>
                          <input
                            type="text"
                            name="channel"
                            placeholder="Enter channel details"
                            value={formData.channel}
                            onChange={handleInputChange}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Campaign has NO OTHER medium - Display-only */}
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
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {/* If campaign has NO mediums at all, always show as editable */}
                    <div className="form-group">
                      <label>Medium</label>
                      <input
                        type="text"
                        name="medium"
                        placeholder="Enter medium (e.g., TV, RADIO, OTHER, etc.)"
                        value={formData.medium}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Channel</label>
                      <input
                        type="text"
                        name="channel"
                        placeholder="Enter channel details"
                        value={formData.channel}
                        onChange={handleInputChange}
                      />
                    </div>
                  </>
                )}
                
                <div className="form-group">
                  <label>Sponsorship</label>
                  <input
                    type="text"
                    name="sponsorship"
                    value={formData.sponsorship}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Frequency</label>
                  <input
                    type="text"
                    name="frequency"
                    value={formData.frequency}
                    onChange={handleInputChange}
                    placeholder="e.g., Daily, Weekly"
                  />
                </div>
                <div className="form-group">
                  <label>Rate Card Value (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="rateCardValue"
                    value={formData.rateCardValue}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Actual Value (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="actualValue"
                    value={formData.actualValue}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Saving (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="saving"
                    value={formData.saving}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group full-width">
                  <label>URL</label>
                  <input
                    type="url"
                    name="url"
                    value={formData.url}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Estimate Number</label>
                  <input
                    type="text"
                    name="estimateNumber"
                    value={formData.estimateNumber}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Status <span className="required">*</span></label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Saving...' : (editingSchedule ? 'Update' : 'Create')}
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
              <h3>Export Schedule Summary Data</h3>
              <button className="close-button" onClick={() => setShowOverviewModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="overview-content">
              <div className="overview-stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Schedules</div>
                    <div className="stat-value">{schedules.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-details">
                    <div className="stat-label">Approved</div>
                    <div className="stat-value">{schedules.filter(s => s.status === 'Approved').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">⏳</div>
                  <div className="stat-details">
                    <div className="stat-label">Pending</div>
                    <div className="stat-value">{schedules.filter(s => s.status === 'Pending').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Rate Card Value</div>
                    <div className="stat-value">${schedules.reduce((sum, s) => sum + (parseFloat(s.rateCardValue) || 0), 0).toFixed(2)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">💵</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Actual Value</div>
                    <div className="stat-value">${schedules.reduce((sum, s) => sum + (parseFloat(s.actualValue) || 0), 0).toFixed(2)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">💎</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Saving</div>
                    <div className="stat-value">${schedules.reduce((sum, s) => sum + (parseFloat(s.saving) || 0), 0).toFixed(2)}</div>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h4>Files to be exported:</h4>
                <ul className="file-list">
                  <li>
                    <span className="file-name">📄 schedules.csv</span>
                    <span className="file-count">{schedules.length} records</span>
                  </li>
                  <li>
                    <span className="file-name">📄 summary.txt</span>
                    <span className="file-count">Export summary</span>
                  </li>
                </ul>

                <div className="export-info">
                  <p>Export will be saved as: <strong>schedules_export_{new Date().getTime()}.zip</strong></p>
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

export default ScheduleSummary;
