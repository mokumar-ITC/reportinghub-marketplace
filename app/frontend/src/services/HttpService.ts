// services/HttpService.ts
import axios from 'axios';
import { store } from '../store/store';
import { setLoading } from '../store/loadingSlice';
import { msalInstance } from './authConfig';  // 👈 import your msal instance
import { loginRequest } from './authConfig';

// Create axios instance
const HttpService = axios.create({
  // baseURL: 'http://10.150.0.74:7242/api',
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  timeout: 10000000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🔐 Interceptor to attach latest token
HttpService.interceptors.request.use(
  async (config) => {
    
    store.dispatch(setLoading(true)); // 🔁 Start loader

    try {
      const accounts = msalInstance.getAllAccounts();

      if (accounts.length > 0) {
        // Try to acquire fresh token silently
        const response = await msalInstance.acquireTokenSilent({
          ...loginRequest,
          account: accounts[0],
        });

        if (response.accessToken) {
          config.headers.Authorization = `Bearer ${response.accessToken}`;
        }
      }
    } catch (error) {
      console.error("❌ Token acquisition failed", error);

      // Fallback: redirect user to login if silent token fails
      await msalInstance.loginRedirect(loginRequest);
    }

    return config;
  },
  (error) => {
    store.dispatch(setLoading(false));
    return Promise.reject(error);
  }
);

// // 📦 Response interceptor
HttpService.interceptors.response.use(
  (response) => {
    store.dispatch(setLoading(false));
    return response;
  },
  (error) => {
    store.dispatch(setLoading(false));
    return Promise.reject(error);
  }
);

export default HttpService;
