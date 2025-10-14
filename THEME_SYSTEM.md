# Theme System Documentation

## Overview
This application now features a comprehensive theming system that allows users to customize the appearance with different color themes and light/dark modes.

## Features

### 1. **Color Themes**
The application supports 6 beautiful color themes:
- **Indigo** (Default) - Professional purple-blue gradient
- **Blue** - Modern sky blue gradient
- **Green** - Fresh emerald green gradient
- **Purple** - Vibrant purple gradient
- **Orange** - Energetic orange gradient
- **Red** - Bold red-pink gradient

### 2. **Dark/Light Mode**
Users can toggle between:
- **Light Mode** - Clean, bright interface for daytime use
- **Dark Mode** - Eye-friendly dark interface for low-light environments

### 3. **Persistent Preferences**
All theme preferences are automatically saved to localStorage and persist across sessions.

## How to Use

### For End Users

1. **Navigate to Settings**
   - Click on the Settings menu item (requires Admin role)
   - Go to the "Appearance" tab

2. **Change Theme Mode**
   - Use the Dark Mode toggle to switch between light and dark themes
   - Changes apply immediately

3. **Change Color Theme**
   - Select your preferred color from the available options
   - Preview the theme in the Preview section
   - The new theme applies instantly across all pages

### For Developers

#### Using the Theme in Components

```jsx
import { useTheme } from '../hooks/useTheme';

function MyComponent() {
  const { mode, colorTheme, getGradient, toggleMode, changeColorTheme } = useTheme();
  
  return (
    <Box sx={{
      background: getGradient(),
      color: 'white',
      padding: 3
    }}>
      <Typography>Current mode: {mode}</Typography>
      <Typography>Current theme: {colorTheme}</Typography>
    </Box>
  );
}
```

#### Available Theme Hook Methods

```javascript
const {
  mode,              // 'light' | 'dark'
  colorTheme,        // 'indigo' | 'blue' | 'green' | 'purple' | 'orange' | 'red'
  toggleMode,        // Function to toggle between light/dark
  changeColorTheme,  // Function to change color theme: changeColorTheme('blue')
  getGradient,       // Function to get current theme gradient
  availableThemes    // Array of available theme names
} = useTheme();
```

#### Using MUI Theme

The MUI theme automatically updates based on user preferences:

```jsx
import { useTheme as useMuiTheme } from '@mui/material';

function MyComponent() {
  const theme = useMuiTheme();
  
  return (
    <Box sx={{
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText
    }}>
      Themed Content
    </Box>
  );
}
```

## Theme Structure

### Color Theme Configuration

Each color theme includes:
- Primary color (main, light, dark)
- Secondary color (main, light, dark)
- Gradient string

### Component Overrides

The following MUI components have custom styling:
- **Buttons** - Gradient backgrounds, hover effects
- **Cards** - Rounded corners, shadow effects
- **TextFields** - Custom focus states
- **Chips** - Gradient backgrounds for status colors
- **Tables** - Themed headers
- **Linear Progress** - Gradient progress bars

## File Structure

```
src/
├── context/
│   └── ThemeContext.jsx     # Theme provider with all logic
├── hooks/
│   └── useTheme.js          # Custom hook for theme access
└── pages/
    └── Settings.jsx         # Theme customization UI
```

## Customization Guide

### Adding a New Color Theme

1. Open `src/context/ThemeContext.jsx`
2. Add your theme to the `colorThemes` object:

```javascript
const colorThemes = {
  // ... existing themes
  teal: {
    primary: { main: '#14b8a6', light: '#5eead4', dark: '#0d9488' },
    secondary: { main: '#06b6d4', light: '#67e8f9', dark: '#0891b2' },
    gradient: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)',
  },
};
```

3. Add the gradient helper in Settings.jsx:

```javascript
const getThemeGradient = (theme) => {
  const gradients = {
    // ... existing gradients
    teal: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)',
  };
  return gradients[theme] || gradients.indigo;
};
```

### Modifying Component Styles

Edit the `components` section in `ThemeContext.jsx` to customize MUI component styles:

```javascript
components: {
  MuiButton: {
    styleOverrides: {
      root: {
        // Your custom button styles
      },
    },
  },
}
```

## Best Practices

1. **Always use theme values** instead of hardcoded colors
2. **Use getGradient()** for consistent gradient styling
3. **Test in both light and dark modes** when adding new features
4. **Use semantic color names** (primary, secondary, error, etc.)
5. **Leverage MUI's theme system** for consistency

## Troubleshooting

### Theme not applying
- Check that ThemeProvider wraps your App component
- Verify localStorage permissions in browser

### Colors look incorrect
- Clear localStorage and reset theme preferences
- Check browser console for errors

### Performance issues
- Theme changes are optimized with useMemo
- Avoid creating new theme objects in render

## Future Enhancements

Potential additions to the theme system:
- Custom theme builder
- More color presets
- Font size preferences
- Compact/comfortable density modes
- Export/import theme configurations
- Per-module color overrides

## Support

For issues or questions about the theme system, contact the development team or check the main project README.
