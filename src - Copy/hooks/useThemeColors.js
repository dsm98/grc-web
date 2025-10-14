// src/hooks/useThemeColors.js
import { useTheme } from '@mui/material/styles';

/**
 * Custom hook to get theme colors dynamically
 * This ensures all colors adjust when the color theme changes
 */
export const useThemeColors = () => {
  const theme = useTheme();
  
  return {
    // Primary colors
    primary: {
      main: theme.palette.primary.main,
      light: theme.palette.primary.light,
      dark: theme.palette.primary.dark,
      contrastText: theme.palette.primary.contrastText,
    },
    
    // Secondary colors
    secondary: {
      main: theme.palette.secondary.main,
      light: theme.palette.secondary.light,
      dark: theme.palette.secondary.dark,
      contrastText: theme.palette.secondary.contrastText,
    },
    
    // Gradients (dynamically generated)
    gradients: {
      primary: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
      primaryDark: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
      primaryLight: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
      horizontal: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
    },
    
    // Shadows with primary color
    shadows: {
      primary: `0px 4px 12px ${theme.palette.primary.main}30`,
      primaryHover: `0px 8px 20px ${theme.palette.primary.main}40`,
      primaryLarge: `0px 12px 32px ${theme.palette.primary.main}40`,
    },
    
    // Background variations
    backgrounds: {
      primaryLight: `${theme.palette.primary.main}08`,
      primaryMedium: `${theme.palette.primary.main}15`,
      primaryStrong: `${theme.palette.primary.main}30`,
      secondaryLight: `${theme.palette.secondary.main}08`,
    },
    
    // Status colors (don't change with theme)
    success: theme.palette.success,
    warning: theme.palette.warning,
    error: theme.palette.error,
    info: theme.palette.info,
    
    // System colors
    background: theme.palette.background,
    text: theme.palette.text,
    divider: theme.palette.divider,
    grey: theme.palette.grey,
    
    // Mode
    mode: theme.palette.mode,
    isDark: theme.palette.mode === 'dark',
  };
};

export default useThemeColors;
