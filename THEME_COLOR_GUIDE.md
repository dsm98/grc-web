# Complete Theme Color Usage Guide

## ✅ CORRECT: Using Dynamic Theme Colors

When using colors in your components, **ALWAYS** use the theme palette or the `useTheme()` hook to ensure colors adapt to the selected theme.

### Method 1: Direct Theme References in `sx` prop

```jsx
<Box sx={{ 
  color: 'primary.main',                    // ✅ Dynamic
  backgroundColor: 'background.paper',      // ✅ Dynamic
  borderColor: 'divider',                   // ✅ Dynamic
}} />
```

### Method 2: Using `useTheme()` Hook

```jsx
import { useTheme, alpha } from '@mui/material';

const MyComponent = () => {
  const theme = useTheme();
  
  return (
    <Box sx={{
      // Gradients
      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
      
      // Alpha/Transparency
      backgroundColor: alpha(theme.palette.primary.main, 0.1),
      
      // Shadows
      boxShadow: `0px 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
      
      // Text color
      color: theme.palette.primary.contrastText,
    }} />
  );
};
```

### Method 3: Using `useThemeColors()` Custom Hook

```jsx
import { useThemeColors } from '../hooks/useThemeColors';

const MyComponent = () => {
  const colors = useThemeColors();
  
  return (
    <Box sx={{
      background: colors.gradients.primary,
      boxShadow: colors.shadows.primary,
      color: colors.primary.main,
    }} />
  );
};
```

## ❌ INCORRECT: Hardcoded Colors

**NEVER** use these - they won't change with theme:

```jsx
// ❌ BAD - Hardcoded hex colors
<Box sx={{ backgroundColor: '#6366f1' }} />

// ❌ BAD - Hardcoded RGB/RGBA
<Box sx={{ backgroundColor: 'rgba(99, 102, 241, 0.1)' }} />

// ❌ BAD - Importing COLORS constant directly
import { COLORS } from '../constants/constants';
<Box sx={{ backgroundColor: COLORS.PRIMARY.MAIN }} />

// ❌ BAD - Hardcoded gradients
<Box sx={{ 
  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' 
}} />
```

## Theme Palette Structure

```javascript
theme.palette = {
  mode: 'light' | 'dark',
  
  primary: {
    main: '#2196f3',      // Changes with theme!
    light: '#64b5f6',
    dark: '#1976d2',
    contrastText: '#fff'
  },
  
  secondary: {
    main: '#03a9f4',      // Changes with theme!
    light: '#4fc3f7',
    dark: '#0288d1',
    contrastText: '#fff'
  },
  
  success: { main, light, dark },
  warning: { main, light, dark },
  error: { main, light, dark },
  info: { main, light, dark },
  
  background: {
    default: '#f8fafc',
    paper: '#ffffff'
  },
  
  text: {
    primary: '#1e293b',
    secondary: '#64748b',
    disabled: '#94a3b8'
  },
  
  divider: '#e2e8f0',
  grey: { 50, 100, 200, ...900 }
}
```

## Common Patterns

### Gradients
```jsx
// ✅ Primary gradient
background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`

// ✅ Dark primary gradient
background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`

// ✅ Horizontal gradient
background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`
```

### Alpha/Transparency
```jsx
import { alpha } from '@mui/material';

// ✅ Light background (10% opacity)
backgroundColor: alpha(theme.palette.primary.main, 0.1)

// ✅ Medium background (20% opacity)
backgroundColor: alpha(theme.palette.primary.main, 0.2)

// ✅ Hover state (8% opacity)
'&:hover': {
  backgroundColor: alpha(theme.palette.primary.main, 0.08)
}
```

### Shadows
```jsx
// ✅ Primary shadow
boxShadow: `0px 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`

// ✅ Hover shadow
'&:hover': {
  boxShadow: `0px 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`
}

// ✅ Large shadow
boxShadow: `0px 12px 32px ${alpha(theme.palette.primary.main, 0.15)}`
```

### Borders
```jsx
// ✅ Primary border
border: '2px solid',
borderColor: 'primary.main'

// ✅ Divider border
borderTop: '1px solid',
borderColor: 'divider'
```

### Text Colors
```jsx
// ✅ Primary text
color: 'primary.main'

// ✅ Contrast text (for colored backgrounds)
color: 'primary.contrastText'

// ✅ Secondary text
color: 'text.secondary'

// ✅ Regular text
color: 'text.primary'
```

## Complete Component Example

```jsx
import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';

const ThemedCard = () => {
  const theme = useTheme();
  
  return (
    <Box
      sx={{
        p: 3,
        borderRadius: 3,
        
        // ✅ Dynamic gradient background
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
        
        // ✅ Dynamic border
        border: '2px solid',
        borderColor: 'primary.main',
        
        // ✅ Dynamic shadow
        boxShadow: `0px 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
        
        '&:hover': {
          // ✅ Dynamic hover gradient
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.15)} 100%)`,
          
          // ✅ Dynamic hover shadow
          boxShadow: `0px 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
        }
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 2,
          
          // ✅ Dynamic solid gradient
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2,
        }}
      >
        <Typography 
          variant="h6" 
          sx={{ 
            // ✅ Dynamic contrast text
            color: theme.palette.primary.contrastText 
          }}
        >
          Icon
        </Typography>
      </Box>
      
      <Typography 
        variant="h6" 
        sx={{ 
          // ✅ Dynamic primary color for title
          color: 'primary.main',
          fontWeight: 700,
          mb: 1 
        }}
      >
        Card Title
      </Typography>
      
      <Typography 
        variant="body2" 
        sx={{ 
          // ✅ Dynamic secondary text
          color: 'text.secondary' 
        }}
      >
        Card description text that adapts to theme
      </Typography>
    </Box>
  );
};

export default ThemedCard;
```

## Available Color Themes

When user selects a theme in Settings → Appearance:

- **Default (Indigo/Purple)**: Primary: #6366f1, Secondary: #8b5cf6
- **Blue**: Primary: #2196f3, Secondary: #03a9f4
- **Green**: Primary: #4caf50, Secondary: #8bc34a
- **Purple**: Primary: #9c27b0, Secondary: #673ab7
- **Orange**: Primary: #ff9800, Secondary: #ff5722
- **Red**: Primary: #f44336, Secondary: #e91e63

ALL components using the patterns above will automatically adapt to the selected theme!

## Migration Checklist

- [ ] Replace all `#6366f1` with `theme.palette.primary.main` or `'primary.main'`
- [ ] Replace all `#8b5cf6` with `theme.palette.secondary.main` or `'secondary.main'`
- [ ] Replace all hardcoded gradients with `linear-gradient()` using theme colors
- [ ] Replace all `rgba(99, 102, 241, X)` with `alpha(theme.palette.primary.main, X)`
- [ ] Replace all hardcoded shadows with dynamic theme-based shadows
- [ ] Remove `import { COLORS } from '../constants/constants'` where used for theme colors
- [ ] Test with all 6 color themes to verify everything adapts correctly
