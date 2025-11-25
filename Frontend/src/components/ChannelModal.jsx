import React, { useState, useEffect } from 'react';
import '../components/ChannelModal.css';

const MEDIUM_TYPES = [
  'TV',
  'Radio',
  'Press',
  'Magazine',
  'Cinema',
  'Digital',
  'LCD Screens',
  'Other'
];

const ChannelModal = ({ channel, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    channelId: '',
    channelName: '',
    mediumTypes: [],
    otherDescription: ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (channel) {
      setFormData({
        channelId: channel.channelId || '',
        channelName: channel.channelName || '',
        mediumTypes: channel.mediumTypes || [],
        otherDescription: channel.otherDescription || ''
      });
    }
  }, [channel]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleMediumSelect = (mediumType) => {
    // Only allow selecting ONE medium type
    setFormData(prev => ({
      ...prev,
      mediumTypes: [mediumType],
      // Clear otherDescription if not selecting "Other"
      otherDescription: mediumType === 'Other' ? prev.otherDescription : ''
    }));
    
    // Clear errors
    if (errors.mediumTypes) {
      setErrors(prev => ({ ...prev, mediumTypes: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.channelId.trim()) {
      newErrors.channelId = 'Channel ID is required';
    }

    if (!formData.channelName.trim()) {
      newErrors.channelName = 'Channel Name is required';
    }

    if (formData.mediumTypes.length === 0) {
      newErrors.mediumTypes = 'Please select a medium type';
    }

    if (formData.mediumTypes.includes('Other') && !formData.otherDescription.trim()) {
      newErrors.otherDescription = 'Description is required when "Other" is selected';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      await onSave(formData);
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Failed to save channel' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{channel ? 'Edit Channel' : 'Add New Channel'}</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Channel ID *</label>
            <input
              type="text"
              name="channelId"
              value={formData.channelId}
              onChange={handleInputChange}
              className={errors.channelId ? 'error' : ''}
              placeholder="Enter Channel ID"
            />
            {errors.channelId && <span className="error-text">{errors.channelId}</span>}
          </div>

          <div className="form-group">
            <label>Channel Name *</label>
            <input
              type="text"
              name="channelName"
              value={formData.channelName}
              onChange={handleInputChange}
              className={errors.channelName ? 'error' : ''}
              placeholder="Enter Channel Name"
            />
            {errors.channelName && <span className="error-text">{errors.channelName}</span>}
          </div>

          <div className="form-group">
            <label>Medium Type * (Select one)</label>
            {errors.mediumTypes && <span className="error-text">{errors.mediumTypes}</span>}
            
            <div className="medium-types-grid">
              {MEDIUM_TYPES.map(type => (
                <button
                  key={type}
                  type="button"
                  className={`medium-type-btn ${formData.mediumTypes.includes(type) ? 'selected' : ''}`}
                  onClick={() => handleMediumSelect(type)}
                >
                  <i className={`fas ${formData.mediumTypes.includes(type) ? 'fa-check-circle' : 'fa-circle'}`}></i>
                  {type}
                </button>
              ))}
            </div>
          </div>

          {formData.mediumTypes.includes('Other') && (
            <div className="form-group">
              <label>Other Description *</label>
              <textarea
                name="otherDescription"
                value={formData.otherDescription}
                onChange={handleInputChange}
                className={errors.otherDescription ? 'error' : ''}
                placeholder="Describe the other medium type"
                rows="4"
              />
              {errors.otherDescription && <span className="error-text">{errors.otherDescription}</span>}
            </div>
          )}

          {errors.submit && (
            <div className="error-message">{errors.submit}</div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : 'Save Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChannelModal;