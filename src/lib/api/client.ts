/**
 * Axios API Client
 *
 * Configured with base URL, timeout, and auth token interceptor.
 */

import axios from 'axios';

import { API_CONFIG, APP_CONFIG } from '@/config';
import { storage } from '@/lib/storage';

const apiClient = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await storage.getString(APP_CONFIG.storageKeys.authToken);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor - handle 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear token on unauthorized
      await storage.delete(APP_CONFIG.storageKeys.authToken);
    }
    return Promise.reject(error);
  },
);

export { apiClient };
