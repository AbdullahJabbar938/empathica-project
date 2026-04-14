Write-Host "🔍 EMPATHICA DIAGNOSTIC" -ForegroundColor Cyan
Write-Host "=" * 60

# Check if React is running
Write-Host "`n1. Checking React server..." -ForegroundColor Yellow
try {
    $react = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✅ React running on http://localhost:3000" -ForegroundColor Green
} catch {
    Write-Host "   ❌ React NOT running on port 3000" -ForegroundColor Red
    Write-Host "   💡 Start it with: cd client && npm start" -ForegroundColor Yellow
}

# Check backend
Write-Host "`n2. Checking backend..." -ForegroundColor Yellow
try {
    $backend = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -TimeoutSec 3
    Write-Host "   ✅ Backend running: $($backend.message)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend NOT running on port 5000" -ForegroundColor Red
}

# Check your App.tsx structure
Write-Host "`n3. Checking App.tsx structure..." -ForegroundColor Yellow
cd "E:\University Of Greater Manchester\Undergraduate Project\Final Year Project\Empahica Testing\empathica-project\client\src"

if (Test-Path "App.tsx") {
    $appContent = Get-Content "App.tsx" -Raw
    $hasRouter = $appContent -match "react-router-dom"
    $hasRoutes = $appContent -match "<Routes>"
    
    if ($hasRouter -and $hasRoutes) {
        Write-Host "   ✅ App.tsx has React Router configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ App.tsx missing router configuration" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ App.tsx not found!" -ForegroundColor Red
}

# Check page files exist
Write-Host "`n4. Checking page files..." -ForegroundColor Yellow
$pages = @("Dashboard.tsx", "history.tsx", "Insights.tsx", "Journal.tsx", "Profile.tsx", "Resources.tsx", "Login.tsx", "Register.tsx")
foreach ($page in $pages) {
    if (Test-Path "pages/$page") {
        Write-Host "   ✅ $page exists" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $page missing" -ForegroundColor Red
    }
}

Write-Host "`n" + "=" * 60
Write-Host "🎯 QUICK FIXES:" -ForegroundColor Magenta
Write-Host "1. Make sure React is running: cd client && npm start" -ForegroundColor White
Write-Host "2. Wait 60 seconds for compilation" -ForegroundColor White
Write-Host "3. Open: http://localhost:3000" -ForegroundColor White
Write-Host "4. Try: http://localhost:3000/dashboard" -ForegroundColor White
Write-Host "5. Or with debug: http://localhost:3000/dashboard?debug=true" -ForegroundColor White
