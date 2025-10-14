// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Divider,
  Switch,
  FormControlLabel,
  Alert,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  useTheme,
  alpha,
  Badge,
  Tooltip,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HistoryIcon from '@mui/icons-material/History';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PaletteIcon from '@mui/icons-material/Palette';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useAuth } from '../hooks/useAuth';
import { useThemeMode } from '../context/ThemeContext';
import { SHADOWS, SIZING, TRANSITIONS } from '../constants/constants';

const Settings = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const { mode, colorTheme, toggleTheme, changeColorTheme } = useThemeMode();
  const [activeTab, setActiveTab] = useState(0);
  const [profileData, setProfileData] = useState({
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    riskAlerts: true,
    treatmentReminders: true,
    weeklyReports: false,
  });
  const [systemSettings, setSystemSettings] = useState({
    sessionTimeout: 30,
    autoLogout: true,
    twoFactorAuth: false,
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setMessage({ type: '', text: '' });
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleNotificationChange = (e) => {
    setNotifications({
      ...notifications,
      [e.target.name]: e.target.checked,
    });
  };

  const handleSystemChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setSystemSettings({
      ...systemSettings,
      [e.target.name]: value,
    });
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    // TODO: Implement profile update API call
    setMessage({ type: 'success', text: 'Profile updated successfully!' });
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (profileData.newPassword !== profileData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match!' });
      return;
    }
    // TODO: Implement password change API call
    setMessage({ type: 'success', text: 'Password changed successfully!' });
    setProfileData({
      ...profileData,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  const handleSaveNotifications = () => {
    // TODO: Implement save notifications API call
    setMessage({ type: 'success', text: 'Notification preferences saved!' });
  };

  const handleSaveSystemSettings = () => {
    // TODO: Implement save system settings API call
    setMessage({ type: 'success', text: 'System settings saved!' });
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM / 8,
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: SHADOWS.PRIMARY,
            }}
          >
          <SettingsIcon sx={{ color: theme.palette.primary.contrastText, fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={700} sx={{ 
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Settings
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your account and system preferences
            </Typography>
          </Box>
        </Box>
      </Box>

      {message.text && (
        <Alert severity={message.type} sx={{ mb: 3 }} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      <Paper 
        sx={{ 
          mb: 4, 
          borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
          boxShadow: SHADOWS.CARD,
          overflow: 'hidden',
        }}
      >
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          sx={{
            '& .MuiTab-root': {
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.04),
              },
            },
            '& .Mui-selected': {
              color: 'primary.main',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: 'primary.main',
              height: 3,
            },
          }}
        >
          <Tab icon={<PersonIcon />} label="Profile" />
          <Tab icon={<SecurityIcon />} label="Security" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
          <Tab icon={<PaletteIcon />} label="Appearance" />
          <Tab icon={<SettingsIcon />} label="System" />
        </Tabs>
      </Paper>

      {/* Profile Tab */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <PersonIcon sx={{ color: 'primary.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    Profile Information
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <form onSubmit={handleUpdateProfile}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    margin="normal"
                    disabled
                  />
                  <TextField
                    fullWidth
                    label="Role"
                    value={user?.roles?.join(', ') || 'User'}
                    margin="normal"
                    disabled
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<SaveIcon />}
                    sx={{ 
                      mt: 3,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                      boxShadow: `0px 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                      transition: TRANSITIONS.MEDIUM,
                      '&:hover': {
                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                        boxShadow: `0px 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                        transform: 'translateY(-2px)',
                      },
                    }}
                    fullWidth
                  >
                    Update Profile
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Security Tab */}
      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <LockIcon sx={{ color: 'warning.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    Change Password
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <form onSubmit={handleChangePassword}>
                  <TextField
                    fullWidth
                    type="password"
                    label="Current Password"
                    name="currentPassword"
                    value={profileData.currentPassword}
                    onChange={handleProfileChange}
                    margin="normal"
                    required
                  />
                  <TextField
                    fullWidth
                    type="password"
                    label="New Password"
                    name="newPassword"
                    value={profileData.newPassword}
                    onChange={handleProfileChange}
                    margin="normal"
                    required
                  />
                  <TextField
                    fullWidth
                    type="password"
                    label="Confirm New Password"
                    name="confirmPassword"
                    value={profileData.confirmPassword}
                    onChange={handleProfileChange}
                    margin="normal"
                    required
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<LockIcon />}
                    sx={{ 
                      mt: 3,
                      background: `linear-gradient(135deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)`,
                      boxShadow: `0px 4px 12px ${alpha(theme.palette.warning.main, 0.3)}`,
                      transition: TRANSITIONS.MEDIUM,
                      '&:hover': {
                        background: `linear-gradient(135deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)`,
                        boxShadow: `0px 8px 20px ${alpha(theme.palette.warning.main, 0.4)}`,
                        transform: 'translateY(-2px)',
                      },
                    }}
                    fullWidth
                  >
                    Change Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <SecurityIcon sx={{ color: 'success.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    Security Settings
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.twoFactorAuth}
                      onChange={handleSystemChange}
                      name="twoFactorAuth"
                    />
                  }
                  label="Enable Two-Factor Authentication"
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                  Add an extra layer of security to your account
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.autoLogout}
                      onChange={handleSystemChange}
                      name="autoLogout"
                    />
                  }
                  label="Auto-logout on Inactivity"
                />
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveSystemSettings}
                  sx={{ 
                    mt: 3,
                    background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                    boxShadow: `0px 4px 12px ${alpha(theme.palette.success.main, 0.3)}`,
                    transition: TRANSITIONS.MEDIUM,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                      boxShadow: `0px 8px 20px ${alpha(theme.palette.success.main, 0.4)}`,
                      transform: 'translateY(-2px)',
                    },
                  }}
                  fullWidth
                >
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Notifications Tab */}
      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <NotificationsIcon sx={{ color: 'info.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    Notification Preferences
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifications.emailNotifications}
                        onChange={handleNotificationChange}
                        name="emailNotifications"
                      />
                    }
                    label="Email Notifications"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifications.riskAlerts}
                        onChange={handleNotificationChange}
                        name="riskAlerts"
                      />
                    }
                    label="High Risk Alerts"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifications.treatmentReminders}
                        onChange={handleNotificationChange}
                        name="treatmentReminders"
                      />
                    }
                    label="Treatment Due Date Reminders"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifications.weeklyReports}
                        onChange={handleNotificationChange}
                        name="weeklyReports"
                      />
                    }
                    label="Weekly Summary Reports"
                  />
                </Box>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveNotifications}
                  sx={{ 
                    mt: 3,
                    background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
                    boxShadow: `0px 4px 12px ${alpha(theme.palette.info.main, 0.3)}`,
                    transition: TRANSITIONS.MEDIUM,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
                      boxShadow: `0px 8px 20px ${alpha(theme.palette.info.main, 0.4)}`,
                      transform: 'translateY(-2px)',
                    },
                  }}
                  fullWidth
                >
                  Save Notification Preferences
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Appearance Tab */}
      {activeTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  {mode === 'dark' ? 
                    <Brightness7Icon sx={{ color: 'warning.main', fontSize: 24 }} /> :
                    <Brightness4Icon sx={{ color: 'info.main', fontSize: 24 }} />
                  }
                  <Typography variant="h6" fontWeight={600}>
                    Theme Mode
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={mode === 'dark'}
                      onChange={toggleTheme}
                      color="primary"
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
                      <Typography>
                        {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                      </Typography>
                    </Box>
                  }
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                  Toggle between light and dark theme
                </Typography>

                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => setMessage({ type: 'success', text: 'Theme preference saved!' })}
                  sx={{ 
                    mt: 2,
                    background: mode === 'dark' ? 
                      `linear-gradient(135deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)` :
                      `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
                    boxShadow: mode === 'dark' ? 
                      `0px 4px 12px ${alpha(theme.palette.warning.main, 0.3)}` : 
                      `0px 4px 12px ${alpha(theme.palette.info.main, 0.3)}`,
                    transition: TRANSITIONS.MEDIUM,
                    '&:hover': {
                      background: mode === 'dark' ? 
                        `linear-gradient(135deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)` :
                        `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
                      boxShadow: mode === 'dark' ? 
                        `0px 8px 20px ${alpha(theme.palette.warning.main, 0.4)}` :
                        `0px 8px 20px ${alpha(theme.palette.info.main, 0.4)}`,
                      transform: 'translateY(-2px)',
                    },
                  }}
                  fullWidth
                >
                  Save Theme Preferences
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <PaletteIcon sx={{ color: 'secondary.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    Color Theme
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Choose a color theme for the application
                </Typography>

                <Grid container spacing={2}>
                  {[
                    { name: 'default', label: 'Default', primary: '#6366f1', secondary: '#8b5cf6' },
                    { name: 'blue', label: 'Ocean Blue', primary: '#2196f3', secondary: '#03a9f4' },
                    { name: 'green', label: 'Forest Green', primary: '#4caf50', secondary: '#8bc34a' },
                    { name: 'purple', label: 'Royal Purple', primary: '#9c27b0', secondary: '#673ab7' },
                    { name: 'orange', label: 'Sunset Orange', primary: '#ff9800', secondary: '#ff5722' },
                    { name: 'red', label: 'Ruby Red', primary: '#f44336', secondary: '#e91e63' },
                  ].map((theme) => (
                    <Grid item xs={6} key={theme.name}>
                      <Paper
                        onClick={() => changeColorTheme(theme.name)}
                        sx={{
                          p: 2,
                          cursor: 'pointer',
                          border: colorTheme === theme.name ? `3px solid ${theme.primary}` : '2px solid',
                          borderColor: colorTheme === theme.name ? theme.primary : 'divider',
                          borderRadius: SIZING.BORDER_RADIUS.MEDIUM / 8,
                          transition: TRANSITIONS.MEDIUM,
                          '&:hover': {
                            borderColor: theme.primary,
                            transform: 'translateY(-4px)',
                            boxShadow: `0px 8px 20px ${theme.primary}33`,
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                          <Box sx={{ 
                            width: 24, 
                            height: 24, 
                            borderRadius: '50%', 
                            background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                            boxShadow: `0px 2px 8px ${theme.primary}4D`,
                          }} />
                        </Box>
                        <Typography variant="body2" fontWeight={600}>
                          {theme.label}
                        </Typography>
                        {colorTheme === theme.name && (
                          <Chip 
                            label="Active" 
                            size="small" 
                            sx={{ 
                              mt: 1,
                              background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                              color: '#fff',
                              fontWeight: 600,
                            }} 
                          />
                        )}
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* System Tab */}
      {activeTab === 4 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <SettingsIcon sx={{ color: 'secondary.main', fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    System Configuration
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <TextField
                  fullWidth
                  type="number"
                  label="Session Timeout (minutes)"
                  name="sessionTimeout"
                  value={systemSettings.sessionTimeout}
                  onChange={handleSystemChange}
                  margin="normal"
                  inputProps={{ min: 5, max: 120 }}
                  helperText="Time before automatic logout due to inactivity"
                />
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveSystemSettings}
                  sx={{ 
                    mt: 3,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    boxShadow: SHADOWS.PRIMARY,
                    transition: TRANSITIONS.MEDIUM,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                      boxShadow: SHADOWS.PRIMARY_HOVER,
                      transform: 'translateY(-2px)',
                    },
                  }}
                  fullWidth
                >
                  Save System Settings
                </Button>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              borderRadius: SIZING.BORDER_RADIUS.CARD / 8,
              boxShadow: SHADOWS.CARD,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
              border: `1px solid ${theme.palette.divider}`,
              transition: TRANSITIONS.MEDIUM,
              '&:hover': {
                boxShadow: SHADOWS.CARD_HOVER,
                transform: 'translateY(-4px)',
              },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <InfoIcon sx={{ color: theme.palette.info.main, fontSize: 24 }} />
                  <Typography variant="h6" fontWeight={600}>
                    About
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: 'divider' }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: SIZING.BORDER_RADIUS.SMALL / 8, 
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                  }}>
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                      Application
                    </Typography>
                    <Typography variant="body1" fontWeight={700} sx={{ 
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}>
                      GRC System
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: SIZING.BORDER_RADIUS.SMALL / 8, 
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                  }}>
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                      Version
                    </Typography>
                    <Typography variant="body1" fontWeight={700}>
                      1.0.0
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: SIZING.BORDER_RADIUS.SMALL / 8, 
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                  }}>
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                      API Version
                    </Typography>
                    <Typography variant="body1" fontWeight={700}>
                      1.0
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    mt: 1,
                    p: 2, 
                    borderRadius: SIZING.BORDER_RADIUS.SMALL / 8, 
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    color: theme.palette.primary.contrastText,
                  }}>
                    <Typography variant="body2" fontWeight={600}>
                      📧 Support Contact
                    </Typography>
                    <Typography variant="body1">
                      support@grcsystem.com
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Settings;