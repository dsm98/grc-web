// src/services/contextOrganizationService.js
import apiClient from '../api/apiClient';

class ContextOrganizationService {
  /**
   * Fetch all context organizations
   * @returns {Promise<Array>} Array of context organizations
   */
  async getAll() {
    const response = await apiClient.get('/context-organizations');
    return response.data;
  }

  /**
   * Get a single context organization by ID
   * @param {number} id - Context organization ID
   * @returns {Promise<Object>} Context organization data
   */
  async getById(id) {
    const response = await apiClient.get(`/context-organizations/${id}`);
    return response.data;
  }

  /**
   * Create a new context organization
   * @param {Object} data - Context organization data
   * @returns {Promise<Object>} Created context organization
   */
  async create(data) {
    const response = await apiClient.post('/context-organizations', data);
    return response.data;
  }

  /**
   * Update an existing context organization
   * @param {number} id - Context organization ID
   * @param {Object} data - Updated context organization data
   * @returns {Promise<Object>} Updated context organization
   */
  async update(id, data) {
    const response = await apiClient.put(`/context-organizations/${id}`, data);
    return response.data;
  }

  /**
   * Delete a context organization
   * @param {number} id - Context organization ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    await apiClient.delete(`/context-organizations/${id}`);
  }

  /**
   * Search context organizations
   * @param {string} searchTerm - Search term
   * @param {Array} contexts - Array of contexts to search
   * @returns {Array} Filtered contexts
   */
  searchContexts(searchTerm, contexts) {
    const term = searchTerm.toLowerCase();
    return contexts.filter(context =>
      context.interestedParty?.toLowerCase().includes(term) ||
      context.responsiblePerson?.toLowerCase().includes(term) ||
      context.needsExpectations?.toLowerCase().includes(term)
    );
  }

  /**
   * Get frequency color for chip display
   * @param {string} frequency - Frequency value
   * @returns {string} MUI color name
   */
  getFrequencyColor(frequency) {
    const freq = frequency?.toLowerCase() || '';
    if (freq.includes('daily')) return 'error';
    if (freq.includes('week')) return 'warning';
    if (freq.includes('month')) return 'success';
    if (freq.includes('quarter')) return 'info';
    return 'default';
  }

  /**
   * Calculate statistics from contexts
   * @param {Array} contexts - Array of contexts
   * @returns {Object} Statistics object
   */
  calculateStatistics(contexts) {
    return {
      totalStakeholders: contexts.length,
      totalCommunications: contexts.length * 2,
      weeklyUpdates: contexts.filter(c => 
        c.frequency?.toLowerCase().includes('week')
      ).length,
      opportunities: contexts.length * 3,
    };
  }
}

export default new ContextOrganizationService();