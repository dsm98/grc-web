// src/context/ThemeContext.jsx
import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createAppTheme } from '../theme/theme';

const ThemeContext = createContext();

export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Get theme mode from localStorage or default to 'light'
  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('themeMode');
    return savedMode || 'light';
  });

  // Get color theme from localStorage or default to 'default'
  const [colorTheme, setColorTheme] = useState(() => {
    const savedTheme = localStorage.getItem('colorTheme');
    return savedTheme || 'default';
  });

  // Save to localStorage whenever mode or colorTheme changes
  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem('colorTheme', colorTheme);
  }, [colorTheme]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const changeColorTheme = (newTheme) => {
    setColorTheme(newTheme);
  };

  // Create theme based on current mode and color theme
  const theme = useMemo(() => createAppTheme(mode, colorTheme), [mode, colorTheme]);

  const value = {
    mode,
    colorTheme,
    toggleTheme,
    changeColorTheme,
    setMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
