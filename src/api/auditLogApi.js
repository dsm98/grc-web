// src/api/auditLogApi.js
import axios from 'axios';

// Use window._env_ for runtime config if available, fallback to localhost
const BASE_URL = (window._env_ && window._env_.REACT_APP_API_URL) || 'http://localhost:3000';

export const auditLogApi = {
  async getAll() {
    try {
      const response = await axios.get(`${BASE_URL}/Audit/logs`);
      return response.data;
    } catch (error) {
      // Return empty array on error for UI fallback
      return [];
    }
  },
  async getPage(page = 0, size = 10) {
    try {
      const response = await axios.get(`${BASE_URL}/Audit/logs/page`, {
        params: { page, size }
      });
      // Expect response.data to be { items: [], total: number }
      if (response.data && Array.isArray(response.data.items)) {
        return response.data;
      }
      return { items: [], total: 0 };
    } catch (error) {
      return { items: [], total: 0 };
    }
  },
  async getById(id) {
    try {
      const response = await axios.get(`${BASE_URL}/Audit/logs/${id}`);
      return response.data;
    } catch (error) {
      return null;
    }
  },
  async search(query) {
    try {
      const response = await axios.get(`${BASE_URL}/Audit/logs`, { params: { q: query } });
      return response.data;
    } catch (error) {
      return [];
    }
  },
};
