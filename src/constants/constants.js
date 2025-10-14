// src/constants/constants.js
// ==================================================================
// CENTRALIZED CONFIGURATION - CHANGE ALL COLORS & STYLING HERE
// ==================================================================

export const COLORS = {
  // Primary Colors
  PRIMARY: {
    MAIN: '#6366f1',
    LIGHT: '#818cf8',
    DARK: '#4f46e5',
    CONTRAST_TEXT: '#fff',
  },
  
  // Secondary Colors
  SECONDARY: {
    MAIN: '#8b5cf6',
    LIGHT: '#a78bfa',
    DARK: '#7c3aed',
    CONTRAST_TEXT: '#fff',
  },
  
  // Success Colors
  SUCCESS: {
    MAIN: '#10b981',
    LIGHT: '#34d399',
    DARK: '#059669',
    50: '#ecfdf5',
  },
  
  // Warning Colors
  WARNING: {
    MAIN: '#f59e0b',
    LIGHT: '#fbbf24',
    DARK: '#d97706',
    MEDIUM: '#eab308', // For medium risk
  },
  
  // Error Colors
  ERROR: {
    MAIN: '#ef4444',
    LIGHT: '#f87171',
    DARK: '#dc2626',
    50: '#fef2f2',
  },
  
  // Info Colors
  INFO: {
    MAIN: '#3b82f6',
    LIGHT: '#60a5fa',
    DARK: '#2563eb',
    CYAN: '#06b6d4', // Alternative info color
  },
  
  // Neutral/Gray Colors
  GRAY: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
  
  // Background Colors
  BACKGROUND: {
    DEFAULT: '#f8fafc',
    PAPER: '#ffffff',
    GRADIENT_START: '#f8fafc',
    GRADIENT_END: '#e2e8f0',
  },
  
  // Text Colors
  TEXT: {
    PRIMARY: '#1e293b',
    SECONDARY: '#64748b',
    DISABLED: '#94a3b8',
  },
};

// Gradient Definitions
export const GRADIENTS = {
  PRIMARY: `linear-gradient(135deg, ${COLORS.PRIMARY.MAIN} 0%, ${COLORS.SECONDARY.MAIN} 100%)`,
  PRIMARY_DARK: `linear-gradient(135deg, ${COLORS.PRIMARY.DARK} 0%, ${COLORS.SECONDARY.DARK} 100%)`,
  SUCCESS: `linear-gradient(135deg, ${COLORS.SUCCESS.LIGHT} 0%, ${COLORS.SUCCESS.MAIN} 100%)`,
  WARNING: `linear-gradient(135deg, ${COLORS.WARNING.LIGHT} 0%, ${COLORS.WARNING.MAIN} 100%)`,
  ERROR: `linear-gradient(135deg, ${COLORS.ERROR.LIGHT} 0%, ${COLORS.ERROR.MAIN} 100%)`,
  INFO: `linear-gradient(135deg, ${COLORS.INFO.LIGHT} 0%, ${COLORS.INFO.MAIN} 100%)`,
  BACKGROUND: `linear-gradient(135deg, ${COLORS.BACKGROUND.GRADIENT_START} 0%, ${COLORS.BACKGROUND.GRADIENT_END} 100%)`,
  SCROLLBAR: `linear-gradient(135deg, ${COLORS.PRIMARY.MAIN} 0%, ${COLORS.SECONDARY.MAIN} 100%)`,
};

// Typography
export const TYPOGRAPHY = {
  FONT_FAMILY: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  FONT_FAMILY_CODE: "'Fira Code', source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace",
  
  H1: {
    SIZE: '2.5rem',
    WEIGHT: 700,
    LINE_HEIGHT: 1.2,
    LETTER_SPACING: '-0.02em',
  },
  H2: {
    SIZE: '2rem',
    WEIGHT: 700,
    LINE_HEIGHT: 1.3,
    LETTER_SPACING: '-0.01em',
  },
  H3: {
    SIZE: '1.75rem',
    WEIGHT: 600,
    LINE_HEIGHT: 1.4,
  },
  H4: {
    SIZE: '1.5rem',
    WEIGHT: 600,
    LINE_HEIGHT: 1.4,
  },
  H5: {
    SIZE: '1.25rem',
    WEIGHT: 600,
    LINE_HEIGHT: 1.5,
  },
  H6: {
    SIZE: '1rem',
    WEIGHT: 600,
    LINE_HEIGHT: 1.6,
  },
  BODY1: {
    SIZE: '1rem',
    LINE_HEIGHT: 1.6,
  },
  BODY2: {
    SIZE: '0.875rem',
    LINE_HEIGHT: 1.5,
  },
  BUTTON: {
    WEIGHT: 600,
    LETTER_SPACING: '0.02em',
    TEXT_TRANSFORM: 'none',
  },
};

// Spacing & Sizing
export const SIZING = {
  BORDER_RADIUS: {
    SMALL: 2,
    MEDIUM: 12,
    LARGE: 16,
    BUTTON: 10,
    CHIP: 8,
    CARD: 16,
    DIALOG: 16,
  },
  
  ICON: {
    SMALL: 16,
    MEDIUM: 20,
    LARGE: 28,
    XLARGE: 40,
  },
  
  AVATAR: {
    SMALL: 32,
    MEDIUM: 40,
    LARGE: 56,
  },
  
  BUTTON_PADDING: '10px 24px',
  CARD_PADDING: '24px',
};

