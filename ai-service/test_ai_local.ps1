Write-Host "🤖 Testing Empathica AI Service Locally..." -ForegroundColor Cyan
Write-Host "="*50

# Test 1: Check if service is running
Write-Host "`n🔍 Test 1: Health Check..."
try {
    $health = Invoke-RestMethod -Uri "http://localhost:8000/health" -TimeoutSec 3
    Write-Host "   ✅ AI Service: RUNNING" -ForegroundColor Green
    Write-Host "      Status: $($health.status)" -ForegroundColor Gray
    Write-Host "      Model Loaded: $($health.model_loaded)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ AI Service: NOT RUNNING" -ForegroundColor Red
    Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host "`n💡 TIP: Start the AI service with:" -ForegroundColor Yellow
    Write-Host "   cd ai-service" -ForegroundColor White
    Write-Host "   .\venv\Scripts\activate" -ForegroundColor White
    Write-Host "   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000" -ForegroundColor White
}

# Test 2: Test emotion analysis
Write-Host "`n🔍 Test 2: Emotion Analysis..."
$testTexts = @(
    "I'm feeling really happy about my project grade!",
    "This exam is stressing me out completely.",
    "Feeling anxious about the presentation tomorrow.",
    "Just a normal day, nothing special."
)

foreach ($text in $testTexts) {
    try {
        $analysis = Invoke-RestMethod -Uri "http://localhost:8000/analyze" `
            -Method Post `
            -Body (@{text = $text} | ConvertTo-Json) `
            -ContentType "application/json" `
            -TimeoutSec 3
        
        Write-Host "   Text: '$($text.Substring(0, [Math]::Min(30, $text.Length)))...'" -ForegroundColor White
        Write-Host "   → Emotion: $($analysis.emotion) (Confidence: $([Math]::Round($analysis.confidence, 2)))" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ Analysis failed for: $($text.Substring(0, [Math]::Min(30, $text.Length)))..." -ForegroundColor Red
    }
}

Write-Host "`n" + "="*50
Write-Host "📋 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "1. If AI service is not running, start it in a new terminal" -ForegroundColor White
Write-Host "2. Open http://localhost:8000/docs to see API documentation" -ForegroundColor White
Write-Host "3. Test frontend: http://localhost:3000" -ForegroundColor White
