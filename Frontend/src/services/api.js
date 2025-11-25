// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth header to requests
api.interceptors.request.use((config) => {
  const authHeader = localStorage.getItem('authHeader');
  if (authHeader) {
    config.headers.Authorization = authHeader;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  loginSuccess: (authHeader) => 
    api.get('/auth/login/success', {
      headers: { Authorization: authHeader }
    }),
};

// Admin APIs
export const adminAPI = {
  getRequests: () => api.get('/admin/requests'),
  getEmployees: () => api.get('/admin/employees'),
  approveRequest: (id) => api.post(`/admin/requests/approve/${id}`),
  rejectRequest: (id) => api.delete(`/admin/requests/reject/${id}`),
};

// User APIs
export const userAPI = {
  getDetails: () => api.get('/user/details'),
  updateUsername: (newUsername) => api.put('/user/update/username', { newUsername }),
  updatePassword: (newPassword) => api.put('/user/update/password', { newPassword }),
};

// Client APIs
export const clientAPI = {
  getAllClients: () => api.get('/admin/clients'),
  getClientById: (id) => api.get(`/admin/clients/${id}`),
  createClient: (data) => api.post('/admin/clients', data),
  updateClient: (id, data) => api.put(`/admin/clients/${id}`, data),
  deleteClient: (id) => api.delete(`/admin/clients/${id}`),
  addAddress: (clientId, data) => api.post(`/admin/clients/${clientId}/addresses`, data),
  deleteAddress: (addressId) => api.delete(`/admin/clients/addresses/${addressId}`),
  addContact: (clientId, data) => api.post(`/admin/clients/${clientId}/contacts`, data),
  deleteContact: (contactId) => api.delete(`/admin/clients/contacts/${contactId}`),
};




// Channel Management
export const getChannels = async (page = 0, size = 10, sortBy = 'id', sortDir = 'asc') => {
  const response = await api.get('/admin/channels', {
    params: { page, size, sortBy, sortDir }
  });
  return response.data;
};

export const getAllChannels = async () => {
  const response = await api.get('/admin/channels/all');
  return response.data;
};

export const getChannelById = async (id) => {
  const response = await api.get(`/admin/channels/${id}`);
  return response.data;
};

export const createChannel = async (channelData) => {
  const response = await api.post('/admin/channels', channelData);
  return response.data;
};

export const updateChannel = async (id, channelData) => {
  const response = await api.put(`/admin/channels/${id}`, channelData);
  return response.data;
};

export const deleteChannel = async (id) => {
  const response = await api.delete(`/admin/channels/${id}`);
  return response.data;
};

// Campaign APIs
export const getAllCampaigns = async () => {
  const response = await api.get('/campaigns');
  return response.data;
};

export const getCampaignById = async (id) => {
  const response = await api.get(`/campaigns/${id}`);
  return response.data;
};

export const getCampaignsByClientId = async (clientId) => {
  const response = await api.get(`/campaigns/client/${clientId}`);
  return response.data;
};

export const createCampaign = async (campaignData) => {
  const response = await api.post('/campaigns', campaignData);
  return response.data;
};

export const updateCampaign = async (id, campaignData) => {
  const response = await api.put(`/campaigns/${id}`, campaignData);
  return response.data;
};

export const deleteCampaign = async (id) => {
  const response = await api.delete(`/campaigns/${id}`);
  return response.data;
};

// Schedule Summary APIs
export const getAllSchedules = async () => {
  const response = await api.get('/schedules');
  return response.data;
};

export const getScheduleById = async (id) => {
  const response = await api.get(`/schedules/${id}`);
  return response.data;
};

export const getSchedulesByCampaignId = async (campaignId) => {
  const response = await api.get(`/schedules/campaign/${campaignId}`);
  return response.data;
};

export const getSchedulesByCampaignRefId = async (campaignRefId) => {
  const response = await api.get(`/schedules/campaign-ref/${campaignRefId}`);
  return response.data;
};

export const createSchedule = async (scheduleData) => {
  const response = await api.post('/schedules', scheduleData);
  return response.data;
};

export const updateSchedule = async (id, scheduleData) => {
  const response = await api.put(`/schedules/${id}`, scheduleData);
  return response.data;
};

export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedules/${id}`);
  return response.data;
};

// Third Party Monitoring APIs
export const getAllMonitoring = async () => {
  const response = await api.get('/monitoring');
  return response.data;
};

export const getMonitoringById = async (id) => {
  const response = await api.get(`/monitoring/${id}`);
  return response.data;
};

export const getMonitoringByCampaignId = async (campaignId) => {
  const response = await api.get(`/monitoring/campaign/${campaignId}`);
  return response.data;
};

export const getMonitoringByCampaignRefId = async (campaignRefId) => {
  const response = await api.get(`/monitoring/campaign-ref/${campaignRefId}`);
  return response.data;
};

export const createMonitoring = async (monitoringData) => {
  const response = await api.post('/monitoring', monitoringData);
  return response.data;
};

export const updateMonitoring = async (id, monitoringData) => {
  const response = await api.put(`/monitoring/${id}`, monitoringData);
  return response.data;
};

export const deleteMonitoring = async (id) => {
  const response = await api.delete(`/monitoring/${id}`);
  return response.data;
};

// Agency Monitoring APIs
export const getAllAgencyMonitoring = async () => {
  const response = await api.get('/agency-monitoring');
  return response.data;
};

export const getAgencyMonitoringById = async (id) => {
  const response = await api.get(`/agency-monitoring/${id}`);
  return response.data;
};

export const getAgencyMonitoringByCampaignId = async (campaignId) => {
  const response = await api.get(`/agency-monitoring/campaign/${campaignId}`);
  return response.data;
};

export const getAgencyMonitoringByCampaignRefId = async (campaignRefId) => {
  const response = await api.get(`/agency-monitoring/campaign-ref/${campaignRefId}`);
  return response.data;
};

export const createAgencyMonitoring = async (monitoringData) => {
  const response = await api.post('/agency-monitoring', monitoringData);
  return response.data;
};

export const updateAgencyMonitoring = async (id, monitoringData) => {
  const response = await api.put(`/agency-monitoring/${id}`, monitoringData);
  return response.data;
};

export const deleteAgencyMonitoring = async (id) => {
  const response = await api.delete(`/agency-monitoring/${id}`);
  return response.data;
};

// Comment APIs
export const getAllComments = async () => {
  const response = await api.get('/comments/all');
  return response;
};

export const getCommentById = async (id) => {
  const response = await api.get(`/comments/${id}`);
  return response;
};

export const getCommentsByCampaignId = async (campaignId) => {
  const response = await api.get(`/comments/campaign/${campaignId}`);
  return response;
};

export const createComment = async (commentData) => {
  const response = await api.post('/comments', commentData);
  return response.data;
};

export const updateComment = async (id, commentData) => {
  const response = await api.put(`/comments/${id}`, commentData);
  return response.data;
};

export const deleteComment = async (id) => {
  const response = await api.delete(`/comments/${id}`);
  return response.data;
};

export default api;