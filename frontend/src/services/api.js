import axios from 'axios';
import { handleLocalFallback, isDatabaseUnconfiguredError } from './localFallback';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const LOCAL_MODE_SESSION_KEY = 'moodify_db_mode';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function isStatusOnlyEndpoint(url = '') {
  return url.includes('/health') || url.includes('/emotion/status');
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('moodify_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const isLocalSession =
    (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(LOCAL_MODE_SESSION_KEY) === 'local') ||
    Boolean(token && token.startsWith('local_'));

  // Once the backend has reported Database not configured in this tab,
  // or when using a local guest session token, route calls directly to browser-local persistence.
  if (isLocalSession && !isStatusOnlyEndpoint(config.url)) {
    config.adapter = async () => {
      const data = await handleLocalFallback(config);
      return {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const status = error?.response?.status;
    const msg = String(error?.response?.data?.message || '');

    if (
      config &&
      !config._localFallbackTried &&
      !isStatusOnlyEndpoint(config.url) &&
      (isDatabaseUnconfiguredError(error) ||
        (!error.response && localStorage.getItem('moodify_token')?.startsWith('local_')))
    ) {
      config._localFallbackTried = true;
      if (typeof sessionStorage !== 'undefined' && (status === 503 || msg.includes('MONGO_URI') || msg.includes('Database not configured'))) {
        sessionStorage.setItem(LOCAL_MODE_SESSION_KEY, 'local');
      }
      const data = await handleLocalFallback(config);
      return {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }

    const reqUrl = String(config?.url || '');
    const isCredentialCheck =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/users/change-password');

    if (status === 401 && !isCredentialCheck && localStorage.getItem('moodify_token')) {
      localStorage.removeItem('moodify_token');
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(LOCAL_MODE_SESSION_KEY);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
