import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Auth
export const auth = {
  login: () => api.get('/auth/login'),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

// Contacts
export const contacts = {
  list: (params) => api.get('/contacts/', { params }),
  get: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post('/contacts/', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
};

// Groups
export const groups = {
  list: () => api.get('/groups/'),
  get: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups/', data),
  update: (id, data) => api.put(`/groups/${id}`, data),
  delete: (id) => api.delete(`/groups/${id}`),
};

// Meetings
export const meetings = {
  list: (params) => api.get('/meetings/', { params }),
  get: (id) => api.get(`/meetings/${id}`),
  create: (data) => api.post('/meetings/', data),
  update: (id, data) => api.put(`/meetings/${id}`, data),
  delete: (id) => api.delete(`/meetings/${id}`),
};

// Referrals
export const referrals = {
  list: (params) => api.get('/referrals/', { params }),
  get: (id) => api.get(`/referrals/${id}`),
  create: (data) => api.post('/referrals/', data),
  update: (id, data) => api.put(`/referrals/${id}`, data),
  delete: (id) => api.delete(`/referrals/${id}`),
};

// Dashboard
export const dashboard = {
  get: () => api.get('/dashboard/'),
};

export default api;
