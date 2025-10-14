// src/components/common/Sidebar.jsx
import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
  Chip,
  LinearProgress,
  Popover,
  Paper,
  useTheme,
  alpha,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import WarningIcon from '@mui/icons-material/Warning';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ShieldIcon from '@mui/icons-material/Shield';
import FolderIcon from '@mui/icons-material/Folder';
import GroupIcon from '@mui/icons-material/Group';
import BusinessIcon from '@mui/icons-material/Business';
import ReportIcon from '@mui/icons-material/Report';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import HistoryIcon from '@mui/icons-material/History';
import SettingsIcon from '@mui/icons-material/Settings';
import StarIcon from '@mui/icons-material/Star';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SearchIcon from '@mui/icons-material/Search';
import TreatmentIcon from '@mui/icons-material/MedicalServices';
import { useAuth } from '../../hooks/useAuth';

const drawerWidth = 280;

const Sidebar = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasRole } = useAuth();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeSubmenu, setActiveSubmenu] = useState(null);

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
      roles: ['all'],
      badge: null,
      color: 'primary',
    },
    {
      text: 'Context Organization',
      icon: <BusinessIcon />,
      path: null,
      roles: ['Admin', 'RiskManager'],
      badge: null,
      color: 'primary',
      hasSubmenu: true,
      submenu: [
        {
          text: 'Interested Parties',
          icon: <BusinessIcon />,
          path: '/context',
          description: 'Define organizational context',
        },
        {
          text: 'Internal Issues',
          icon: <ReportProblemIcon />,
          path: '/issues/internal',
          description: 'Manage internal organizational issues',
        },
        {
          text: 'External Issues',
          icon: <ReportIcon />,
          path: '/issues/external',
          description: 'Track external factors and issues',
        },
      ],
    },
    {
      text: 'Risk',
      icon: <WarningIcon />,
      path: null,
      roles: ['all'],
      badge: '89',
      color: 'primary',
      hasSubmenu: true,
      submenu: [
        {
          text: 'Risk Identification',
          icon: <SearchIcon />,
          path: '/risks',
          description: 'Identify and catalog potential risks',
        },
        {
          text: 'Risk Assessment',
          icon: <AssessmentIcon />,
          path: '/risk-assessments',
          description: 'Analyze and evaluate identified risks',
        },
        {
          text: 'Risk Treatment',
          icon: <TreatmentIcon />,
          path: '/risk-treatments',
          description: 'Manage and mitigate risks',
        },
      ],
    },
    {
      text: 'Competency Plans',
      icon: <GroupIcon />,
      path: '/competency',
      roles: ['Admin', 'AssetManager'],
      badge: null,
      color: 'primary',
    },
    {
      text: 'ISMS Objectives',
      icon: <FolderIcon />,
      path: '/objectives',
      roles: ['Admin', 'RiskManager'],
      badge: null,
      color: 'primary',
    },
    {
      text: 'Assets',
      icon: <InventoryIcon />,
      path: '/assets',
      roles: ['all'],
      badge: '247',
      color: 'primary',
    },
    // {
    //   text: 'Audit Logs',
    //   icon: <HistoryIcon />,
    //   path: '/audit',
    //   roles: ['Admin', 'Auditor'],
    //   badge: null,
    //   color: 'secondary',
    // },
    // {
    //   text: 'Settings',
    //   icon: <SettingsIcon />,
    //   path: '/settings',
    //   roles: ['Admin'],
    //   badge: null,
    //   color: 'grey',
    // },
  ];

  const filteredMenuItems = menuItems.filter((item) => {
    if (item.roles.includes('all')) return true;
    return item.roles.some((role) => hasRole(role));
  });

  const handleNavigation = (path) => {
    navigate(path);
    handleSubmenuClose();
    if (mobileOpen) {
      onDrawerToggle();
    }
  };

  const handleMenuClick = (event, item) => {
    if (item.hasSubmenu) {
      event.preventDefault();
      if (activeSubmenu?.text === item.text) {
        // Close if same menu is clicked
        handleSubmenuClose();
      } else {
        // Open new submenu
        setAnchorEl(event.currentTarget);
        setActiveSubmenu(item);
      }
    } else if (item.path) {
      handleNavigation(item.path);
    }
  };

  const handleSubmenuClose = () => {
    setAnchorEl(null);
    setActiveSubmenu(null);
  };  const isSubmenuItemActive = (submenuItems, currentPath) => {
    return submenuItems?.some(item => item.path === currentPath);
  };

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'background.default' }}>
      <Toolbar sx={{ minHeight: '70px !important' }} />
      
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2, py: 3 }}>
        <List sx={{ '& .MuiListItem-root': { mb: 0.5 } }}>
          {filteredMenuItems.map((item) => {
            const isActive = item.hasSubmenu 
              ? isSubmenuItemActive(item.submenu, location.pathname)
              : location.pathname === item.path;
            
            return (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  onClick={(e) => handleMenuClick(e, item)}
                  sx={{
                    borderRadius: 2.5,
                    mb: 0.5,
                    px: 2,
                    py: 1.5,
                    transition: 'all 0.2s ease-in-out',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    ...(isActive
                      ? {
                          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                          color: theme.palette.primary.contrastText,
                          boxShadow: `0px 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                          '&:hover': {
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                            transform: 'translateX(4px)',
                          },
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: 4,
                            height: '100%',
                            backgroundColor: theme.palette.primary.contrastText,
                            borderRadius: '0 4px 4px 0',
                          },
                        }
                      : {
                          color: 'text.primary',
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.08),
                            transform: 'translateX(4px)',
                          },
                        }),
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: isActive ? theme.palette.primary.contrastText : `${item.color}.main`,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.875rem',
                    }}
                  />
                  {item.badge && (
                    <Chip
                      label={item.badge}
                      size="small"
                      sx={{
                        height: 24,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        mr: item.hasSubmenu ? 1 : 0,
                        ...(isActive
                          ? {
                              backgroundColor: alpha(theme.palette.primary.contrastText, 0.2),
                              color: theme.palette.primary.contrastText,
                            }
                          : {
                              backgroundColor: `${item.color}.50`,
                              color: `${item.color}.main`,
                            }),
                      }}
                    />
                  )}
                  {item.hasSubmenu && (
                    <ChevronRightIcon
                      sx={{
                        fontSize: 20,
                        color: isActive ? theme.palette.primary.contrastText : 'text.secondary',
                        transition: 'all 0.2s ease-in-out',
                        transform: activeSubmenu?.text === item.text ? 'rotate(90deg)' : 'rotate(0deg)',
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Submenu Popover */}
      <Popover
        open={Boolean(anchorEl && activeSubmenu)}
        anchorEl={anchorEl}
        onClose={handleSubmenuClose}
        anchorOrigin={{
          vertical: 'center',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
        sx={{
          '& .MuiPopover-paper': {
            ml: 1,
            boxShadow: 8,
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
        disableRestoreFocus
        disableEnforceFocus
        disableAutoFocus
      >
        {activeSubmenu && (
          <Paper
            sx={{
              minWidth: 280,
              maxWidth: 320,
              p: 1,
            }}
          >
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                {activeSubmenu.text}
              </Typography>
            </Box>
            <List sx={{ py: 1 }}>
              {activeSubmenu.submenu?.map((subItem) => {
                const isSubActive = location.pathname === subItem.path;
                return (
                  <ListItem key={subItem.text} disablePadding>
                    <ListItemButton
                      onClick={() => handleNavigation(subItem.path)}
                      sx={{
                        borderRadius: 1.5,
                        mx: 1,
                        mb: 0.5,
                        px: 2,
                        py: 1.5,
                        transition: 'all 0.2s ease-in-out',
                        ...(isSubActive
                          ? {
                              backgroundColor: 'primary.main',
                              color: 'primary.contrastText',
                              '&:hover': {
                                backgroundColor: 'primary.dark',
                              },
                            }
                          : {
                              '&:hover': {
                                backgroundColor: 'action.hover',
                              },
                            }),
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 36,
                          color: isSubActive ? 'primary.contrastText' : 'primary.main',
                        }}
                      >
                        {subItem.icon}
                      </ListItemIcon>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          variant="body2"
                          fontWeight={isSubActive ? 600 : 500}
                          sx={{ 
                            color: isSubActive ? 'primary.contrastText' : 'text.primary',
                            lineHeight: 1.2,
                            mb: 0.5,
                          }}
                        >
                          {subItem.text}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: isSubActive ? alpha(theme.palette.primary.contrastText, 0.8) : 'text.secondary',
                            lineHeight: 1.2,
                          }}
                        >
                          {subItem.description}
                        </Typography>
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        )}
      </Popover>

      {/* ISO 27001 Certification Status Card */}
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box
          sx={{
            p: 2.5,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
            border: '2px solid',
            borderColor: 'primary.main',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -20,
              right: -20,
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              opacity: 0.1,
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, position: 'relative' }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0px 4px 12px ${alpha(theme.palette.primary.main, 0.4)}`,
              }}
            >
              <StarIcon sx={{ color: theme.palette.primary.contrastText, fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                ISO 27001:2022
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Certification Progress
              </Typography>
            </Box>
          </Box>
          <Box sx={{ mb: 1.5, position: 'relative' }}>
            <LinearProgress
              variant="determinate"
              value={87}
              sx={{
                height: 8,
                borderRadius: 1,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                '& .MuiLinearProgress-bar': {
                  borderRadius: 1,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                },
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              87%
            </Typography>
            <Typography variant="caption" fontWeight={600} color="text.secondary">
              13 controls pending
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: 'none',
          },
        }}
      >
        {drawer}
      </Drawer>
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.default',
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;