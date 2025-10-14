# PowerShell script to fix all GRADIENTS and COLORS in Settings.jsx

$settingsFile = "c:\Users\diluk\grc-web\src\pages\Settings.jsx"
$content = Get-Content $settingsFile -Raw

Write-Host "Fixing Settings.jsx..." -ForegroundColor Cyan

# Replace GRADIENTS.WARNING
$gradientWarning = 'linear-gradient(135deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)'
$content = $content -replace 'background:\s*GRADIENTS\.WARNING', "background: ``$gradientWarning``"

# Replace GRADIENTS.SUCCESS
$gradientSuccess = 'linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)'
$content = $content -replace 'background:\s*GRADIENTS\.SUCCESS', "background: ``$gradientSuccess``"

# Replace GRADIENTS.INFO
$gradientInfo = 'linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)'
$content = $content -replace 'background:\s*GRADIENTS\.INFO', "background: ``$gradientInfo``"

# Replace GRADIENTS.PRIMARY
$gradientPrimary = 'linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)'
$content = $content -replace 'background:\s*GRADIENTS\.PRIMARY,', "background: ``$gradientPrimary``,"

# Replace GRADIENTS.PRIMARY_DARK
$gradientPrimaryDark = 'linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)'
$content = $content -replace 'background:\s*GRADIENTS\.PRIMARY_DARK', "background: ``$gradientPrimaryDark``"

# Fix the ternary expression at line 562
$ternaryFix = "mode === 'dark' ? ``$gradientWarning`` : ``$gradientInfo``"
$content = $content -replace "mode === 'dark' \? GRADIENTS\.WARNING : GRADIENTS\.INFO", $ternaryFix

# Replace COLORS.WARNING.MAIN with theme.palette.warning.main
$content = $content -replace '\$\{COLORS\.WARNING\.MAIN\}', '${theme.palette.warning.main}'
$content = $content -replace '\$\{COLORS\.WARNING\.DARK\}', '${theme.palette.warning.dark}'

# Replace COLORS.SUCCESS.MAIN with theme.palette.success.main
$content = $content -replace '\$\{COLORS\.SUCCESS\.MAIN\}', '${theme.palette.success.main}'
$content = $content -replace '\$\{COLORS\.SUCCESS\.DARK\}', '${theme.palette.success.dark}'

# Replace COLORS.INFO.MAIN with theme.palette.info.main
$content = $content -replace '\$\{COLORS\.INFO\.MAIN\}', '${theme.palette.info.main}'
$content = $content -replace '\$\{COLORS\.INFO\.DARK\}', '${theme.palette.info.dark}'
$content = $content -replace 'COLORS\.INFO\.CYAN', 'theme.palette.info.main'

# Replace COLORS.PRIMARY.MAIN with theme.palette.primary.main
$content = $content -replace '\$\{COLORS\.PRIMARY\.MAIN\}', '${theme.palette.primary.main}'
$content = $content -replace 'COLORS\.PRIMARY\.CONTRAST_TEXT', 'theme.palette.primary.contrastText'

# Replace COLORS.SECONDARY.MAIN with theme.palette.secondary.main
$content = $content -replace '\$\{COLORS\.SECONDARY\.MAIN\}', '${theme.palette.secondary.main}'

# Replace COLORS.GRAY[200] with theme.palette.divider
$content = $content -replace 'COLORS\.GRAY\[200\]', 'theme.palette.divider'

# Replace COLORS.BACKGROUND.PAPER with theme.palette.background.paper
$content = $content -replace 'COLORS\.BACKGROUND\.PAPER', 'theme.palette.background.paper'

# Replace COLORS.TEXT.SECONDARY with theme.palette.text.secondary
$content = $content -replace 'COLORS\.TEXT\.SECONDARY', 'theme.palette.text.secondary'

# Write the updated content back
$content | Set-Content $settingsFile -NoNewline

Write-Host "Settings.jsx fixed successfully!" -ForegroundColor Green
Write-Host "All GRADIENTS and COLORS references replaced with dynamic theme values." -ForegroundColor Green
