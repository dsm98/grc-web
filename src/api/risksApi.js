// src/api/risksApi.js
import apiClient from './apiClient';

export const risksApi = {
  // Risk Identification
  getAll: async () => {
    const response = await apiClient.get('/Risks');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/Risks/${id}`);
    return response.data;
  },

  create: async (riskData) => {
    const response = await apiClient.post('/Risks', riskData);
    return response.data;
  },

  update: async (id, riskData) => {
    const response = await apiClient.put(`/Risks/${id}`, riskData);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/Risks/${id}`);
    return response.data;
  },

  search: async (searchTerm, riskOwner, assetId) => {
    const params = {};
    if (searchTerm) params.searchTerm = searchTerm;
    if (riskOwner) params.riskOwner = riskOwner;
    if (assetId) params.assetId = assetId;
    
    const response = await apiClient.get('/Risks/search', { params });
    return response.data;
  },

  getByAsset: async (assetId) => {
    const response = await apiClient.get(`/Risks/asset/${assetId}`);
    return response.data;
  },

  // Risk Assessments
  getAllAssessments: async () => {
    const response = await apiClient.get('/Risks/assessments');
    return response.data;
  },

  getAssessmentById: async (id) => {
    const response = await apiClient.get(`/Risks/assessments/${id}`);
    return response.data;
  },

  createAssessment: async (assessmentData) => {
    const response = await apiClient.post('/Risks/assessments', assessmentData);
    return response.data;
  },

  updateAssessment: async (id, assessmentData) => {
    const response = await apiClient.put(`/Risks/assessments/${id}`, assessmentData);
    return response.data;
  },

  deleteAssessment: async (id) => {
    const response = await apiClient.delete(`/Risks/assessments/${id}`);
    return response.data;
  },

  getAssessmentsByRisk: async (riskId) => {
    const response = await apiClient.get(`/Risks/${riskId}/assessments`);
    return response.data;
  },

  getLatestAssessment: async (riskId) => {
    const response = await apiClient.get(`/Risks/${riskId}/latest-assessment`);
    return response.data;
  },

  // Risk Treatments
  getAllTreatments: async () => {
    const response = await apiClient.get('/Risks/treatments');
    return response.data;
  },

  getTreatmentById: async (id) => {
    const response = await apiClient.get(`/Risks/treatments/${id}`);
    return response.data;
  },

  createTreatment: async (treatmentData) => {
    const response = await apiClient.post('/Risks/treatments', treatmentData);
    return response.data;
  },

  updateTreatment: async (id, treatmentData) => {
    const response = await apiClient.put(`/Risks/treatments/${id}`, treatmentData);
    return response.data;
  },

  deleteTreatment: async (id) => {
    const response = await apiClient.delete(`/Risks/treatments/${id}`);
    return response.data;
  },

  getTreatmentsByRisk: async (riskId) => {
    const response = await apiClient.get(`/Risks/${riskId}/treatments`);
    return response.data;
  },

  getTreatmentsByStatus: async (status) => {
    const response = await apiClient.get(`/Risks/treatments/status/${status}`);
    return response.data;
  },

  getOverdueTreatments: async () => {
    const response = await apiClient.get('/Risks/treatments/overdue');
    return response.data;
  },

  approveTreatment: async (treatmentId, approvalData) => {
    const response = await apiClient.post(`/Risks/treatments/${treatmentId}/approve`, approvalData);
    return response.data;
  },

  updateTreatmentProgress: async (treatmentId, progressData) => {
    const response = await apiClient.put(`/Risks/treatments/${treatmentId}/progress`, progressData);
    return response.data;
  },
};

export default risksApi;