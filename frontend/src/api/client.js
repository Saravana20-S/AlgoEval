

import axios from 'axios';
import { auth } from './firebase';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
});

apiClient.interceptors.request.use(async (config) => {
  try {
    // SCALABILITY FIX: Wait for firebase to initialize if currentUser is null initially
    // We use a promise-based helper to ensure the user is resolved
    const getValidToken = () => {
      return new Promise((resolve) => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
          unsubscribe();
          if (user) {
            const token = await user.getIdToken();
            resolve(token);
          } else {
            resolve(null);
          }
        });
      });
    };

    const token = await getValidToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn("Shield Protocol: No active session token found.");
    }
  } catch (error) {
    console.error("Token retrieval failed:", error);
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default apiClient;