import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 30000
});

// Request interceptor - add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ========== AUTH SERVICES ==========
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  
  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
  
  changePassword: async (data) => {
    const response = await api.put('/auth/change-password', data);
    return response.data;
  },
  
  refreshToken: async () => {
    const response = await api.post('/auth/refresh-token');
    return response.data;
  }
};

// ========== RECORD SERVICES ==========
export const recordService = {
  getRecords: async (params = {}) => {
    const response = await api.get('/records', { params });
    return response.data;
  },
  
  getRecord: async (id) => {
    const response = await api.get(`/records/${id}`);
    return response.data;
  },
  
  createRecord: async (data) => {
    const response = await api.post('/records', data);
    return response.data;
  },
  
  updateRecord: async (id, data) => {
    const response = await api.put(`/records/${id}`, data);
    return response.data;
  },
  
  deleteRecord: async (id) => {
    const response = await api.delete(`/records/${id}`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/records/stats');
    return response.data;
  },
  
  addPayment: async (recordId, data) => {
    const response = await api.post(`/records/${recordId}/payments`, data);
    return response.data;
  }
};

// ========== DIRECT EXPORTS FOR COMPONENTS ==========
// These are the functions that components are trying to import
export const getRecords = recordService.getRecords;
export const getRecord = recordService.getRecord;
export const createRecord = recordService.createRecord;
export const updateRecord = recordService.updateRecord;
export const deleteRecord = recordService.deleteRecord;
export const getStats = recordService.getStats;
export const addPayment = recordService.addPayment;