// Shadows
export const SHADOWS = {
  NONE: 'none',
  SMALL: '0px 1px 2px rgba(0, 0, 0, 0.05)',
  MEDIUM: '0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -1px rgba(0, 0, 0, 0.06)',
  LARGE: '0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -2px rgba(0, 0, 0, 0.05)',
  XLARGE: '0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 10px 10px -5px rgba(0, 0, 0, 0.04)',
  CARD: '0px 4px 20px rgba(0, 0, 0, 0.08)',
  CARD_HOVER: '0px 12px 32px rgba(0, 0, 0, 0.15)',
  PRIMARY: '0px 4px 12px rgba(99, 102, 241, 0.3)',
  PRIMARY_HOVER: '0px 8px 20px rgba(99, 102, 241, 0.4)',
  PRIMARY_LARGE: '0px 12px 32px rgba(99, 102, 241, 0.4)',
};

// Transitions
export const TRANSITIONS = {
  FAST: 'all 0.15s ease-in-out',
  MEDIUM: 'all 0.3s ease-in-out',
  SLOW: 'all 0.5s ease-in-out',
  CUBIC: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  TRANSFORM: 'transform 0.3s ease',
  BOX_SHADOW: 'box-shadow 0.3s ease',
};

// Animation Durations
export const ANIMATIONS = {
  FADE_IN: '0.5s ease-out',
  SLIDE_IN: '0.5s ease-out',
  SHIMMER: '1.5s infinite',
  SPIN: '1s ease-in-out infinite',
  PULSE: '2s infinite',
};

// Opacity Values
export const OPACITY = {
  DISABLED: 0.38,
  HOVER: 0.08,
  SELECTED: 0.12,
  FOCUS: 0.12,
  ACTIVATED: 0.24,
};

// Z-Index Layers
export const Z_INDEX = {
  DRAWER: 1200,
  MODAL: 1300,
  SNACKBAR: 1400,
  TOOLTIP: 1500,
};

// Scrollbar
export const SCROLLBAR = {
  WIDTH: 10,
  TRACK_COLOR: COLORS.GRAY[100],
  THUMB_GRADIENT: GRADIENTS.SCROLLBAR,
  THUMB_HOVER_GRADIENT: GRADIENTS.PRIMARY_DARK,
  BORDER_RADIUS: 10,
};

// Risk Distribution Colors (for charts)
export const RISK_COLORS = {
  CRITICAL: COLORS.ERROR.MAIN,
  HIGH: COLORS.WARNING.MAIN,
  MEDIUM: COLORS.WARNING.MEDIUM,
  LOW: COLORS.SUCCESS.MAIN,
};

// Status Colors
export const STATUS_COLORS = {
  ACTIVE: COLORS.SUCCESS.MAIN,
  PENDING: COLORS.WARNING.MAIN,
  COMPLETED: COLORS.INFO.MAIN,
  INACTIVE: COLORS.GRAY[400],
  FAILED: COLORS.ERROR.MAIN,
};

// Frequency Colors (for chips)
export const FREQUENCY_COLORS = {
  DAILY: 'error',
  WEEKLY: 'warning',
  MONTHLY: 'success',
  QUARTERLY: 'info',
  DEFAULT: 'default',
};

// Control Category Colors
export const CONTROL_COLORS = {
  ORGANIZATIONAL: COLORS.PRIMARY.MAIN,
  PEOPLE: COLORS.SECONDARY.MAIN,
  PHYSICAL: COLORS.INFO.CYAN,
  TECHNOLOGICAL: COLORS.SUCCESS.MAIN,
};

// Chart Colors
export const CHART_COLORS = {
  AREA_FILL_OPACITY: 1,
  GRID_COLOR: '#f0f0f0',
  AXIS_COLOR: COLORS.GRAY[400],
  STROKE_WIDTH: 3,
  PIE_INNER_RADIUS: 60,
  PIE_OUTER_RADIUS: 85,
  PIE_PADDING_ANGLE: 5,
};

// Backdrop Filter
export const BACKDROP = {
  BLUR: 'blur(10px)',
  GLASS_BACKGROUND: 'rgba(255, 255, 255, 0.8)',
  GLASS_BORDER: 'rgba(255, 255, 255, 0.3)',
};

// Hover Effects
export const HOVER = {
  LIFT_SMALL: 'translateY(-4px)',
  LIFT_MEDIUM: 'translateY(-8px)',
  SCALE_SMALL: 'scale(1.02)',
  SCALE_MEDIUM: 'scale(1.05)',
};

// Focus Styles
export const FOCUS = {
  OUTLINE_WIDTH: 3,
  OUTLINE_COLOR: COLORS.PRIMARY.MAIN,
  OUTLINE_OFFSET: 2,
  BORDER_RADIUS: SIZING.BORDER_RADIUS.MEDIUM,
};

// Application Info
export const APP_INFO = {
  NAME: 'GRC System',
  VERSION: '1.0.0',
  API_VERSION: '1.0',
  SUPPORT_EMAIL: 'support@grcsystem.com',
};

// Session Settings
export const SESSION = {
  TIMEOUT_MIN: 5,
  TIMEOUT_MAX: 120,
  DEFAULT_TIMEOUT: 30,
};

// Google Fonts Import
export const GOOGLE_FONTS_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap';

// External CDN URLs
export const CDN = {
  CLOUDFLARE: 'https://cdnjs.cloudflare.com',
};

// Export default object with all constants
export default {
  COLORS,
  GRADIENTS,
  TYPOGRAPHY,
  SIZING,
  SHADOWS,
  TRANSITIONS,
  ANIMATIONS,
  OPACITY,
  Z_INDEX,
  SCROLLBAR,
  RISK_COLORS,
  STATUS_COLORS,
  FREQUENCY_COLORS,
  CONTROL_COLORS,
  CHART_COLORS,
  BACKDROP,
  HOVER,
  FOCUS,
  APP_INFO,
  SESSION,
  GOOGLE_FONTS_URL,
  CDN,
};