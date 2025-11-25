import React, { useState, useEffect } from 'react';
import { getAllCampaigns, getCampaignById, createCampaign, updateCampaign, deleteCampaign, clientAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaFileExport, FaTimes, FaDownload } from 'react-icons/fa';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './CampaignManagement.css';

const CampaignManagement = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [clients, setClients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expandedCampaigns, setExpandedCampaigns] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    campaignId: '',
    campaignName: '',
    startDate: '',
    endDate: '',
    audienceSize: '',
    clientId: '',
    marketingObjectives: '',
    communicationObjectives: '',
    other: '',
    targetAudiences: [''],
    selectedMedia: {
      TV: false,
      RADIO: false,
      PRESS: false,
      MAGAZINE: false,
      CINEMA: false,
      DIGITAL: false,
      LCD_SCREEN: false,
      OTHER: false
    },
    mediaData: {
      TV: [{ commercialDuration: '', spends: '' }],
      RADIO: [{ commercialDuration: '', spends: '' }],
      PRESS: [{ columns: '', centimeters: '', spends: '' }],
      MAGAZINE: [{ pageType: 'FULL', spends: '' }],
      CINEMA: [{ commercialDuration: '', spends: '' }],
      DIGITAL: [{ commercialDuration: '', spends: '' }],
      LCD_SCREEN: [{ commercialDuration: '', spends: '' }],
      OTHER: [{ spends: '' }]
    }
  });

  useEffect(() => {
    fetchCampaigns();
    fetchClients();
  }, []);

  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Auto-dismiss error message after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchCampaigns = async () => {
    try {
      const data = await getAllCampaigns();
      setCampaigns(data);
    } catch (err) {
      setError('Failed to fetch campaigns');
    }
  };

