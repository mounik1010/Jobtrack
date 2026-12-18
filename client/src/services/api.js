import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: configuredApiUrl || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

const extractErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (
    !configuredApiUrl &&
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.github.io')
  ) {
    return 'Backend API URL is not configured for GitHub Pages. Deploy the Express server and set the VITE_API_URL repository variable to your backend /api URL.';
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const getApplications = async (params = {}) => {
  try {
    const response = await apiClient.get('/applications', { params });
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const getApplicationStats = async () => {
  try {
    const response = await apiClient.get('/applications/stats');
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const getApplicationById = async (id) => {
  try {
    const response = await apiClient.get(`/applications/${id}`);
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const createApplication = async (payload) => {
  try {
    const response = await apiClient.post('/applications', payload);
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const updateApplication = async (id, payload) => {
  try {
    const response = await apiClient.put(`/applications/${id}`, payload);
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const deleteApplication = async (id) => {
  try {
    const response = await apiClient.delete(`/applications/${id}`);
    return response.data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};
