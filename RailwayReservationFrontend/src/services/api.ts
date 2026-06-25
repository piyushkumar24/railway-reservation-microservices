import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rr_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('rr_token');
      localStorage.removeItem('rr_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
