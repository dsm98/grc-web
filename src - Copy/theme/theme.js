// src/theme/theme.js
import { createTheme } from '@mui/material/styles';
import { COLORS, TYPOGRAPHY, SIZING, SHADOWS } from '../constants/constants';

const colorThemes = {
  default: { 
    primary: { 
      main: COLORS.PRIMARY.MAIN, 
      light: COLORS.PRIMARY.LIGHT, 
      dark: COLORS.PRIMARY.DARK, 
      contrastText: COLORS.PRIMARY.CONTRAST_TEXT 
    }, 
    secondary: { 
      main: COLORS.SECONDARY.MAIN, 
      light: COLORS.SECONDARY.LIGHT, 
      dark: COLORS.SECONDARY.DARK, 
      contrastText: COLORS.SECONDARY.CONTRAST_TEXT 
    } 
  },
  blue: { 
    primary: { main: '#2196f3', light: '#64b5f6', dark: '#1976d2', contrastText: '#fff' }, 
    secondary: { main: '#03a9f4', light: '#4fc3f7', dark: '#0288d1', contrastText: '#fff' } 
  },
  green: { 
    primary: { main: '#4caf50', light: '#81c784', dark: '#388e3c', contrastText: '#fff' }, 
    secondary: { main: '#8bc34a', light: '#aed581', dark: '#689f38', contrastText: '#fff' } 
  },
  purple: { 
    primary: { main: '#9c27b0', light: '#ba68c8', dark: '#7b1fa2', contrastText: '#fff' }, 
    secondary: { main: '#673ab7', light: '#9575cd', dark: '#512da8', contrastText: '#fff' } 
  },
  orange: { 
    primary: { main: '#ff9800', light: '#ffb74d', dark: '#f57c00', contrastText: '#fff' }, 
    secondary: { main: '#ff5722', light: '#ff8a65', dark: '#e64a19', contrastText: '#fff' } 
  },
  red: { 
    primary: { main: '#f44336', light: '#e57373', dark: '#d32f2f', contrastText: '#fff' }, 
    secondary: { main: '#e91e63', light: '#f06292', dark: '#c2185b', contrastText: '#fff' } 
  },
};

const darkModeColors = { 
  background: { default: '#0f172a', paper: '#1e293b' }, 
  text: { primary: '#f1f5f9', secondary: '#94a3b8' }, 
  divider: '#334155' 
};