const fetchClients = async () => {
  try {
    const response = await clientAPI.getAllClients();
    const data = response.data;
    setClients(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error('Error fetching clients:', error);
    setClients([]);
  }
};

  const handleExportClick = () => {
    setShowOverviewModal(true);
  };

  const exportToZip = async () => {
    try {
      const zip = new JSZip();
      
      // Fetch all campaigns for export
      const allCampaigns = await getAllCampaigns();
      
      // Create campaigns.csv
      const campaignHeaders = ['Campaign ID', 'Campaign Name', 'Client', 'Start Date', 'End Date', 'Audience Size', 'Marketing Objectives', 'Communication Objectives', 'Other', 'Media Types', 'Total Budget'];
      const campaignRows = allCampaigns.map(campaign => {
        const client = clients.find(c => c.id === campaign.clientId);
        const mediaTypes = campaign.schedules?.map(s => s.medium).filter(m => m).join('; ') || 'N/A';
        const totalBudget = campaign.schedules?.reduce((sum, s) => sum + (parseFloat(s.spends) || 0), 0) || 0;
        
        return [
          campaign.campaignId || '',
          campaign.campaignName || '',
          client?.companyName || 'N/A',
          campaign.startDate || '',
          campaign.endDate || '',
          campaign.audienceSize || '',
          (campaign.marketingObjectives || '').replace(/,/g, ';').replace(/\n/g, ' '),
          (campaign.communicationObjectives || '').replace(/,/g, ';').replace(/\n/g, ' '),
          (campaign.other || '').replace(/,/g, ';').replace(/\n/g, ' '),
          mediaTypes,
          totalBudget.toFixed(2)
        ];
      });
      
      const campaignCSV = [
        campaignHeaders.join(','),
        ...campaignRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('campaigns.csv', campaignCSV);
      
      // Create campaign_schedules.csv (detailed media breakdown)
      const scheduleHeaders = ['Campaign ID', 'Campaign Name', 'Medium', 'Commercial Duration', 'Columns', 'Centimeters', 'Page Type', 'Spends'];
      const scheduleRows = [];
      
      allCampaigns.forEach(campaign => {
        if (campaign.schedules && campaign.schedules.length > 0) {
          campaign.schedules.forEach(schedule => {
            scheduleRows.push([
              campaign.campaignId || '',
              campaign.campaignName || '',
              schedule.medium || '',
              schedule.commercialDuration || '',
              schedule.columns || '',
              schedule.centimeters || '',
              schedule.pageType || '',
              schedule.spends || ''
            ]);
          });
        }
      });
      
      if (scheduleRows.length > 0) {
        const scheduleCSV = [
          scheduleHeaders.join(','),
          ...scheduleRows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
        
        zip.file('campaign_schedules.csv', scheduleCSV);
      }
      
      // Create summary.txt
      const totalBudget = allCampaigns.reduce((sum, c) => {
        return sum + (c.schedules?.reduce((s, sch) => s + (parseFloat(sch.spends) || 0), 0) || 0);
      }, 0);
      
      const summary = `Campaign Management Export Summary
Generated: ${new Date().toLocaleString()}

Total Campaigns: ${allCampaigns.length}
Total Budget: $${totalBudget.toFixed(2)}
Average Budget per Campaign: $${(totalBudget / allCampaigns.length || 0).toFixed(2)}

This export contains:
- campaigns.csv: Campaign overview with basic information
- campaign_schedules.csv: Detailed media schedule breakdown
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `campaigns_export_${new Date().getTime()}.zip`);
      
      setShowOverviewModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleTargetAudienceChange = (index, value) => {
    const newTargetAudiences = [...formData.targetAudiences];
    newTargetAudiences[index] = value;
    setFormData({ ...formData, targetAudiences: newTargetAudiences });
  };

  const addTargetAudience = () => {
    setFormData({
      ...formData,
      targetAudiences: [...formData.targetAudiences, '']
    });
  };

  const removeTargetAudience = (index) => {
    const newTargetAudiences = formData.targetAudiences.filter((_, i) => i !== index);
    setFormData({ ...formData, targetAudiences: newTargetAudiences });
  };

  const handleMediaToggle = (mediaType) => {
    setFormData({
      ...formData,
      selectedMedia: {
        ...formData.selectedMedia,
        [mediaType]: !formData.selectedMedia[mediaType]
      }
    });
  };

  const handleMediaDataChange = (mediaType, index, field, value) => {
    const newMediaData = { ...formData.mediaData };
    newMediaData[mediaType][index][field] = value;
    setFormData({ ...formData, mediaData: newMediaData });
  };

  const addMediaEntry = (mediaType) => {
    const newMediaData = { ...formData.mediaData };
    if (mediaType === 'PRESS') {
      newMediaData[mediaType].push({ columns: '', centimeters: '', spends: '' });
    } else if (mediaType === 'MAGAZINE') {
      newMediaData[mediaType].push({ pageType: 'FULL', spends: '' });
    } else {
      newMediaData[mediaType].push({ commercialDuration: '', spends: '' });
    }
    setFormData({ ...formData, mediaData: newMediaData });
  };

  const removeMediaEntry = (mediaType, index) => {
    const newMediaData = { ...formData.mediaData };
    newMediaData[mediaType] = newMediaData[mediaType].filter((_, i) => i !== index);
    setFormData({ ...formData, mediaData: newMediaData });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Prepare campaign media array
    const campaignMedia = [];
    Object.keys(formData.selectedMedia).forEach(mediaType => {
      if (formData.selectedMedia[mediaType]) {
        formData.mediaData[mediaType].forEach(entry => {
          const medium = { mediumType: mediaType };
          
          if (mediaType === 'PRESS') {
            medium.columns = parseInt(entry.columns) || null;
            medium.centimeters = parseInt(entry.centimeters) || null;
            medium.spends = entry.spends ? Number(entry.spends) : null;
          } else if (mediaType === 'MAGAZINE') {
            medium.pageType = entry.pageType;
            medium.spends = entry.spends ? Number(entry.spends) : null;
          } else {
            medium.commercialDuration = entry.commercialDuration;
            medium.spends = entry.spends ? Number(entry.spends) : null;
          }
          
          campaignMedia.push(medium);
        });
      }
    });

    // Prepare target audiences array
    const targetAudiences = formData.targetAudiences
      .filter(ta => ta.trim() !== '')
      .map(ta => ({ audienceName: ta }));

    const campaignData = {
      campaignId: formData.campaignId,
      campaignName: formData.campaignName,
      startDate: formData.startDate,
      endDate: formData.endDate,
      audienceSize: parseInt(formData.audienceSize),
      clientId: parseInt(formData.clientId),
      marketingObjectives: formData.marketingObjectives,
      communicationObjectives: formData.communicationObjectives,
      other: formData.other,
      targetAudiences,
      campaignMedia
    };

    try {
      if (editMode) {
        await updateCampaign(currentCampaign.id, campaignData);
        setSuccess('Campaign updated successfully');
      } else {
        await createCampaign(campaignData);
        setSuccess('Campaign created successfully');
      }
      fetchCampaigns();
      resetForm();
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data || 'Failed to save campaign');
    }
  };

  const handleEdit = (campaign) => {
    setEditMode(true);
    setCurrentCampaign(campaign);
    
    // Prepare selected media
    const selectedMedia = {
      TV: false,
      RADIO: false,
      PRESS: false,
      MAGAZINE: false,
      CINEMA: false,
      DIGITAL: false,
      LCD_SCREEN: false
    };

    // Prepare media data
    const mediaData = {
      TV: [],
      RADIO: [],
      PRESS: [],
      MAGAZINE: [],
      CINEMA: [],
      DIGITAL: [],
      LCD_SCREEN: []
    };

    campaign.campaignMedia.forEach(medium => {
      selectedMedia[medium.mediumType] = true;
      
      if (medium.mediumType === 'PRESS') {
        mediaData[medium.mediumType].push({
          columns: medium.columns || '',
          centimeters: medium.centimeters || '',
          spends: medium.spends || ''
        });
      } else if (medium.mediumType === 'MAGAZINE') {
        mediaData[medium.mediumType].push({
          pageType: medium.pageType || 'FULL',
          spends: medium.spends || ''
        });
      } else {
        mediaData[medium.mediumType].push({
          commercialDuration: medium.commercialDuration || '',
          spends: medium.spends || ''
        });
      }
    });

    // Ensure at least one entry for each media type
    Object.keys(mediaData).forEach(key => {
      if (mediaData[key].length === 0) {
        if (key === 'PRESS') {
          mediaData[key] = [{ columns: '', centimeters: '', spends: '' }];
        } else if (key === 'MAGAZINE') {
          mediaData[key] = [{ pageType: 'FULL', spends: '' }];
        } else {
          mediaData[key] = [{ commercialDuration: '', spends: '' }];
        }
      }
    });

    setFormData({
      campaignId: campaign.campaignId,
      campaignName: campaign.campaignName,
      startDate: campaign.startDate || '',
      endDate: campaign.endDate || '',
      audienceSize: campaign.audienceSize,
      clientId: campaign.clientId,
      marketingObjectives: campaign.marketingObjectives || '',
      communicationObjectives: campaign.communicationObjectives || '',
      other: campaign.other || '',
      targetAudiences: campaign.targetAudiences.map(ta => ta.audienceName),
      selectedMedia,
      mediaData
    });
    
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      try {
        await deleteCampaign(id);
        setSuccess('Campaign deleted successfully');
        fetchCampaigns();
      } catch (err) {
        setError('Failed to delete campaign');
      }
    }
  };

  const toggleCampaignExpand = (campaignId) => {
    setExpandedCampaigns(prev => ({
      ...prev,
      [campaignId]: !prev[campaignId]
    }));
  };

  const resetForm = () => {
    setFormData({
      campaignId: '',
      campaignName: '',
      startDate: '',
      endDate: '',
      audienceSize: '',
      clientId: '',
      marketingObjectives: '',
      communicationObjectives: '',
      other: '',
      targetAudiences: [''],
      selectedMedia: {
        TV: false,
        RADIO: false,
        PRESS: false,
        MAGAZINE: false,
        CINEMA: false,
        DIGITAL: false,
        LCD_SCREEN: false,
        OTHER: false
      },
      mediaData: {
        TV: [{ commercialDuration: '', spends: '' }],
        RADIO: [{ commercialDuration: '', spends: '' }],
        PRESS: [{ columns: '', centimeters: '', spends: '' }],
        MAGAZINE: [{ pageType: 'FULL', spends: '' }],
        CINEMA: [{ commercialDuration: '', spends: '' }],
        DIGITAL: [{ commercialDuration: '', spends: '' }],
        LCD_SCREEN: [{ commercialDuration: '', spends: '' }],
        OTHER: [{ spends: '' }]
      }
    });
    setEditMode(false);
    setCurrentCampaign(null);
    setError('');
  };

  const renderMediaFields = (mediaType) => {
    if (!formData.selectedMedia[mediaType]) return null;

    return (
      <div className="media-section">
        <h4>{mediaType.replace('_', ' ')}</h4>
        {formData.mediaData[mediaType].map((entry, index) => (
          <div key={index} className="media-entry">
            {mediaType === 'PRESS' ? (
              <>
                <input
                  type="number"
                  placeholder="Columns"
                  value={entry.columns}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'columns', e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Centimeters (cm)"
                  value={entry.centimeters}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'centimeters', e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Spends (Units)"
                  value={entry.spends}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'spends', e.target.value)}
                  required
                />
              </>
            ) : mediaType === 'MAGAZINE' ? (
              <>
                <select
                  value={entry.pageType}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'pageType', e.target.value)}
                  required
                >
                  <option value="FULL">Full Page</option>
                  <option value="HALF">Half Page</option>
                  <option value="QUARTER">Quarter Page</option>
                </select>
                <input
                  type="number"
                  step="any"
                  placeholder="Spends (Units)"
                  value={entry.spends}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'spends', e.target.value)}
                  required
                />
              </>
            ) : mediaType === 'OTHER' ? (
              <>
                <input
                  type="number"
                  step="any"
                  placeholder="Spends (Units)"
                  value={entry.spends}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'spends', e.target.value)}
                  required
                />
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Commercial Duration"
                  value={entry.commercialDuration}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'commercialDuration', e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Spends (Units)"
                  value={entry.spends}
                  onChange={(e) => handleMediaDataChange(mediaType, index, 'spends', e.target.value)}
                  required
                />
              </>
            )}
            {formData.mediaData[mediaType].length > 1 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeMediaEntry(mediaType, index)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() => addMediaEntry(mediaType)}
        >
          + Add More
        </button>
      </div>
    );
  };

  return (
    <div className="campaign-management">
      <div className="campaign-header">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h1>Campaign Management</h1>
        <div className="header-actions">
          <button className="export-button" onClick={handleExportClick}>
            <FaFileExport /> Export Data
          </button>
          <button className="add-campaign-button" onClick={() => setShowModal(true)}>
            + Create Campaign
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="campaign-container">
        <div className="search-bar-container">
          <input
            type="text"
            className="search-bar"
            placeholder="🔍 Search by campaign name, client, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="campaigns-list">
          {campaigns.filter(campaign => {
            const searchLower = searchTerm.toLowerCase();
            return (
              campaign.campaignName?.toLowerCase().includes(searchLower) ||
              campaign.campaignId?.toLowerCase().includes(searchLower) ||
              campaign.clientName?.toLowerCase().includes(searchLower) ||
              campaign.client?.companyName?.toLowerCase().includes(searchLower)
            );
          }).length === 0 ? (
            <div className="no-campaigns">
              <p>{searchTerm ? 'No campaigns found matching your search.' : 'No campaigns found. Add your first campaign to get started.'}</p>
            </div>
          ) : (
            campaigns.filter(campaign => {
              const searchLower = searchTerm.toLowerCase();
              return (
                campaign.campaignName?.toLowerCase().includes(searchLower) ||
                campaign.campaignId?.toLowerCase().includes(searchLower) ||
                campaign.clientName?.toLowerCase().includes(searchLower) ||
                campaign.client?.companyName?.toLowerCase().includes(searchLower)
              );
            }).map((campaign) => (
              <div key={campaign.id} className="campaign-card">
                <div className="campaign-card-header">
                  <div className="campaign-info">
                    <h3>{campaign.campaignName}</h3>
                    <div className="campaign-summary">
                      <span className="summary-item">
                        <strong>Client:</strong> {campaign.clientName || campaign.client?.companyName || 'N/A'}
                      </span>
                      <span className="summary-item">
                        <strong>Start Date:</strong> {campaign.startDate || 'N/A'}
                      </span>
                      <span className="summary-item">
                        <strong>End Date:</strong> {campaign.endDate || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="campaign-actions">
                    <button 
                      className="btn-expand" 
                      onClick={() => toggleCampaignExpand(campaign.id)}
                      title={expandedCampaigns[campaign.id] ? "Collapse" : "Expand"}
                    >
                      {expandedCampaigns[campaign.id] ? '▲' : '▼'}
                    </button>
                  </div>
                </div>
                
                {expandedCampaigns[campaign.id] && (
                  <div className="campaign-card-body">
                    <div className="campaign-detail">
                      <span className="detail-label">Client:</span>
                      <span className="detail-value">{campaign.clientName || campaign.client?.companyName || 'N/A'}</span>
                    </div>
                    <div className="campaign-detail">
                      <span className="detail-label">Start Date:</span>
                      <span className="detail-value">{campaign.startDate || 'N/A'}</span>
                    </div>
                    <div className="campaign-detail">
                      <span className="detail-label">End Date:</span>
                      <span className="detail-value">{campaign.endDate || 'N/A'}</span>
                    </div>
                    <div className="campaign-detail">
                      <span className="detail-label">Audience Size:</span>
                      <span className="detail-value">{campaign.audienceSize?.toLocaleString()}</span>
                    </div>
                    
                    {campaign.targetAudiences && campaign.targetAudiences.length > 0 && (
                      <div className="campaign-detail full-width">
                        <span className="detail-label">Target Audiences:</span>
                        <span className="detail-value">
                          {campaign.targetAudiences.map(ta => ta.audienceName).join(', ')}
                        </span>
                      </div>
                    )}

                    {campaign.marketingObjectives && (
                      <div className="campaign-detail full-width">
                        <span className="detail-label">Marketing Objectives:</span>
                        <span className="detail-value">{campaign.marketingObjectives}</span>
                      </div>
                    )}

                    {campaign.communicationObjectives && (
                      <div className="campaign-detail full-width">
                        <span className="detail-label">Communication Objectives:</span>
                        <span className="detail-value">{campaign.communicationObjectives}</span>
                      </div>
                    )}

                    {campaign.other && (
                      <div className="campaign-detail full-width">
                        <span className="detail-label">Other:</span>
                        <span className="detail-value">{campaign.other}</span>
                      </div>
                    )}

                    {campaign.campaignMedia && campaign.campaignMedia.length > 0 && (
                      <div className="campaign-detail full-width">
                        <span className="detail-label">Media Channels:</span>
                        <div className="media-details">
                          {campaign.campaignMedia.map((media, index) => (
                            <div key={index} className="media-item">
                              <strong>{media.mediumType}:</strong>
                              {media.commercialDuration && <span> Duration: {media.commercialDuration}s</span>}
                              {media.columns && <span> Columns: {media.columns}</span>}
                              {media.centimeters && <span> Size: {media.centimeters}cm</span>}
                              {media.pageType && <span> Page: {media.pageType}</span>}
                              {media.spends && <span> | Spends: ${media.spends.toLocaleString()}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons inside expanded card */}
                    <div className="campaign-detail full-width" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button className="btn-edit" onClick={() => handleEdit(campaign)}>
                          Edit
                        </button>
                        <button className="btn-delete" onClick={() => handleDelete(campaign.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content campaign-modal">
            <div className="modal-header">
              <h3>{editMode ? 'Edit Campaign' : 'Create Campaign'}</h3>
              <button className="close-btn" onClick={() => { setShowModal(false); resetForm(); }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h4>Basic Information</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Campaign ID *</label>
                    <input
                      type="text"
                      name="campaignId"
                      value={formData.campaignId}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Campaign Name *</label>
                    <input
                      type="text"
                      name="campaignName"
                      value={formData.campaignName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Client *</label>
                    <select
                      name="clientId"
                      value={formData.clientId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Client</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.companyName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Start Date *</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date *</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Audience Size *</label>
                  <input
                    type="number"
                    step="any"
                    name="audienceSize"
                    value={formData.audienceSize}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>Target Audiences</h4>
                {formData.targetAudiences.map((audience, index) => (
                  <div key={index} className="target-audience-entry">
                    <input
                      type="text"
                      placeholder="Target Audience"
                      value={audience}
                      onChange={(e) => handleTargetAudienceChange(index, e.target.value)}
                      required
                    />
                    {formData.targetAudiences.length > 1 && (
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removeTargetAudience(index)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-btn" onClick={addTargetAudience}>
                  + Add Target Audience
                </button>
              </div>

              <div className="form-section">
                <h4>Media Channels</h4>
                <div className="media-toggles">
                  {Object.keys(formData.selectedMedia).map((mediaType) => (
                    <label key={mediaType} className="media-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.selectedMedia[mediaType]}
                        onChange={() => handleMediaToggle(mediaType)}
                      />
                      {mediaType.replace('_', ' ')}
                    </label>
                  ))}
                </div>

                {Object.keys(formData.selectedMedia).map((mediaType) =>
                  renderMediaFields(mediaType)
                )}
              </div>

              <div className="form-section">
                <h4>Other Medium</h4>
                <div className="form-group">
                  <textarea
                    name="other"
                    placeholder="Describe other mediums..."
                    value={formData.other}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>Objectives</h4>
                <div className="form-group">
                  <label>Marketing Objectives</label>
                  <textarea
                    name="marketingObjectives"
                    value={formData.marketingObjectives}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Communication Objectives</label>
                  <textarea
                    name="communicationObjectives"
                    value={formData.communicationObjectives}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editMode ? 'Update Campaign' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Export Overview Modal */}
      {showOverviewModal && (
        <div className="modal-overlay" onClick={() => setShowOverviewModal(false)}>
          <div className="overview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 Campaign Data Export Overview</h2>
              <button className="close-button" onClick={() => setShowOverviewModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="overview-content">
              <div className="overview-stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">📢</div>
                  <div className="stat-info">
                    <h3>{campaigns.length}</h3>
                    <p>Total Campaigns</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-info">
                    <h3>${campaigns.reduce((sum, c) => sum + (c.schedules?.reduce((s, sch) => s + (parseFloat(sch.spends) || 0), 0) || 0), 0).toLocaleString()}</h3>
                    <p>Total Budget</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-info">
                    <h3>{campaigns.reduce((sum, c) => sum + (c.schedules?.length || 0), 0)}</h3>
                    <p>Media Schedules</p>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h3>📦 Files to be exported:</h3>
                <ul className="file-list">
                  <li>
                    <FaFileExport className="file-icon" />
                    <span>campaigns.csv</span>
                    <span className="file-count">({campaigns.length} records)</span>
                  </li>
                  <li>
                    <FaFileExport className="file-icon" />
                    <span>campaign_schedules.csv</span>
                    <span className="file-count">
                      ({campaigns.reduce((sum, c) => sum + (c.schedules?.length || 0), 0)} records)
                    </span>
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

export default CampaignManagement;