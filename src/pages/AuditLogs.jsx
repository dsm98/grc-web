// src/pages/AuditLogs.jsx
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Grid,
  MenuItem,
  TablePagination,
  Button,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import DownloadIcon from '@mui/icons-material/Download';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import apiClient from '../api/apiClient';
import { useAuth } from '../hooks/useAuth';

const AuditLogs = () => {
  const { hasRole } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [totalCount, setTotalCount] = useState(0);
  const [filters, setFilters] = useState({
    entityType: '',
    action: '',
    startDate: '',
    endDate: '',
  });

  const canView = hasRole('Admin') || hasRole('Auditor');

  useEffect(() => {
    if (canView) {
      fetchLogs();
    }
  }, [page, rowsPerPage, canView]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        pageSize: rowsPerPage,
        ...filters,
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const response = await apiClient.get('/Audit/logs', { params });
      setLogs(response.data);
      // Assuming total count is in header or response
      setTotalCount(parseInt(response.headers['x-total-count'] || logs.length));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyFilters = () => {
    setPage(0);
    fetchLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      entityType: '',
      action: '',
      startDate: '',
      endDate: '',
    });
    setPage(0);
  };

  const handleExport = async () => {
    try {
      // TODO: Implement export functionality
      alert('Export functionality coming soon!');
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE':
        return 'success';
      case 'UPDATE':
        return 'info';
      case 'DELETE':
        return 'error';
      case 'VIEW':
        return 'default';
      default:
        return 'default';
    }
  };

  const getCriticalityColor = (criticality) => {
    switch (criticality) {
      case 'Critical':
        return 'error';
      case 'High':
        return 'warning';
      case 'Medium':
        return 'info';
      case 'Low':
        return 'success';
      default:
        return 'default';
    }
  };

  if (!canView) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          Access Denied
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          You do not have permission to view audit logs.
        </Typography>
      </Box>
    );
  }

  if (loading && logs.length === 0) return <LoadingSpinner />;
  if (error && logs.length === 0) return <ErrorMessage message={error} onRetry={fetchLogs} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Audit Logs
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View system activity and audit trail
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExport}
        >
          Export
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Entity Type"
              name="entityType"
              value={filters.entityType}
              onChange={handleFilterChange}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Asset">Asset</MenuItem>
              <MenuItem value="RiskIdentification">Risk</MenuItem>
              <MenuItem value="RiskAssessment">Assessment</MenuItem>
              <MenuItem value="RiskTreatment">Treatment</MenuItem>
              <MenuItem value="CompetencyPlan">Competency</MenuItem>
              <MenuItem value="ISMSObjective">Objective</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              select
              label="Action"
              name="action"
              value={filters.action}
              onChange={handleFilterChange}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="CREATE">Create</MenuItem>
              <MenuItem value="UPDATE">Update</MenuItem>
              <MenuItem value="DELETE">Delete</MenuItem>
              <MenuItem value="VIEW">View</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              type="date"
              label="Start Date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              type="date"
              label="End Date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={1.5}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
              size="medium"
            >
              Apply
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={1.5}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleClearFilters}
              size="medium"
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Audit Logs Table */}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: 'grey.100' }}>
              <TableCell><strong>ID</strong></TableCell>
              <TableCell><strong>Timestamp</strong></TableCell>
              <TableCell><strong>User</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
              <TableCell><strong>Entity Type</strong></TableCell>
              <TableCell><strong>Entity Name</strong></TableCell>
              <TableCell><strong>Changes</strong></TableCell>
              <TableCell><strong>Criticality</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.auditId} hover>
                <TableCell>{log.auditId}</TableCell>
                <TableCell>
                  {new Date(log.timestamp).toLocaleString()}
                </TableCell>
                <TableCell>{log.userId || 'System'}</TableCell>
                <TableCell>
                  <Chip
                    label={log.action}
                    color={getActionColor(log.action)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{log.entityType}</TableCell>
                <TableCell>{log.entityName || '-'}</TableCell>
                <TableCell>
                  {log.changesSummary?.substring(0, 50)}
                  {log.changesSummary?.length > 50 && '...'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={log.criticality}
                    color={getCriticalityColor(log.criticality)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={log.status}
                    color={log.status === 'Success' ? 'success' : 'error'}
                    size="small"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[25, 50, 100]}
        />
      </TableContainer>
    </Box>
  );
};

export default AuditLogs;