# Auto-migrate all files to use dynamic theme colors
# This script replaces hardcoded COLORS and GRADIENTS with theme references

$files = @(
    "c:\Users\diluk\grc-web\src\pages\Settings.jsx",
    "c:\Users\diluk\grc-web\src\pages\Risks.jsx",
    "c:\Users\diluk\grc-web\src\pages\RiskAssessments.jsx",
    "c:\Users\diluk\grc-web\src\pages\RiskTreatments.jsx",
    "c:\Users\diluk\grc-web\src\pages\Objectives.jsx",
    "c:\Users\diluk\grc-web\src\components\dashboard\StatCard.jsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Processing: $file" -ForegroundColor Green
        
        $content = Get-Content $file -Raw
        
        # Simple color replacements (within sx props)
        $content = $content -replace "COLORS\.PRIMARY\.MAIN", "'primary.main'"
        $content = $content -replace "COLORS\.PRIMARY\.CONTRAST_TEXT", "'primary.contrastText'"
        $content = $content -replace "COLORS\.SECONDARY\.MAIN", "'secondary.main'"
        $content = $content -replace "COLORS\.GRAY\[200\]", "'divider'"
        $content = $content -replace "COLORS\.WARNING\.MAIN", "'warning.main'"
        $content = $content -replace "COLORS\.SUCCESS\.MAIN", "'success.main'"
        $content = $content -replace "COLORS\.ERROR\.MAIN", "'error.main'"
        $content = $content -replace "COLORS\.INFO\.MAIN", "'info.main'"
        
        # Save the file
        Set-Content $file -Value $content -NoNewline
        
        Write-Host "✓ Updated: $file" -ForegroundColor Cyan
    } else {
        Write-Host "✗ File not found: $file" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "IMPORTANT: Manual steps required!" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "1. Search for 'GRADIENTS.PRIMARY' and replace with:" -ForegroundColor White
Write-Host "   `linear-gradient(135deg, `${theme.palette.primary.main} 0%, `${theme.palette.secondary.main} 100%)`" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Add 'const theme = useTheme();' to components that don't have it" -ForegroundColor White
Write-Host ""
Write-Host "3. Add 'import { useTheme, alpha } from '@mui/material';' if missing" -ForegroundColor White
Write-Host ""
Write-Host "4. Test all 6 color themes to verify colors change correctly" -ForegroundColor White

Write-Host "`nDone! Check the files and complete manual steps." -ForegroundColor Green
