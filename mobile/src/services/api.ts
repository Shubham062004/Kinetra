import axios from 'axios';
import { useAuthStore } from '../store/authStore';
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
  (config) => {
    if (!appConfig.apiUrl) throw new Error('Set EXPO_PUBLIC_API_URL to your API base URL.');
    const { token } = useAuthStore.getState();
    const publicAuth = /^\/?auth\/(login|register|google|forgot-password|verify-otp|reset-password)$/.test(config.url ?? '');
    if (token && !publicAuth) {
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
    const session = useAuthStore.getState();
    const authorization = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && session.token && authorization === 'Bearer ' + session.token) {
      await session.logout();
    }

    // Global error message extraction
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    error.friendlyMessage = message;

    return Promise.reject(error);
  }
);

export default api;
