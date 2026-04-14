Write-Host "Testing Empathica API..." -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`n1. Testing Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing
    Write-Host "   Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Message: $($response.Content | ConvertFrom-Json | Select-Object -ExpandProperty message)" -ForegroundColor Green
} catch {
    Write-Host "   Error: $_" -ForegroundColor Red
}

# Test 2: Register User
Write-Host "`n2. Testing User Registration..." -ForegroundColor Yellow
try {
    $body = @{
        name = "Test Student"
        email = "student@university.edu"
        password = "password123"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
        -Method Post `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    Write-Host "   Success! User registered" -ForegroundColor Green
    Write-Host "   User ID: $($response.user.id)" -ForegroundColor Green
    Write-Host "   Token: $($response.token)" -ForegroundColor Green
    
    $token = $response.token
} catch {
    Write-Host "   Error: $_" -ForegroundColor Red
    $token = "mock-jwt-token" # Use mock token if register fails
}

# Test 3: Login
Write-Host "`n3. Testing User Login..." -ForegroundColor Yellow
try {
    $body = @{
        email = "student@university.edu"
        password = "password123"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method Post `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    Write-Host "   Success! User logged in" -ForegroundColor Green
    $token = $response.token
} catch {
    Write-Host "   Using existing token..." -ForegroundColor Yellow
}

# Test 4: Create Reflection with AI Analysis
Write-Host "`n4. Creating Reflections with AI Analysis..." -ForegroundColor Yellow

$reflections = @(
    @{
        text = "I'm feeling really happy today! Finished all my assignments early."
        tags = @("academic", "positive")
    },
    @{
        text = "Stressed about the upcoming exams. Not sure if I'm prepared enough."
        tags = @("academic", "stress")
    },
    @{
        text = "Feeling anxious about the group project presentation tomorrow."
        tags = @("academic", "anxiety")
    },
    @{
        text = "Had a great time with friends at the campus event today!"
        tags = @("social", "positive")
    }
)

foreach ($reflection in $reflections) {
    try {
        $body = $reflection | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/reflections" `
            -Method Post `
            -Body $body `
            -ContentType "application/json" `
            -Headers @{Authorization = "Bearer $token"} `
            -UseBasicParsing
        
        Write-Host "   Created: $($reflection.text.Substring(0, [Math]::Min(40, $reflection.text.Length)))..." -ForegroundColor Green
        Write-Host "     Emotion: $($response.data.emotionLabel) (Score: $($response.data.emotionScore))" -ForegroundColor Gray
    } catch {
        Write-Host "   Error creating reflection: $_" -ForegroundColor Red
    }
}

# Test 5: Get All Reflections
Write-Host "`n5. Getting All Reflections..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/reflections" `
        -Method Get `
        -Headers @{Authorization = "Bearer $token"} `
        -UseBasicParsing
    
    Write-Host "   Total Reflections: $($response.count)" -ForegroundColor Green
    
    if ($response.data) {
        Write-Host "   Recent Reflections:" -ForegroundColor Cyan
        $response.data | Select-Object -First 3 | ForEach-Object {
            Write-Host "     - $($_.text.Substring(0, [Math]::Min(50, $_.text.Length)))..." -ForegroundColor Gray
            Write-Host "       Emotion: $($_.emotionLabel), Date: $($_.date)" -ForegroundColor DarkGray
        }
    }
} catch {
    Write-Host "   Error: $_" -ForegroundColor Red
}

# Test 6: Get Statistics
Write-Host "`n6. Getting Statistics..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/reflections/stats" `
        -Method Get `
        -Headers @{Authorization = "Bearer $token"} `
        -UseBasicParsing
    
    $stats = $response.data
    Write-Host "   Total Reflections: $($stats.totalReflections)" -ForegroundColor Green
    Write-Host "   Emotion Distribution:" -ForegroundColor Cyan
    
    if ($stats.emotionDistribution) {
        $stats.emotionDistribution | ForEach-Object {
            Write-Host "     $($_.id): $($_.count)" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "   Error: $_" -ForegroundColor Red
}

Write-Host "`n=========================" -ForegroundColor Cyan
Write-Host "API Testing Complete!" -ForegroundColor Green
Write-Host "`nAPI Endpoints:" -ForegroundColor Yellow
Write-Host "  Health: http://localhost:5000/api/health"
Write-Host "  Register: POST http://localhost:5000/api/auth/register"
Write-Host "  Login: POST http://localhost:5000/api/auth/login"
Write-Host "  Create Reflection: POST http://localhost:5000/api/reflections"
Write-Host "  Get Reflections: GET http://localhost:5000/api/reflections"
Write-Host "  Get Stats: GET http://localhost:5000/api/reflections/stats"
