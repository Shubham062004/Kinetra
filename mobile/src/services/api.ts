import axios from 'axios';
import { storage } from '../utils/storage';
import { config as appConfig } from '../config/env';

const api = axios.create({
  baseURL: appConfig.apiUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    if (!appConfig.apiUrl) throw new Error('Set EXPO_PUBLIC_API_URL to your API base URL.');
    const token = await storage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      // Clear token on 401
      await storage.removeItem('userToken');
      // Potential redirect logic here if needed, but usually handled by AuthStore
    }

    // Global error message extraction
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    error.friendlyMessage = message;

    return Promise.reject(error);
  }
);

export default api;
