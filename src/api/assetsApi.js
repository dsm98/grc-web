// src/api/assetsApi.js
import apiClient from './apiClient';

export const assetsApi = {
  getAll: async () => {
    const response = await apiClient.get('/Assets');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/Assets/${id}`);
    return response.data;
  },

  create: async (assetData) => {
    const response = await apiClient.post('/Assets', assetData);
    return response.data;
  },

  update: async (id, assetData) => {
    const response = await apiClient.put(`/Assets/${id}`, assetData);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/Assets/${id}`);
    return response.data;
  },

  search: async (searchTerm, assetType) => {
    const params = {};
    if (searchTerm) params.searchTerm = searchTerm;
    if (assetType) params.assetType = assetType;
    
    const response = await apiClient.get('/Assets/search', { params });
    return response.data;
  },
};

export default assetsApi;