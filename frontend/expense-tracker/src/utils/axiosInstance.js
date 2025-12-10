import axios from 'axios';

import {BASE_URL} from './api';

// Add a flag to track if logout is in progress
let isLoggingOut = false;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('accessToken');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
}, (error) => Promise.reject(error));

axiosInstance.interceptors.response.use((response) => response, (error) => {
  if (error.response) {
    if (error.response.status === 401 &&
        !isLoggingOut) {  // Skip if logging out
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } else if (error.response.status === 500) {
      console.error('Server error, please try again later.');
    }
  } else if (error.code === 'ECONNABORTED') {
    console.error('Request timeout, please try again.');
  }
  return Promise.reject(error);
});

// Export a function to set the logout flag (to be called in UserContext)
export const setLogoutState = (state) => {
  isLoggingOut = state;
};

export default axiosInstance;