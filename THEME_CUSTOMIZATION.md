# Theme System Documentation

## Overview

The GRC Platform now features a comprehensive theme system that allows users to:
- Toggle between **Light** and **Dark** modes
- Choose from **6 different color themes**
- Preferences are saved to localStorage and persist across sessions

## Features

### 1. **Dark/Light Mode Toggle**
- Switch seamlessly between light and dark themes
- Dark mode uses carefully selected colors for optimal readability
- All components automatically adjust to the selected mode

### 2. **Color Themes**
The application supports 6 beautiful color themes:

1. **Default** (Indigo & Purple) - `#6366f1` & `#8b5cf6`
2. **Ocean Blue** - `#2196f3` & `#03a9f4`
3. **Forest Green** - `#4caf50` & `#8bc34a`
4. **Royal Purple** - `#9c27b0` & `#673ab7`
5. **Sunset Orange** - `#ff9800` & `#ff5722`
6. **Ruby Red** - `#f44336` & `#e91e63`

### 3. **Persistent Storage**
- Theme preferences are automatically saved to `localStorage`
- Settings persist across browser sessions
- No need to reconfigure after logging out

## File Structure

```
src/
├── context/
│   └── ThemeContext.jsx          # Theme state management
├── theme/
│   └── theme.js                  # Theme configuration & variants
├── constants/
│   └── constants.js              # Color constants
└── pages/
    └── Settings.jsx              # Theme control UI
```

## Implementation Details

### ThemeContext (`src/context/ThemeContext.jsx`)

Provides theme state and control functions:

```javascript
const { mode, colorTheme, toggleTheme, changeColorTheme, setMode } = useThemeMode();
```

**Available values:**
- `mode`: `'light'` | `'dark'`
- `colorTheme`: `'default'` | `'blue'` | `'green'` | `'purple'` | `'orange'` | `'red'`

**Available functions:**
- `toggleTheme()`: Switch between light and dark mode
- `changeColorTheme(themeName)`: Change the color scheme
- `setMode(mode)`: Directly set the mode

### Theme Configuration (`src/theme/theme.js`)

The `createAppTheme` function generates Material-UI theme based on selected mode and color:

```javascript
export const createAppTheme = (mode = 'light', colorTheme = 'default')
```

**Dark Mode Adjustments:**
- Background: `#0f172a` (default) and `#1e293b` (paper)
- Text: `#f1f5f9` (primary) and `#94a3b8` (secondary)
- Enhanced contrast for better readability

## Usage

### In the Settings Page

Navigate to **Settings → Appearance** to:

1. **Toggle Dark/Light Mode**
   - Use the switch to instantly change between modes
   - Visual indicators show current mode

2. **Select Color Theme**
   - Click on any color theme card
   - See a live preview with gradient circles
   - Active theme is highlighted with a border and "Active" chip

### Programmatically

```javascript
import { useThemeMode } from '../context/ThemeContext';

function MyComponent() {
  const { mode, colorTheme, toggleTheme, changeColorTheme } = useThemeMode();
  
  return (
    <div>
      <p>Current mode: {mode}</p>
      <button onClick={toggleTheme}>Toggle Theme</button>
      <button onClick={() => changeColorTheme('blue')}>
        Use Blue Theme
      </button>
    </div>
  );
}
```

## Adding New Color Themes

To add a new color theme, edit `src/theme/theme.js`:

```javascript
const colorThemes = {
  // ... existing themes
  
  newtheme: {
    primary: {
      MAIN: '#yourcolor',
      LIGHT: '#yourlightcolor',
      DARK: '#yourdarkcolor',
      CONTRAST_TEXT: '#fff',
    },
    secondary: {
      MAIN: '#yoursecondary',
      LIGHT: '#yourlightsecondary',
      DARK: '#yourdarksecondary',
      CONTRAST_TEXT: '#fff',
    },
  },
};
```

Then add it to the Settings page theme selector.

## Component Compatibility

All Material-UI components automatically adapt to theme changes:
- ✅ Buttons (with gradient backgrounds)
- ✅ Cards (with proper shadows and backgrounds)
- ✅ TextFields (with focus states)
- ✅ Drawers & AppBar (no background image in dark mode)
- ✅ Papers & Dialogs (enhanced styling)

## Best Practices

1. **Always use theme colors**: Access colors via `theme.palette` or constants
2. **Test both modes**: Ensure components look good in light and dark mode
3. **Use semantic colors**: Use `primary`, `secondary`, `error`, etc. instead of hardcoded values
4. **Respect user preferences**: Theme automatically loads user's last selection

## Troubleshooting

### Theme not persisting
- Check browser localStorage
- Ensure ThemeContext wraps your app in App.jsx

### Colors not changing
- Verify you're using theme palette colors
- Check if component has custom hardcoded colors

### Dark mode looks broken
- Ensure all Papers/Cards use `backgroundImage: 'none'`
- Check text colors are using theme.palette.text

## Future Enhancements

Potential improvements:
- [ ] System preference detection (auto dark mode at night)
- [ ] Custom color picker for themes
- [ ] More pre-built themes
- [ ] Theme preview before applying
- [ ] Export/import theme settings

## Support

For issues or questions about the theme system:
- Check the Settings → Appearance tab
- Review this documentation
- Contact: support@grcsystem.com
