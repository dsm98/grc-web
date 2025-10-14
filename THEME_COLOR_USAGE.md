# Using Theme Colors - Best Practices 🎨

## The Problem We Solved

Previously, when you changed the color theme, only **buttons** changed colors because other components were using **hardcoded colors** from the `COLORS` constants. Now, **ALL components** dynamically adjust to the selected color theme!

## What's Changed

### ✅ Components That Now Adapt to Theme

All these MUI components now automatically use the selected color theme:

1. **Buttons** - All variants (contained, outlined, text)
2. **Chips** - Background and text colors
3. **Progress Bars** - Linear and Circular
4. **Switches** - Checked state
5. **Checkboxes & Radios** - Selected state
6. **Tabs** - Indicator and selected tab
7. **Text Fields** - Focus state and borders
8. **Cards** - Hover shadows
9. **Badges** - Background colors
10. **Icon Buttons** - Hover states
11. **FABs** - Background gradients
12. **List Items** - Selected and hover states

## How to Use Theme Colors in Your Components

### Method 1: Using the `useThemeColors` Hook (Recommended)

```javascript
import { useThemeColors } from '../hooks/useThemeColors';

function MyComponent() {
  const colors = useThemeColors();
  
  return (
    <Box sx={{ 
      background: colors.gradients.primary,
      boxShadow: colors.shadows.primary,
      color: colors.primary.contrastText,
      '&:hover': {
        background: colors.gradients.primaryDark,
        boxShadow: colors.shadows.primaryHover,
      }
    }}>
      My Themed Component
    </Box>
  );
}
```

### Method 2: Using MUI Theme Hook

```javascript
import { useTheme } from '@mui/material/styles';

function MyComponent() {
  const theme = useTheme();
  
  return (
    <Box sx={{ 
      color: theme.palette.primary.main,
      backgroundColor: `${theme.palette.primary.main}10`,
      borderColor: theme.palette.primary.main,
    }}>
      Content
    </Box>
  );
}
```

### Method 3: Direct Theme Access in `sx` Prop

```javascript
<Box sx={(theme) => ({ 
  color: theme.palette.primary.main,
  backgroundColor: `${theme.palette.primary.main}15`,
  '&:hover': {
    backgroundColor: `${theme.palette.primary.main}30`,
  }
})}>
  Content
</Box>
```

## Available Theme Colors

### Primary & Secondary Colors
```javascript
const colors = useThemeColors();

colors.primary.main          // Main primary color
colors.primary.light         // Light variant
colors.primary.dark          // Dark variant
colors.primary.contrastText  // Text color for primary bg

colors.secondary.main        // Main secondary color
colors.secondary.light       // Light variant
colors.secondary.dark        // Dark variant
```

### Gradients (Auto-generated from theme)
```javascript
colors.gradients.primary       // 135deg gradient
colors.gradients.primaryDark   // Darker gradient
colors.gradients.primaryLight  // Lighter gradient
colors.gradients.horizontal    // 90deg gradient
```

### Shadows (With primary color)
```javascript
colors.shadows.primary         // Standard shadow
colors.shadows.primaryHover    // Hover shadow
colors.shadows.primaryLarge    // Large shadow
```

### Background Variations
```javascript
colors.backgrounds.primaryLight   // 8% opacity
colors.backgrounds.primaryMedium  // 15% opacity
colors.backgrounds.primaryStrong  // 30% opacity
```

## Examples

### Example 1: Themed Card

```javascript
import { useThemeColors } from '../hooks/useThemeColors';

function ThemedCard() {
  const colors = useThemeColors();
  
  return (
    <Card sx={{
      border: `2px solid ${colors.primary.main}`,
      background: colors.gradients.primary,
      '&:hover': {
        boxShadow: colors.shadows.primaryLarge,
      }
    }}>
      <CardContent sx={{ color: colors.primary.contrastText }}>
        This card adapts to the theme!
      </CardContent>
    </Card>
  );
}
```

### Example 2: Themed Icon Box

```javascript
function ThemedIconBox({ icon }) {
  const colors = useThemeColors();
  
  return (
    <Box sx={{
      width: 48,
      height: 48,
      borderRadius: 2,
      background: colors.gradients.primary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: colors.shadows.primary,
    }}>
      {React.cloneElement(icon, { 
        sx: { color: colors.primary.contrastText } 
      })}
    </Box>
  );
}
```

### Example 3: Themed Badge

```javascript
function ThemedBadge({ count }) {
  const colors = useThemeColors();
  
  return (
    <Chip
      label={count}
      size="small"
      sx={{
        background: colors.gradients.primary,
        color: colors.primary.contrastText,
        fontWeight: 700,
        boxShadow: colors.shadows.primary,
      }}
    />
  );
}
```

## ❌ What NOT to Do

### Don't Use Hardcoded Colors from Constants

```javascript
// ❌ BAD - Won't change with theme
import { COLORS } from '../constants/constants';

<Box sx={{ 
  backgroundColor: COLORS.PRIMARY.MAIN  // Always indigo!
}}>
```

### Don't Hardcode Color Values

```javascript
// ❌ BAD - Won't change with theme
<Box sx={{ 
  backgroundColor: '#6366f1'  // Always indigo!
}}>
```

## ✅ What TO Do

### Use Theme Colors

```javascript
// ✅ GOOD - Changes with theme
import { useThemeColors } from '../hooks/useThemeColors';

const colors = useThemeColors();

<Box sx={{ 
  backgroundColor: colors.primary.main  // Adapts to theme!
}}>
```

### Or Use Theme Directly

```javascript
// ✅ GOOD - Changes with theme
<Box sx={(theme) => ({ 
  backgroundColor: theme.palette.primary.main
})}>
```

## When to Use Status Colors (Success, Warning, Error)

Status colors should **NOT** change with the color theme. They stay consistent:

```javascript
// ✅ These are fine to use directly
<Button color="success">Save</Button>
<Alert severity="error">Error message</Alert>
<Chip color="warning" label="Warning" />

// Or in custom components
const colors = useThemeColors();
<Box sx={{ 
  color: colors.success.main,     // Always green
  borderColor: colors.error.main,  // Always red
}}>
```

## Testing Your Components

1. **Go to Settings → Appearance**
2. **Try different color themes**
3. **Verify all components change colors**
4. **Test both light and dark modes**

## Migration Checklist

If you have existing components with hardcoded colors:

- [ ] Replace `COLORS.PRIMARY` with `colors.primary` or `theme.palette.primary`
- [ ] Replace hardcoded gradients with `colors.gradients.primary`
- [ ] Replace hardcoded shadows with `colors.shadows.primary`
- [ ] Replace opacity colors like `rgba(99, 102, 241, 0.1)` with `${colors.primary.main}10`
- [ ] Test in all color themes
- [ ] Test in dark mode

## Summary

🎯 **Key Takeaway**: Always use theme colors through hooks or theme object, never hardcode colors!

This ensures your entire application adapts beautifully when users change their color theme preference.
