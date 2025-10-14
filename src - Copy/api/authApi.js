// src/api/authApi.js
import apiClient from './apiClient';

export const authApi = {
  login: async (email, password) => {
    const response = await apiClient.post('/Auth/login', {
      email,
      password,
    });
    return response.data;
  },

  register: async (email, password, confirmPassword, role = 'User') => {
    const response = await apiClient.post('/Auth/register', {
      email,
      password,
      confirmPassword,
      role,
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRoles');
    localStorage.removeItem('tokenExpires');
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('authToken');
    const expiresAt = localStorage.getItem('tokenExpires');
    
    if (!token || !expiresAt) return false;
    
    return new Date() < new Date(expiresAt);
  },

  getUserRoles: () => {
    const roles = localStorage.getItem('userRoles');
    return roles ? JSON.parse(roles) : [];
  },

  hasRole: (requiredRole) => {
    const roles = authApi.getUserRoles();
    return Array.isArray(roles) 
      ? roles.includes(requiredRole)
      : roles === requiredRole;
  },
};

export default authApi;