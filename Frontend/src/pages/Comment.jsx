import React, { useState, useEffect } from 'react';
import { getAllComments, createComment, updateComment, deleteComment } from '../services/api';
import { FaFileExport, FaTimes, FaDownload } from 'react-icons/fa';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './Comment.css';

const Comment = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    campaignId: '',
    date: '',
    time: '',
    type: 'agency',
    comment: ''
  });

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const response = await getAllComments();
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
      alert('Failed to fetch comments');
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
      
      // Create comments.csv
      const headers = ['Campaign ID', 'Date', 'Time', 'Type', 'Comment'];
      const rows = comments.map(comment => [
        comment.campaignId || '',
        comment.date || '',
        comment.time || '',
        comment.type || '',
        (comment.commentText || '').replace(/,/g, ';').replace(/\n/g, ' ')
      ]);
      
      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      zip.file('comments.csv', csv);
      
      // Create summary.txt
      const agencyCount = comments.filter(c => c.type === 'agency').length;
      const thirdPartyCount = comments.filter(c => c.type === '3party').length;
      
      const summary = `Comments Export Summary
Generated: ${new Date().toLocaleString()}

Total Comments: ${comments.length}
Agency Comments: ${agencyCount}
3rd Party Comments: ${thirdPartyCount}

This export contains all comments with Campaign ID, Date, Time, Type, and Comment text.
`;
      
      zip.file('summary.txt', summary);
      
      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `comments_export_${new Date().getTime()}.zip`);
      
      setShowOverviewModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    }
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
      alert('Please enter a Campaign ID');
      return;
    }

    if (!formData.date) {
      alert('Please select a date');
      return;
    }

    try {
      if (editingRecord) {
        await updateComment(editingRecord.id, formData);
        alert('Comment updated successfully!');
      } else {
        await createComment(formData);
        alert('Comment created successfully!');
      }
      
      resetForm();
      setShowModal(false);
      fetchComments();
    } catch (error) {
      console.error('Error saving comment:', error);
      alert('Failed to save comment');
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData({
      campaignId: record.campaignId,
      date: record.date,
      time: record.time || '',
      type: record.type,
      comment: record.comment || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await deleteComment(id);
        alert('Comment deleted successfully!');
        fetchComments();
      } catch (error) {
        console.error('Error deleting comment:', error);
        alert('Failed to delete comment');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      campaignId: '',
      date: '',
      time: '',
      type: 'agency',
      comment: ''
    });
    setEditingRecord(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const filteredData = comments.filter(comment =>
    comment.campaignId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    comment.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    comment.comment?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="comment-page">
      <div className="comment-header">
        <h1>Comments Management</h1>
        <div className="header-actions">
          <button className="export-button" onClick={handleExportClick}>
            <FaFileExport /> Export Data
          </button>
          <button className="btn-add" onClick={() => setShowModal(true)}>
            + Add Comment
          </button>
        </div>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search comments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="table-container">
          <table className="comment-table">
            <thead>
              <tr>
                <th>Campaign ID</th>
                <th>Date</th>
                <th>Time</th>
                <th>Type</th>
                <th>Comment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    No comments found
                  </td>
                </tr>
              ) : (
                filteredData.map(comment => (
                  <tr key={comment.id}>
                    <td>{comment.campaignId}</td>
                    <td>{comment.date}</td>
                    <td>{comment.time}</td>
                    <td>
                      <span className={`type-badge ${comment.type?.toLowerCase()}`}>
                        {comment.type}
                      </span>
                    </td>
                    <td className="comment-cell">{comment.comment}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit" onClick={() => handleEdit(comment)}>
                          Edit
                        </button>
                        <button className="btn-delete" onClick={() => handleDelete(comment.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingRecord ? 'Edit Comment' : 'Add New Comment'}</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="comment-form">
              <div className="form-group">
                <label>Campaign ID *</label>
                <input
                  type="text"
                  name="campaignId"
                  value={formData.campaignId}
                  onChange={handleInputChange}
                  placeholder="Enter Campaign ID"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Time</label>
                  <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Type *</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="agency">agency</option>
                  <option value="3party">3party</option>
                </select>
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleInputChange}
                  placeholder="Enter comment"
                  rows="4"
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingRecord ? 'Update' : 'Save'}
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
              <h3>Export Comments Data</h3>
              <button className="close-button" onClick={() => setShowOverviewModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="overview-content">
              <div className="overview-stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">💬</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Comments</div>
                    <div className="stat-value">{comments.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🏢</div>
                  <div className="stat-details">
                    <div className="stat-label">Agency Comments</div>
                    <div className="stat-value">{comments.filter(c => c.type === 'agency').length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-details">
                    <div className="stat-label">3rd Party Comments</div>
                    <div className="stat-value">{comments.filter(c => c.type === '3party').length}</div>
                  </div>
                </div>
              </div>

              <div className="export-files-preview">
                <h4>Files to be exported:</h4>
                <ul className="file-list">
                  <li>
                    <span className="file-name">📄 comments.csv</span>
                    <span className="file-count">{comments.length} records</span>
                  </li>
                  <li>
                    <span className="file-name">📄 summary.txt</span>
                    <span className="file-count">Export summary</span>
                  </li>
                </ul>

                <div className="export-info">
                  <p>Export will be saved as: <strong>comments_export_{new Date().getTime()}.zip</strong></p>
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

export default Comment;
