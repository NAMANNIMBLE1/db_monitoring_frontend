import axios from 'axios';
import { handleAuthError, redirectToNMSLogin } from '../utils/auth.js';

const BASE = import.meta.env.VITE_API_URL || '';

// Create axios instance with authentication handling
const createAuthenticatedApi = (baseURL) => {
  const api = axios.create({
    baseURL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true, // Important for cookies
  });

  // Add response interceptor for authentication errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Handle 401 Unauthorized
        handleAuthError(error.response);
        return Promise.reject(error);
      }
      
      if (error.response?.status === 403) {
        // Handle 403 Forbidden
        handleAuthError(error.response);
        return Promise.reject(error);
      }
      
      return Promise.reject(error);
    }
  );

  return api;
};

const api = createAuthenticatedApi(`${BASE}/api/v1/db`);
const rootApi = createAuthenticatedApi(`${BASE}/api/v1`);

export async function fetchAlertThresholds() {
  const { data } = await rootApi.get('/alert-thresholds');
  return data;
}

export async function updateAlertThreshold(metric, payload) {
  const { data } = await rootApi.put(`/alert-thresholds/${metric}`, payload);
  return data;
}

export async function fetchOverview(params = {}) {
  const { data } = await api.get('/overview', { params });
  return data;
}

export async function fetchInstancesForIp(ip) {
  const { data } = await api.get(`/monitor/${encodeURIComponent(ip)}`);
  return data;
}

export async function fetchInstanceHistory(ip, instanceName, params = {}) {
  const { data } = await api.get(
    `/monitor/${encodeURIComponent(ip)}/${encodeURIComponent(instanceName)}`,
    { params }
  );
  return data;
}

export async function fetchAlerts(params = {}) {
  const { data } = await api.get('/alerts', { params });
  return data;
}

export async function resolveAlert(alertId) {
  const { data } = await api.patch(`/alerts/${alertId}/resolve`);
  return data;
}

export async function exportCsv(ip, instanceName, params = {}) {
  const resp = await api.get(
    `/monitor/${encodeURIComponent(ip)}/${encodeURIComponent(instanceName)}/export`,
    { params, responseType: 'blob' }
  );
  const url = URL.createObjectURL(resp.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = `db-${ip}-${instanceName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export const groupsApi = rootApi;

export default api;
