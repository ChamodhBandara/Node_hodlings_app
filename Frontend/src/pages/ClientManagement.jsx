// src/pages/ClientManagement.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientAPI, getCampaignsByClientId } from '../services/api';
import { 
  FaArrowLeft, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaBuilding, 
  FaMapMarkerAlt, 
  FaPhone,
  FaChevronDown,
  FaChevronUp,
  FaTimes,
  FaDownload,
  FaFileExport
} from 'react-icons/fa';
import './ClientManagement.css';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [expandedClient, setExpandedClient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCampaignsModal, setShowCampaignsModal] = useState(false);
  const [clientCampaigns, setClientCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const navigate = useNavigate();

  const [clientForm, setClientForm] = useState({
    clientCode: '',
    companyName: '',
    status: 'Active',
    clientResponsible: '',
    comments: ''
  });

  const [addressForm, setAddressForm] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });

  const [contactForm, setContactForm] = useState({
    name: '',
    position: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const response = await clientAPI.getAllClients();
      let clientData = response.data;
      
      // Handle if backend returns JSON string
      if (typeof clientData === 'string') {
        clientData = JSON.parse(clientData);
      }
      
      setClients(Array.isArray(clientData) ? clientData : []);
    } catch (error) {
      console.error('Error fetching clients:', error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const exportToZip = async () => {
    try {
      const zip = new JSZip();
      
      // Create CSV content for clients
      const clientHeaders = ['Client Code', 'Company Name', 'Status', 'Responsible Person', 'Comments'];
      const clientRows = clients.map(client => [
        client.clientCode || '',
        client.companyName || '',
        client.status || '',
        client.clientResponsible || '',
        client.comments || ''
      ]);
      const clientCSV = [clientHeaders, ...clientRows].map(row => row.join(',')).join('\n');
      zip.file('clients.csv', clientCSV);

      // Create CSV for addresses
      const addressData = [];
      clients.forEach(client => {
        if (client.addresses && client.addresses.length > 0) {
          client.addresses.forEach(addr => {
            addressData.push([
              client.companyName || '',
              addr.addressLine1 || '',
              addr.addressLine2 || '',
              addr.city || '',
              addr.state || '',
              addr.zipCode || '',
              addr.country || ''
            ]);
          });
        }
      });
      if (addressData.length > 0) {
        const addressHeaders = ['Company Name', 'Address Line 1', 'Address Line 2', 'City', 'State', 'Zip Code', 'Country'];
        const addressCSV = [addressHeaders, ...addressData].map(row => row.join(',')).join('\n');
        zip.file('client_addresses.csv', addressCSV);
      }

      // Create CSV for contacts
      const contactData = [];
      clients.forEach(client => {
        if (client.contacts && client.contacts.length > 0) {
          client.contacts.forEach(contact => {
            contactData.push([
              client.companyName || '',
              contact.name || '',
              contact.position || '',
              contact.email || '',
              contact.phone || ''
            ]);
          });
        }
      });
      if (contactData.length > 0) {
        const contactHeaders = ['Company Name', 'Contact Name', 'Position', 'Email', 'Phone'];
        const contactCSV = [contactHeaders, ...contactData].map(row => row.join(',')).join('\n');
        zip.file('client_contacts.csv', contactCSV);
      }

      // Create summary file
      const summary = `Client Management Summary Report
Generated: ${new Date().toLocaleString()}

Total Clients: ${clients.length}
Active Clients: ${clients.filter(c => c.status === 'Active').length}
Inactive Clients: ${clients.filter(c => c.status === 'Inactive').length}
Total Addresses: ${clients.reduce((sum, client) => sum + (client.addresses?.length || 0), 0)}
Total Contacts: ${clients.reduce((sum, client) => sum + (client.contacts?.length || 0), 0)}
`;
      zip.file('summary.txt', summary);

      // Generate and download ZIP
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `clients_export_${new Date().getTime()}.zip`);
      
      alert('Data exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data');
    }
  };

  const openModal = (type, client = null) => {
    setModalType(type);
    setSelectedClient(client);
  
    if (type === 'editClient' && client) {
      setClientForm({
        clientCode: client.clientCode || '',
        companyName: client.companyName || '',
        status: client.status || 'Active',
        clientResponsible: client.clientResponsible || '',
        comments: client.comments || ''
      });
    } else if (type === 'addClient') {
      setClientForm({
        clientCode: '',
        companyName: '',
        status: 'Active',
        clientResponsible: '',
        comments: ''
      });
    } else if (type === 'addAddress') {
      setAddressForm({
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      });
    } else if (type === 'addContact') {
      setContactForm({
        name: '',
        position: '',
        email: '',
        phone: ''
      });
    }
  
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setSelectedClient(null);
  };

  const handleCreateClient = async () => {
    try {
      await clientAPI.createClient(clientForm);
      fetchClients();
      closeModal();
      alert('Client created successfully!');
    } catch (error) {
      alert('Failed to create client');
    }
  };

  const handleUpdateClient = async () => {
    try {
      await clientAPI.updateClient(selectedClient.id, clientForm);
      fetchClients();
      closeModal();
      alert('Client updated successfully!');
    } catch (error) {
      alert('Failed to update client');
    }
  };

  const handleDeleteClient = async (id) => {
    if (window.confirm('Are you sure you want to delete this client? This will also delete all associated addresses and contacts.')) {
      try {
        await clientAPI.deleteClient(id);
        fetchClients();
        alert('Client deleted successfully!');
      } catch (error) {
        alert('Failed to delete client');
      }
    }
  };

  const handleViewCampaigns = async (client) => {
    setSelectedClient(client);
    setShowCampaignsModal(true);
    setCampaignsLoading(true);
    try {
      const campaigns = await getCampaignsByClientId(client.id);
      console.log('Campaigns loaded:', campaigns);
      setClientCampaigns(Array.isArray(campaigns) ? campaigns : []);
    } catch (error) {
      console.error('Failed to load campaigns:', error);
      setClientCampaigns([]);
    } finally {
      setCampaignsLoading(false);
    }
  };

  const handleAddAddress = async () => {
    try {
      await clientAPI.addAddress(selectedClient.id, addressForm);
      fetchClients();
      closeModal();
      alert('Address added successfully!');
    } catch (error) {
      alert('Failed to add address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await clientAPI.deleteAddress(addressId);
        fetchClients();
        alert('Address deleted successfully!');
      } catch (error) {
        alert('Failed to delete address');
      }
    }
  };

  const handleAddContact = async () => {
    try {
      await clientAPI.addContact(selectedClient.id, contactForm);
      fetchClients();
      closeModal();
      alert('Contact added successfully!');
    } catch (error) {
      alert('Failed to add contact');
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await clientAPI.deleteContact(contactId);
        fetchClients();
        alert('Contact deleted successfully!');
      } catch (error) {
        alert('Failed to delete contact');
      }
    }
  };

  const toggleExpand = (clientId) => {
    setExpandedClient(expandedClient === clientId ? null : clientId);
  };

  // Pagination
  const filteredClients = Array.isArray(clients) ? clients.filter(client => {
    const searchLower = searchTerm.toLowerCase();
    return (
      client.companyName?.toLowerCase().includes(searchLower) ||
      client.clientCode?.toLowerCase().includes(searchLower) ||
      client.clientResponsible?.toLowerCase().includes(searchLower) ||
      client.status?.toLowerCase().includes(searchLower)
    );
  }) : [];
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClients = filteredClients.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);

  return (
    <div className="client-management-page">
      <div className="client-header">
        <button className="back-button" onClick={() => navigate('/admin-dashboard')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h1>Client Management</h1>
        <div className="header-actions">
          <button className="export-button" onClick={exportToZip}>
            <FaFileExport /> Export Data
          </button>
          <button className="add-client-button" onClick={() => openModal('addClient')}>
            <FaPlus /> Add New Client
          </button>
        </div>
      </div>

      {/* Overview Statistics Section */}
      <div className="overview-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }}>
            <FaBuilding />
          </div>
          <div className="stat-details">
            <h3>{clients.length}</h3>
            <p>Total Clients</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <FaBuilding />
          </div>
          <div className="stat-details">
            <h3>{clients.filter(c => c.status === 'Active').length}</h3>
            <p>Active Clients</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}>
            <FaBuilding />
          </div>
          <div className="stat-details">
            <h3>{clients.filter(c => c.status === 'Inactive').length}</h3>
            <p>Inactive Clients</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
            <FaMapMarkerAlt />
          </div>
          <div className="stat-details">
            <h3>{clients.reduce((sum, client) => sum + (client.addresses?.length || 0), 0)}</h3>
            <p>Total Addresses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
            <FaPhone />
          </div>
          <div className="stat-details">
            <h3>{clients.reduce((sum, client) => sum + (client.contacts?.length || 0), 0)}</h3>
            <p>Total Contacts</p>
          </div>
        </div>
      </div>

      <div className="client-container">
        <div className="search-bar-container">
          <input
            type="text"
            className="search-bar"
            placeholder="🔍 Search by company name, client code, responsible person, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : !Array.isArray(clients) || clients.length === 0 ? (
          <div className="no-data">
            <FaBuilding style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.3 }} />
            <p>No clients found. Add your first client to get started.</p>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="no-data">
            <FaBuilding style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.3 }} />
            <p>No clients found matching your search.</p>
          </div>
        ) : (
          <>
            <div className="clients-list">
              {currentClients.map((client) => (
                <div key={client.id} className="client-card">
                  <div className="client-card-header" onClick={() => toggleExpand(client.id)}>
                    <div className="client-info">
                      <div className="client-icon">
                        <FaBuilding />
                      </div>
                      <div>
                        <h3>{client.companyName}</h3>
                        <p className="client-code">Code: {client.clientCode}</p>
                      </div>
                    </div>
                    <div className="client-header-actions">
                      <span className={`status-badge ${client.status?.toLowerCase()}`}>
                        {client.status}
                      </span>
                      <button className="expand-button">
                        {expandedClient === client.id ? <FaChevronUp /> : <FaChevronDown />}
                      </button>
                    </div>
                  </div>

                  {expandedClient === client.id && (
                    <div className="client-card-body">
                      <div className="client-details-section">
                        <div className="detail-row">
                          <strong>Responsible:</strong>
                          <span>{client.clientResponsible || 'Not assigned'}</span>
                        </div>
                        <div className="detail-row">
                          <strong>Comments:</strong>
                          <span>{client.comments || 'No comments'}</span>
                        </div>
                      </div>

                      <div className="client-actions">
                        <button 
                          className="action-btn view-campaigns-btn"
                          onClick={() => handleViewCampaigns(client)}
                        >
                          📊 View Campaigns
                        </button>
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => openModal('editClient', client)}
                        >
                          <FaEdit /> Edit Client
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteClient(client.id)}
                        >
                          <FaTrash /> Delete Client
                        </button>
                      </div>

                      <div className="nested-sections">
                        {/* Addresses Section */}
                        <div className="nested-section">
                          <div className="nested-header">
                            <h4><FaMapMarkerAlt /> Addresses ({client.addresses?.length || 0})</h4>
                            <button 
                              className="add-nested-btn"
                              onClick={() => openModal('addAddress', client)}
                            >
                              <FaPlus /> Add Address
                            </button>
                          </div>
                          {client.addresses && client.addresses.length > 0 ? (
                            <div className="nested-list">
                              {client.addresses.map((address) => (
                                <div key={address.id} className="nested-item">
                                  <div className="nested-content">
                                    <p><strong>{address.addressLine1}</strong></p>
                                    {address.addressLine2 && <p>{address.addressLine2}</p>}
                                    <p>{address.city}, {address.state} {address.zipCode}</p>
                                    <p>{address.country}</p>
                                  </div>
                                  <button 
                                    className="delete-nested-btn"
                                    onClick={() => handleDeleteAddress(address.id)}
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="no-nested-data">No addresses added</p>
                          )}
                        </div>

                        {/* Contacts Section */}
                        <div className="nested-section">
                          <div className="nested-header">
                            <h4><FaPhone /> Contacts ({client.contacts?.length || 0})</h4>
                            <button 
                              className="add-nested-btn"
                              onClick={() => openModal('addContact', client)}
                            >
                              <FaPlus /> Add Contact
                            </button>
                          </div>
                          {client.contacts && client.contacts.length > 0 ? (
                            <div className="nested-list">
                              {client.contacts.map((contact) => (
                                <div key={contact.id} className="nested-item">
                                  <div className="nested-content">
                                    <p><strong>{contact.name}</strong></p>
                                    <p>{contact.position}</p>
                                    <p>{contact.email}</p>
                                    <p>{contact.phone}</p>
                                  </div>
                                  <button 
                                    className="delete-nested-btn"
                                    onClick={() => handleDeleteContact(contact.id)}
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="no-nested-data">No contacts added</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span>Page {currentPage} of {totalPages}</span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalType === 'addClient' && 'Add New Client'}
                {modalType === 'editClient' && 'Edit Client'}
                {modalType === 'addAddress' && 'Add Address'}
                {modalType === 'addContact' && 'Add Contact'}
              </h2>
              <button className="close-modal" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              {(modalType === 'addClient' || modalType === 'editClient') && (
                <div className="form-grid">
                  <div className="form-group">
                    <label>Client Code *</label>
                    <input
                      type="text"
                      value={clientForm.clientCode}
                      onChange={(e) => setClientForm({...clientForm, clientCode: e.target.value})}
                      placeholder="Enter client code"
                    />
                  </div>
                  <div className="form-group">
                    <label>Company Name *</label>
                    <input
                      type="text"
                      value={clientForm.companyName}
                      onChange={(e) => setClientForm({...clientForm, companyName: e.target.value})}
                      placeholder="Enter company name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={clientForm.status}
                      onChange={(e) => setClientForm({...clientForm, status: e.target.value})}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Prospect">Prospect</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Client Responsible</label>
                    <input
                      type="text"
                      value={clientForm.clientResponsible}
                      onChange={(e) => setClientForm({...clientForm, clientResponsible: e.target.value})}
                      placeholder="Enter responsible person"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Comments</label>
                    <textarea
                      value={clientForm.comments}
                      onChange={(e) => setClientForm({...clientForm, comments: e.target.value})}
                      placeholder="Enter comments"
                      rows="3"
                    />
                  </div>
                </div>
              )}

              {modalType === 'addAddress' && (
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Address Line 1 *</label>
                    <input
                      type="text"
                      value={addressForm.addressLine1}
                      onChange={(e) => setAddressForm({...addressForm, addressLine1: e.target.value})}
                      placeholder="Enter address line 1"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Address Line 2</label>
                    <input
                      type="text"
                      value={addressForm.addressLine2}
                      onChange={(e) => setAddressForm({...addressForm, addressLine2: e.target.value})}
                      placeholder="Enter address line 2"
                    />
                  </div>
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                      placeholder="Enter city"
                    />
                  </div>
                  <div className="form-group">
                    <label>State *</label>
                    <input
                      type="text"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                      placeholder="Enter state"
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code *</label>
                    <input
                      type="text"
                      value={addressForm.zipCode}
                      onChange={(e) => setAddressForm({...addressForm, zipCode: e.target.value})}
                      placeholder="Enter zip code"
                    />
                  </div>
                  <div className="form-group">
                    <label>Country *</label>
                    <input
                      type="text"
                      value={addressForm.country}
                      onChange={(e) => setAddressForm({...addressForm, country: e.target.value})}
                      placeholder="Enter country"
                    />
                  </div>
                </div>
              )}

              {modalType === 'addContact' && (
                <div className="form-grid">
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      placeholder="Enter contact name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Position *</label>
                    <input
                      type="text"
                      value={contactForm.position}
                      onChange={(e) => setContactForm({...contactForm, position: e.target.value})}
                      placeholder="Enter position"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                      placeholder="Enter email"
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="cancel-button" onClick={closeModal}>
                Cancel
              </button>
              <button 
                className="submit-button"
                onClick={() => {
                  if (modalType === 'addClient') handleCreateClient();
                  else if (modalType === 'editClient') handleUpdateClient();
                  else if (modalType === 'addAddress') handleAddAddress();
                  else if (modalType === 'addContact') handleAddContact();
                }}
              >
                {modalType.includes('add') ? 'Add' : 'Update'}
              </button>
            
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Modal */}
      {showCampaignsModal && (
        <div className="modal-overlay" onClick={() => setShowCampaignsModal(false)}>
          <div className="modal-content campaigns-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📊 Campaigns for {selectedClient?.companyName}</h3>
              <button className="close-btn" onClick={() => setShowCampaignsModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              {campaignsLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <p>Loading campaigns...</p>
                </div>
              ) : clientCampaigns.length === 0 ? (
                <div className="no-data">
                  <p>No campaigns found for this client.</p>
                </div>
              ) : (
                <div className="campaigns-list-modal">
                  {clientCampaigns.map((campaign) => (
                    <div key={campaign.id} className="campaign-item">
                      <div className="campaign-item-header">
                        <h4>{campaign.campaignName}</h4>
                        <span className="campaign-id-badge">ID: {campaign.campaignId}</span>
                      </div>
                      <div className="campaign-item-details">
                        <div className="detail-item">
                          <strong>Start Date:</strong> {campaign.startDate || 'N/A'}
                        </div>
                        <div className="detail-item">
                          <strong>End Date:</strong> {campaign.endDate || 'N/A'}
                        </div>
                        <div className="detail-item">
                          <strong>Audience Size:</strong> {campaign.audienceSize?.toLocaleString() || 'N/A'}
                        </div>
                      </div>
                      {campaign.marketingObjectives && (
                        <div className="campaign-objectives">
                          <strong>Marketing Objectives:</strong>
                          <p>{campaign.marketingObjectives}</p>
                        </div>
                      )}
                      {campaign.communicationObjectives && (
                        <div className="campaign-objectives">
                          <strong>Communication Objectives:</strong>
                          <p>{campaign.communicationObjectives}</p>
                        </div>
                      )}
                      {campaign.other && (
                        <div className="campaign-objectives">
                          <strong>Other Medium:</strong>
                          <p>{campaign.other}</p>
                        </div>
                      )}
                      {campaign.targetAudiences && campaign.targetAudiences.length > 0 && (
                        <div className="campaign-audiences">
                          <strong>Target Audiences:</strong>
                          <div className="audience-tags">
                            {campaign.targetAudiences.map((ta, idx) => (
                              <span key={idx} className="audience-tag">{ta.audienceName}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {campaign.campaignMedia && campaign.campaignMedia.length > 0 && (
                        <div className="campaign-media-section">
                          <strong>Campaign Media ({campaign.campaignMedia.length}):</strong>
                          <div className="media-items-list">
                            {campaign.campaignMedia.map((media, idx) => (
                              <div key={idx} className="media-item-card">
                                <div className="media-type-badge">{media.mediumType}</div>
                                <div className="media-details-grid">
                                  {media.commercialDuration && (
                                    <div className="media-detail">
                                      <span className="label">Duration:</span>
                                      <span className="value">{media.commercialDuration}</span>
                                    </div>
                                  )}
                                  {media.columns && (
                                    <div className="media-detail">
                                      <span className="label">Columns:</span>
                                      <span className="value">{media.columns}</span>
                                    </div>
                                  )}
                                  {media.centimeters && (
                                    <div className="media-detail">
                                      <span className="label">Centimeters:</span>
                                      <span className="value">{media.centimeters}</span>
                                    </div>
                                  )}
                                  {media.pageType && (
                                    <div className="media-detail">
                                      <span className="label">Page Type:</span>
                                      <span className="value">{media.pageType}</span>
                                    </div>
                                  )}
                                  {media.spends && (
                                    <div className="media-detail">
                                      <span className="label">Spends:</span>
                                      <span className="value">${media.spends.toLocaleString()}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManagement;