export const createAppTheme = (mode = 'light', colorTheme = 'default') => {
  const selectedColors = colorThemes[colorTheme] || colorThemes.default;
  const isDark = mode === 'dark';
  
  return createTheme({ 
    palette: { 
      mode, 
      primary: selectedColors.primary, 
      secondary: selectedColors.secondary, 
      success: { 
        main: COLORS.SUCCESS.MAIN, 
        light: COLORS.SUCCESS.LIGHT, 
        dark: COLORS.SUCCESS.DARK 
      }, 
      warning: { 
        main: COLORS.WARNING.MAIN, 
        light: COLORS.WARNING.LIGHT, 
        dark: COLORS.WARNING.DARK 
      }, 
      error: { 
        main: COLORS.ERROR.MAIN, 
        light: COLORS.ERROR.LIGHT, 
        dark: COLORS.ERROR.DARK 
      }, 
      info: { 
        main: COLORS.INFO.MAIN, 
        light: COLORS.INFO.LIGHT, 
        dark: COLORS.INFO.DARK 
      }, 
      background: isDark ? darkModeColors.background : COLORS.BACKGROUND, 
      text: isDark ? darkModeColors.text : COLORS.TEXT, 
      divider: isDark ? darkModeColors.divider : COLORS.GRAY[200], 
      grey: COLORS.GRAY 
    }, 
    typography: { 
      fontFamily: TYPOGRAPHY.FONT_FAMILY, 
      h1: { 
        fontSize: TYPOGRAPHY.H1.SIZE, 
        fontWeight: TYPOGRAPHY.H1.WEIGHT, 
        lineHeight: TYPOGRAPHY.H1.LINE_HEIGHT, 
        letterSpacing: TYPOGRAPHY.H1.LETTER_SPACING 
      }, 
      h2: { 
        fontSize: TYPOGRAPHY.H2.SIZE, 
        fontWeight: TYPOGRAPHY.H2.WEIGHT, 
        lineHeight: TYPOGRAPHY.H2.LINE_HEIGHT, 
        letterSpacing: TYPOGRAPHY.H2.LETTER_SPACING 
      }, 
      h3: { 
        fontSize: TYPOGRAPHY.H3.SIZE, 
        fontWeight: TYPOGRAPHY.H3.WEIGHT, 
        lineHeight: TYPOGRAPHY.H3.LINE_HEIGHT 
      }, 
      h4: { 
        fontSize: TYPOGRAPHY.H4.SIZE, 
        fontWeight: TYPOGRAPHY.H4.WEIGHT, 
        lineHeight: TYPOGRAPHY.H4.LINE_HEIGHT 
      }, 
      h5: { 
        fontSize: TYPOGRAPHY.H5.SIZE, 
        fontWeight: TYPOGRAPHY.H5.WEIGHT, 
        lineHeight: TYPOGRAPHY.H5.LINE_HEIGHT 
      }, 
      h6: { 
        fontSize: TYPOGRAPHY.H6.SIZE, 
        fontWeight: TYPOGRAPHY.H6.WEIGHT, 
        lineHeight: TYPOGRAPHY.H6.LINE_HEIGHT 
      }, 
      button: { 
        textTransform: TYPOGRAPHY.BUTTON.TEXT_TRANSFORM, 
        fontWeight: TYPOGRAPHY.BUTTON.WEIGHT, 
        letterSpacing: TYPOGRAPHY.BUTTON.LETTER_SPACING 
      }, 
      body1: { 
        fontSize: TYPOGRAPHY.BODY1.SIZE, 
        lineHeight: TYPOGRAPHY.BODY1.LINE_HEIGHT 
      }, 
      body2: { 
        fontSize: TYPOGRAPHY.BODY2.SIZE, 
        lineHeight: TYPOGRAPHY.BODY2.LINE_HEIGHT 
      } 
    }, 
    shape: { 
      borderRadius: SIZING.BORDER_RADIUS.MEDIUM 
    }, 
    shadows: [
      'none',
      `0px 2px 4px ${selectedColors.primary.main}10`,
      `0px 4px 8px ${selectedColors.primary.main}15`,
      `0px 8px 16px ${selectedColors.primary.main}20`,
      SHADOWS.MEDIUM,
      SHADOWS.LARGE,
      SHADOWS.XLARGE,
      `0px 4px 12px ${selectedColors.primary.main}30`,
      `0px 8px 20px ${selectedColors.primary.main}40`,
      SHADOWS.CARD,
      SHADOWS.CARD_HOVER,
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
      '0px 2px 4px rgba(0,0,0,0.1)',
    ],
    components: { 
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: SIZING.BORDER_RADIUS.BUTTON,
            padding: SIZING.BUTTON_PADDING,
            fontSize: '0.95rem',
            fontWeight: TYPOGRAPHY.BUTTON.WEIGHT,
            boxShadow: 'none',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: `0px 4px 12px ${selectedColors.primary.main}40`,
            },
          },
          contained: {
            background: `linear-gradient(135deg, ${selectedColors.primary.main} 0%, ${selectedColors.secondary.main} 100%)`,
            color: selectedColors.primary.contrastText,
            '&:hover': {
              background: `linear-gradient(135deg, ${selectedColors.primary.dark} 0%, ${selectedColors.secondary.dark} 100%)`,
              boxShadow: `0px 8px 20px ${selectedColors.primary.main}50`,
            },
          },
          outlined: {
            borderWidth: 2,
            borderColor: selectedColors.primary.main,
            color: selectedColors.primary.main,
            '&:hover': {
              borderWidth: 2,
              borderColor: selectedColors.primary.dark,
              backgroundColor: isDark ? `${selectedColors.primary.main}10` : `${selectedColors.primary.main}08`,
            },
          },
          text: {
            color: selectedColors.primary.main,
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}08`,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: SIZING.BORDER_RADIUS.CHIP,
            fontWeight: TYPOGRAPHY.BUTTON.WEIGHT,
          },
          filled: {
            backgroundColor: `${selectedColors.primary.main}20`,
            color: selectedColors.primary.main,
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}30`,
            },
          },
          colorPrimary: {
            background: `linear-gradient(135deg, ${selectedColors.primary.main} 0%, ${selectedColors.secondary.main} 100%)`,
            color: selectedColors.primary.contrastText,
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            backgroundColor: `${selectedColors.primary.main}20`,
          },
          bar: {
            borderRadius: 4,
            background: `linear-gradient(90deg, ${selectedColors.primary.main} 0%, ${selectedColors.secondary.main} 100%)`,
          },
        },
      },
      MuiCircularProgress: {
        styleOverrides: {
          root: {
            color: selectedColors.primary.main,
          },
          colorPrimary: {
            color: selectedColors.primary.main,
          },
          colorSecondary: {
            color: selectedColors.secondary.main,
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: selectedColors.primary.main,
              '& + .MuiSwitch-track': {
                backgroundColor: selectedColors.primary.main,
              },
            },
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: selectedColors.primary.main,
            '&.Mui-checked': {
              color: selectedColors.primary.main,
            },
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            color: selectedColors.primary.main,
            '&.Mui-checked': {
              color: selectedColors.primary.main,
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            backgroundColor: selectedColors.primary.main,
            height: 3,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            '&.Mui-selected': {
              color: selectedColors.primary.main,
            },
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}08`,
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: SIZING.BORDER_RADIUS.BUTTON,
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : `${selectedColors.primary.main}04`,
              },
              '&.Mui-focused': {
                backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : '#fff',
                boxShadow: `0 0 0 3px ${selectedColors.primary.main}20`,
              },
              '& fieldset': {
                borderColor: isDark ? darkModeColors.divider : COLORS.GRAY[300],
              },
              '&:hover fieldset': {
                borderColor: selectedColors.primary.light,
              },
              '&.Mui-focused fieldset': {
                borderColor: selectedColors.primary.main,
                borderWidth: 2,
              },
            },
          },
        },
      },
      MuiPaper: { 
        styleOverrides: { 
          root: { 
            backgroundImage: 'none' 
          } 
        } 
      }, 
      MuiCard: { 
        styleOverrides: { 
          root: { 
            backgroundImage: 'none',
            borderRadius: SIZING.BORDER_RADIUS.CARD,
            boxShadow: SHADOWS.CARD,
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              boxShadow: `0px 12px 32px ${selectedColors.primary.main}15`,
              transform: 'translateY(-4px)',
            },
          } 
        } 
      }, 
      MuiDrawer: { 
        styleOverrides: { 
          paper: { 
            backgroundImage: 'none' 
          } 
        } 
      },
      MuiAppBar: { 
        styleOverrides: { 
          root: { 
            backgroundImage: 'none' 
          } 
        } 
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: SIZING.BORDER_RADIUS.DIALOG,
            backgroundImage: 'none',
          },
        },
      },
      MuiBadge: {
        styleOverrides: {
          badge: {
            backgroundColor: selectedColors.primary.main,
            color: selectedColors.primary.contrastText,
          },
          colorPrimary: {
            backgroundColor: selectedColors.primary.main,
          },
          colorSecondary: {
            backgroundColor: selectedColors.secondary.main,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}08`,
            },
          },
          colorPrimary: {
            color: selectedColors.primary.main,
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}15`,
            },
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            boxShadow: `0px 4px 12px ${selectedColors.primary.main}30`,
            '&:hover': {
              boxShadow: `0px 8px 20px ${selectedColors.primary.main}40`,
            },
          },
          primary: {
            background: `linear-gradient(135deg, ${selectedColors.primary.main} 0%, ${selectedColors.secondary.main} 100%)`,
            '&:hover': {
              background: `linear-gradient(135deg, ${selectedColors.primary.dark} 0%, ${selectedColors.secondary.dark} 100%)`,
            },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            '&:hover': {
              backgroundColor: `${selectedColors.primary.main}08`,
            },
            '&.Mui-selected': {
              background: `linear-gradient(135deg, ${selectedColors.primary.main} 0%, ${selectedColors.secondary.main} 100%)`,
              color: selectedColors.primary.contrastText,
              '&:hover': {
                background: `linear-gradient(135deg, ${selectedColors.primary.dark} 0%, ${selectedColors.secondary.dark} 100%)`,
              },
            },
          },
        },
      },
    } 
  });
};

const theme = createAppTheme('light', 'default');
export default theme;
