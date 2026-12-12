import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Filled in at startup by main.jsx. Keeping Redux out of this file
// avoids a circular import (store -> slice -> service -> axios -> store).
let getToken = () => null;
let onUnauthorized = () => {};

export const setupInterceptors = (handlers) => {
  getToken = handlers.getToken;
  onUnauthorized = handlers.onUnauthorized;
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest && getToken()) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default api;