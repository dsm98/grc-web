# Auto-migrate all files to use dynamic theme colors
# This script replaces hardcoded COLORS with theme references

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
        
        # Simple color replacements in sx props
        $content = $content -replace "color: COLORS\.PRIMARY\.MAIN", "color: 'primary.main'"
        $content = $content -replace "color: COLORS\.SECONDARY\.MAIN", "color: 'secondary.main'"
        $content = $content -replace "color: COLORS\.WARNING\.MAIN", "color: 'warning.main'"
        $content = $content -replace "color: COLORS\.SUCCESS\.MAIN", "color: 'success.main'"
        $content = $content -replace "color: COLORS\.ERROR\.MAIN", "color: 'error.main'"
        $content = $content -replace "color: COLORS\.INFO\.MAIN", "color: 'info.main'"
        $content = $content -replace "borderColor: COLORS\.GRAY\[200\]", "borderColor: 'divider'"
        $content = $content -replace "borderColor: COLORS\.PRIMARY\.MAIN", "borderColor: 'primary.main'"
        
        # Save the file
        Set-Content $file -Value $content -NoNewline
        
        Write-Host "Updated: $file" -ForegroundColor Cyan
    } else {
        Write-Host "File not found: $file" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Phase 1 complete! Simple color references updated." -ForegroundColor Green
Write-Host "Next: Update gradients and complex expressions manually." -ForegroundColor Yellow
