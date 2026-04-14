@echo off
echo ============================================
echo Starting Empathica Development Environment
echo ============================================

echo.
echo 1. Checking MongoDB...
docker start mongo 2>nul
if errorlevel 1 (
    echo Starting MongoDB container...
    docker run -d -p 27017:27017 --name mongo mongo:6
)

echo.
echo 2. Checking Redis...
docker start redis 2>nul
if errorlevel 1 (
    echo Starting Redis container...
    docker run -d -p 6379:6379 --name redis redis:7-alpine
)

echo.
echo 3. Starting Backend API...
start cmd /k "cd api && npm start"

echo Waiting for backend to initialize...
timeout /t 10

echo.
echo 4. Starting Frontend...
start cmd /k "cd client && npm start"

echo.
echo ============================================
echo SERVICES STARTED:
echo Backend API: http://localhost:5000
echo Frontend App: http://localhost:3000
echo MongoDB: localhost:27017
echo Redis: localhost:6379
echo ============================================
echo.
echo Press any key to stop all services...
pause >nul

echo.
echo Stopping services...
docker stop mongo redis
docker rm mongo redis
echo Done!