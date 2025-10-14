// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/common/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import Risks from './pages/Risks';
import RiskAssessments from './pages/RiskAssessments';
import RiskTreatments from './pages/RiskTreatments';
import Competency from './pages/Competency';
import Objectives from './pages/Objectives';
import Settings from './pages/Settings';
import Context from './pages/ContextOrganization';
import ExternalIssues from './pages/ExternalIssues';
import InternalIssues from './pages/InternalIssues';
import Audit from './pages/AuditLogs';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/assets" element={<Assets />} />
              <Route path="/risks" element={<Risks />} />
              <Route path="/risk-assessments" element={<RiskAssessments />} />
              <Route path="/risk-treatments" element={<RiskTreatments />} />
              <Route path="/context" element={<Context />} />
              <Route path="/issues/external" element={<ExternalIssues />} />
              <Route path="/issues/internal" element={<InternalIssues />} />
              <Route path="/audit" element={
                  <ProtectedRoute requiredRoles={['Admin', 'Auditor']}>
                    <Audit />
                  </ProtectedRoute>
                } />
              <Route 
                path="/competency" 
                element={
                  <ProtectedRoute requiredRoles={['Admin', 'AssetManager']}>
                    <Competency />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/objectives" 
                element={
                  <ProtectedRoute requiredRoles={['Admin', 'RiskManager']}>
                    <Objectives />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute requiredRoles={['Admin']}>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
            </Route>

            <Route path="*" element={<div>404 - Page Not Found</div>} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;