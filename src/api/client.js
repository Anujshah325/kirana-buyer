import axios from 'axios';
import { API_BASE_URL } from '../config';

const TOKEN_KEY = 'access_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // Voice orders go through speech-to-text + an LLM on the backend,
  // which can take well over 20 s on a cold start.
  timeout: 60000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 means the token is missing, expired or invalid: log out.
// (An event instead of importing AuthContext avoids a circular import.)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearToken();
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
