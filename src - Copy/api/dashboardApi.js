// src/api/dashboardApi.js
import apiClient from './apiClient';

export const dashboardApi = {
  getStats: async () => {
    const response = await apiClient.get('/Dashboard/stats');
    return response.data;
  },

  getAnalytics: async () => {
    const response = await apiClient.get('/Dashboard/analytics');
    return response.data;
  },

  getRecentActivity: async (days = 7) => {
    const response = await apiClient.get('/Dashboard/recent-activity', {
      params: { days },
    });
    return response.data;
  },
};

export default dashboardApi;