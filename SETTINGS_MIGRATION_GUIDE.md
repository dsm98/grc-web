# Settings.jsx Color Migration Instructions

Due to the large number of hardcoded color references in Settings.jsx (over 50 instances), here's a complete find & replace guide:

## Step 1: Add theme hook (DONE ✅)
```javascript
const theme = useTheme();
```

## Step 2: Global Find & Replace Patterns

### Replace COLORS.PRIMARY.MAIN
**Find:** `COLORS.PRIMARY.MAIN`  
**Replace with:** `theme.palette.primary.main` OR `'primary.main'` (in sx prop)

### Replace COLORS.PRIMARY.CONTRAST_TEXT
**Find:** `COLORS.PRIMARY.CONTRAST_TEXT`  
**Replace with:** `theme.palette.primary.contrastText` OR `'primary.contrastText'`

### Replace COLORS.SECONDARY.MAIN
**Find:** `COLORS.SECONDARY.MAIN`  
**Replace with:** `theme.palette.secondary.main` OR `'secondary.main'`

### Replace COLORS.GRAY[200]
**Find:** `COLORS.GRAY[200]`  
**Replace with:** `'divider'` (MUI uses divider for borders)

### Replace COLORS.WARNING.MAIN
**Find:** `COLORS.WARNING.MAIN`  
**Replace with:** `'warning.main'`

### Replace COLORS.SUCCESS.MAIN
**Find:** `COLORS.SUCCESS.MAIN`  
**Replace with:** `'success.main'`

### Replace COLORS.ERROR.MAIN
**Find:** `COLORS.ERROR.MAIN`  
**Replace with:** `'error.main'`

### Replace GRADIENTS.PRIMARY
**Find:** `GRADIENTS.PRIMARY`  
**Replace with:** `` `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)` ``

### Replace GRADIENTS.PRIMARY_DARK
**Find:** `GRADIENTS.PRIMARY_DARK`  
**Replace with:** `` `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)` ``

### Replace Hardcoded Hex Colors
**Find:** `'#6366f1'` AND `'#8b5cf6'`  
**Replace with:** Keep only in colorThemes array for the Settings page preview

### Replace Alpha Transparency
**Find:** `` `${COLORS.PRIMARY.MAIN}0A` ``  
**Replace with:** `alpha(theme.palette.primary.main, 0.04)`

**Find:** `` `${COLORS.PRIMARY.MAIN}14` ``  
**Replace with:** `alpha(theme.palette.primary.main, 0.08)`

**Find:** `` `${COLORS.PRIMARY.MAIN}1A` ``  
**Replace with:** `alpha(theme.palette.primary.main, 0.1)`

**Find:** `` `${COLORS.PRIMARY.MAIN}05` ``  
**Replace with:** `alpha(theme.palette.primary.main, 0.02)`

### Replace Shadows with Dynamic Shadows
**Find:** `SHADOWS.PRIMARY`  
**Replace with:** `` `0px 4px 12px ${alpha(theme.palette.primary.main, 0.3)}` ``

**Find:** `SHADOWS.PRIMARY_HOVER`  
**Replace with:** `` `0px 8px 20px ${alpha(theme.palette.primary.main, 0.4)}` ``

**Find:** `SHADOWS.PRIMARY_LARGE`  
**Replace with:** `` `0px 12px 32px ${alpha(theme.palette.primary.main, 0.4)}` ``

## Step 3: Complex Gradient Replacements

### Background gradients for buttons:
```javascript
// BEFORE:
background: GRADIENTS.PRIMARY,
'&:hover': {
  background: GRADIENTS.PRIMARY_DARK,
}

// AFTER:
background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
'&:hover': {
  background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
}
```

### Text gradients:
```javascript
// BEFORE:
background: GRADIENTS.PRIMARY,
backgroundClip: 'text',
WebkitBackgroundClip: 'text',
WebkitTextFillColor: 'transparent',

// AFTER:
background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
backgroundClip: 'text',
WebkitBackgroundClip: 'text',
WebkitTextFillColor: 'transparent',
```

### Light gradients for backgrounds:
```javascript
// BEFORE:
background: `linear-gradient(135deg, ${COLORS.PRIMARY.MAIN}05 0%, ${COLORS.SECONDARY.MAIN}05 100%)`,

// AFTER:
background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
```

## Step 4: Keep These As-Is
- `SHADOWS.CARD` (static)
- `SHADOWS.CARD_HOVER` (static)
- `SHADOWS.SMALL`, `SHADOWS.MEDIUM`, `SHADOWS.LARGE` (static)
- `SIZING.*` (static sizing)
- `TRANSITIONS.*` (static timing)

## Step 5: Color Theme Preview Section
In the Appearance tab, keep the hardcoded colors ONLY for the theme selection preview cards:
```javascript
const colorThemes = [
  { name: 'default', label: 'Default', primary: '#6366f1', secondary: '#8b5cf6' },
  { name: 'blue', label: 'Blue', primary: '#2196f3', secondary: '#03a9f4' },
  // ... etc
];
```

This is needed to SHOW the user what each theme looks like before selecting it.

## Expected Result
After these changes, ALL colors, gradients, shadows, text colors, and background colors in the Settings page will dynamically adapt when the user changes the color theme. The entire page will instantly transform to match the selected blue, green, purple, orange, or red theme!
