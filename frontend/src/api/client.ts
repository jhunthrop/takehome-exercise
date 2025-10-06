import axios from 'axios';
import { IncidentListResponse, IncidentDetailResponse, IncidentSummaryResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const incidentsApi = {
  // Get all incidents
  getIncidents: async (): Promise<IncidentListResponse> => {
    const response = await apiClient.get('/incidents');
    return response.data;
  },

  // Get incident details
  getIncident: async (id: string): Promise<IncidentDetailResponse> => {
    const response = await apiClient.get(`/incidents/${id}`);
    return response.data;
  },

  // Resolve incident
  resolveIncident: async (id: string): Promise<{ message: string; incident: any }> => {
    const response = await apiClient.post(`/incidents/${id}/resolve`);
    return response.data;
  },

  // Generate incident summary
  generateSummary: async (id: string): Promise<IncidentSummaryResponse> => {
    const response = await apiClient.post(`/incidents/${id}/summarize`);
    return response.data;
  },
};

export const eventsApi = {
  // Send event batch (for testing)
  sendEventBatch: async (events: any[]): Promise<any> => {
    const response = await apiClient.post('/events/batch', events);
    return response.data;
  },

  // Get events by correlation key
  getEventsByCorrelationKey: async (correlationKey: string): Promise<any> => {
    const response = await apiClient.get(`/events/correlation/${encodeURIComponent(correlationKey)}`);
    return response.data;
  },
};

export default apiClient;