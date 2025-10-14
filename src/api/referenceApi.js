// src/api/referenceApi.js
import apiClient from './apiClient';

export const referenceApi = {
  getAll: async () => {
    const response = await apiClient.get('/Reference');
    return response.data;
  },

  getLikelihoodChoices: async () => {
    const response = await apiClient.get('/Reference/likelihood-choices');
    return response.data;
  },

  getImpactChoices: async () => {
    const response = await apiClient.get('/Reference/impact-choices');
    return response.data;
  },

  getControlEffectivenessChoices: async () => {
    const response = await apiClient.get('/Reference/control-effectiveness-choices');
    return response.data;
  },

  getRiskTreatmentChoices: async () => {
    const response = await apiClient.get('/Reference/risk-treatment-choices');
    return response.data;
  },

  getAssetTypes: async () => {
    const response = await apiClient.get('/Reference/asset-types');
    return response.data;
  },

  calculateRiskScore: async (likelihood, impact) => {
    const response = await apiClient.post('/Reference/calculate-risk-score', {
      likelihood,
      impact,
    });
    return response.data;
  },

  getApprovalStatusChoices: async () => {
    const response = await apiClient.get('/Reference/approval-status-choices');
    return response.data;
  },

  getProgressStatusChoices: async () => {
    const response = await apiClient.get('/Reference/progress-status-choices');
    return response.data;
  },

  getPriorityChoices: async () => {
    const response = await apiClient.get('/Reference/priority-choices');
    return response.data;
  },
};

export default referenceApi;