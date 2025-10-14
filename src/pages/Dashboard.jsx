// src/pages/ModernDashboard.jsx
import React, { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  IconButton,
  Paper,
  Container,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Inventory as InventoryIcon,
  Warning as WarningIcon,
  Assignment as AssignmentIcon,
  Security as SecurityIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  ArrowForward as ArrowForwardIcon,
  Dashboard as DashboardIcon,
  Assessment as AssessmentIcon,
  Shield as ShieldIcon,
} from '@mui/icons-material';
import { COLORS, GRADIENTS, SIZING, SHADOWS, TRANSITIONS, BACKDROP } from '../constants/constants';

const ModernDashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Stats data
  const stats = {
    totalAssets: 247,
    totalRisks: 89,
    pendingTreatments: 34,
    complianceScore: 87,
    highRisks: 12,
  };

  // Quick actions - using constants
  const quickActions = [
    {
      icon: <AddIcon />,
      label: 'New Risk',
      color: COLORS.ERROR.MAIN,
      bgColor: `${COLORS.ERROR.MAIN}1A`,
      path: '/risks',
    },
    {
      icon: <InventoryIcon />,
      label: 'Add Asset',
      color: COLORS.PRIMARY.MAIN,
      bgColor: `${COLORS.PRIMARY.MAIN}1A`,
      path: '/assets',
    },
    {
      icon: <AssessmentIcon />,
      label: 'Assessment',
      color: COLORS.SECONDARY.MAIN,
      bgColor: `${COLORS.SECONDARY.MAIN}1A`,
      path: '/risk-assessments',
    },
    {
      icon: <ShieldIcon />,
      label: 'Treatment',
      color: COLORS.SUCCESS.MAIN,
      bgColor: `${COLORS.SUCCESS.MAIN}1A`,
      path: '/risk-treatments',
    },
  ];

  // Stat cards - using constants
  const statCards = [
    {
      title: 'Total Assets',
      value: stats.totalAssets,
      icon: <InventoryIcon />,
      gradient: GRADIENTS.PRIMARY,
      trend: '+8.2%',
      subtitle: 'Across all categories',
    },
    {
      title: 'Active Risks',
      value: stats.totalRisks,
      icon: <WarningIcon />,
      gradient: GRADIENTS.WARNING,
      trend: '-5.3%',
      subtitle: `${stats.highRisks} high priority`,
    },
    {
      title: 'Pending Actions',
      value: stats.pendingTreatments,
      icon: <AssignmentIcon />,
      gradient: GRADIENTS.ERROR,
      trend: '+12.5%',
      subtitle: 'Risk treatments due',
    },
    {
      title: 'Compliance Score',
      value: `${stats.complianceScore}%`,
      icon: <SecurityIcon />,
      gradient: GRADIENTS.SUCCESS,
      trend: '+3.8%',
      subtitle: 'ISO 27001:2022',
    },
  ];

  // Recent activities
  const recentActivities = [
    { id: 1, title: 'Risk Assessment Completed', user: 'John Doe', time: '2h ago', type: 'success' },
    { id: 2, title: 'New Asset Registered', user: 'Jane Smith', time: '4h ago', type: 'info' },
    { id: 3, title: 'Treatment Plan Approved', user: 'Mike Johnson', time: '6h ago', type: 'success' },
    { id: 4, title: 'Control Implementation', user: 'Sarah Williams', time: '8h ago', type: 'warning' },
  ];

  // ISO Controls
  const controls = [
    { id: 'A.5', name: 'Information Security Policies', progress: 100 },
    { id: 'A.6', name: 'Organization Security', progress: 85 },
    { id: 'A.7', name: 'Human Resource Security', progress: 100 },
    { id: 'A.8', name: 'Asset Management', progress: 78 },
    { id: 'A.9', name: 'Access Control', progress: 95 },
  ];

  return (
    <Box sx={{ backgroundColor: COLORS.BACKGROUND.DEFAULT, minHeight: '100vh', pb: 6 }}>
      {/* Hero Section - using constants for gradient */}
      <Box
        sx={{
          background: GRADIENTS.PRIMARY,
          pt: 6,
          pb: 12,
          px: 3,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)',
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          {/* Welcome Header */}
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
              <Box
                sx={{
                  width: SIZING.AVATAR.LARGE,
                  height: SIZING.AVATAR.LARGE,
                  borderRadius: SIZING.BORDER_RADIUS.MEDIUM / 4,
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: BACKDROP.BLUR,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: SHADOWS.PRIMARY,
                }}
              >
                <DashboardIcon sx={{ color: 'white', fontSize: SIZING.ICON.LARGE + 4 }} />
              </Box>
            </Box>
            <Typography
              variant="h3"
              sx={{
                color: 'white',
                fontWeight: 800,
                mb: 1,
                textShadow: '0 2px 4px rgba(0,0,0,0.1)',
              }}
            >
              Welcome Back, Admin
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '1.1rem',
              }}
            >
              Your ISO 27001 compliance overview
            </Typography>
          </Box>

          {/* Centered Search Bar */}
          <Box sx={{ maxWidth: 700, mx: 'auto', mb: 4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 0.5,
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                background: 'white',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              }}
            >
              <TextField
                fullWidth
                placeholder="Search assets, risks, controls, treatments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: COLORS.PRIMARY.MAIN, fontSize: SIZING.ICON.LARGE, ml: 1 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <Button
                      variant="contained"
                      sx={{
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                        px: 4,
                        py: 1.5,
                        background: GRADIENTS.PRIMARY,
                        boxShadow: 'none',
                        '&:hover': {
                          background: GRADIENTS.PRIMARY_DARK,
                          boxShadow: 'none',
                        },
                      }}
                    >
                      Search
                    </Button>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    border: 'none',
                    '& fieldset': { border: 'none' },
                    fontSize: '1rem',
                  },
                }}
              />
            </Paper>
          </Box>

          {/* Quick Actions */}
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                textAlign: 'center',
                mb: 2,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontSize: '0.75rem',
              }}
            >
              Quick Actions
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              {quickActions.map((action, index) => (
                <Grid item key={index}>
                  <Button
                    variant="contained"
                    startIcon={action.icon}
                    sx={{
                      background: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: BACKDROP.BLUR,
                      color: action.color,
                      px: 3,
                      py: 1.5,
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      fontWeight: 600,
                      textTransform: 'none',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      boxShadow: SHADOWS.PRIMARY,
                      transition: TRANSITIONS.MEDIUM,
                      '&:hover': {
                        background: 'white',
                        transform: 'translateY(-4px)',
                        boxShadow: SHADOWS.PRIMARY_LARGE,
                      },
                      '& .MuiButton-startIcon': {
                        backgroundColor: action.bgColor,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        p: 0.75,
                        mr: 1,
                      },
                    }}
                  >
                    {action.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ mt: -6, position: 'relative', zIndex: 2 }}>
        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statCards.map((card, index) => (
            <Grid item xs={12} sm={6} lg={3} key={index} size={3}>
              <Card
                sx={{
                  borderRadius: SIZING.BORDER_RADIUS.LARGE,
                  background: card.gradient,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: TRANSITIONS.MEDIUM,
                  boxShadow: SHADOWS.CARD,
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: SHADOWS.PRIMARY_LARGE,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                        background: 'rgba(255, 255, 255, 0.2)',
                        backdropFilter: BACKDROP.BLUR,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {React.cloneElement(card.icon, { sx: { fontSize: SIZING.ICON.LARGE + 4 } })}
                    </Box>
                    <Chip
                      label={card.trend}
                      size="small"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        fontWeight: 700,
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                      }}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      fontSize: '0.813rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {card.title}
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5 }}>
                    {card.value}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.85 }}>
                    {card.subtitle}
                  </Typography>
                </CardContent>
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: -30,
                    right: -30,
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                  }}
                />
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* ISO Controls and Recent Activity */}
        <Grid container spacing={3}>
          {/* ISO 27001 Controls */}
          <Grid item xs={12} lg={12} md={12} size={6}>
            <Card
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                boxShadow: SHADOWS.CARD,
                border: '1px solid',
                borderColor: COLORS.GRAY[200],
              }}
            >
              <CardContent sx={{ p: 6 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      ISO 27001:2022 Controls
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Annex A implementation progress
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      borderWidth: 2,
                      '&:hover': { borderWidth: 2 },
                    }}
                  >
                    View All
                  </Button>
                </Box>
                <Box>
                  {controls.map((control) => (
                    <Box
                      key={control.id}
                      sx={{
                        p: 2.5,
                        mb: 2,
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                        backgroundColor: COLORS.GRAY[50],
                        transition: TRANSITIONS.MEDIUM,
                        '&:hover': {
                          backgroundColor: COLORS.GRAY[100],
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Chip
                            label={control.id}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              background: GRADIENTS.PRIMARY,
                              color: 'white',
                            }}
                          />
                          <Typography variant="body2" fontWeight={600}>
                            {control.name}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="h6" fontWeight={700} color={COLORS.PRIMARY.MAIN}>
                            {control.progress}%
                          </Typography>
                          {control.progress === 100 && (
                            <CheckCircleIcon sx={{ color: COLORS.SUCCESS.MAIN, fontSize: 20 }} />
                          )}
                        </Box>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={control.progress}
                        sx={{
                          height: 10,
                          borderRadius: SIZING.BORDER_RADIUS.SMALL,
                          backgroundColor: COLORS.GRAY[200],
                          '& .MuiLinearProgress-bar': {
                            borderRadius: SIZING.BORDER_RADIUS.SMALL,
                            background:
                              control.progress === 100
                                ? GRADIENTS.SUCCESS
                                : GRADIENTS.PRIMARY,
                          },
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activity */}
          <Grid item xs={12} lg={12} md={12} size={6}>
            <Card
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                boxShadow: SHADOWS.CARD,
                border: '1px solid',
                borderColor: COLORS.GRAY[200],
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Recent Activity
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Latest system updates
                  </Typography>
                </Box>
                <Box>
                  {recentActivities.map((activity) => (
                    <Box
                      key={activity.id}
                      sx={{
                        display: 'flex',
                        gap: 2,
                        p: 2,
                        mb: 2,
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                        backgroundColor: COLORS.GRAY[50],
                        transition: TRANSITIONS.MEDIUM,
                        '&:hover': {
                          backgroundColor: COLORS.GRAY[100],
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <Avatar
                        sx={{
                          width: SIZING.AVATAR.MEDIUM + 8,
                          height: SIZING.AVATAR.MEDIUM + 8,
                          background: GRADIENTS.PRIMARY,
                          fontWeight: 700,
                        }}
                      >
                        {activity.user.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>
                          {activity.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {activity.user} • {activity.time}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor:
                            activity.type === 'success'
                              ? COLORS.SUCCESS.MAIN
                              : activity.type === 'warning'
                              ? COLORS.WARNING.MAIN
                              : COLORS.INFO.MAIN,
                          mt: 1,
                        }}
                      />
                    </Box>
                  ))}
                </Box>
                <Button
                  fullWidth
                  variant="text"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    mt: 2,
                    fontWeight: 600,
                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                  }}
                >
                  View All Activity
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default ModernDashboard;