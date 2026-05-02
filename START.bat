@echo off
REM Start the Campus Notifications Microservice
REM This script starts both the backend and frontend servers

echo.
echo ========================================
echo Campus Notifications Microservice
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Starting Backend Server (Port 8080)...
echo.

REM Start backend in a new window
start "Backend - Port 8080" cmd /k "cd notification_app_be && npm start"

timeout /t 3 /nobreak

echo Starting Frontend Server (Port 3000)...
echo.

REM Start frontend in a new window
start "Frontend - Port 3000" cmd /k "cd notification_app_fe && npm start"

timeout /t 3 /nobreak

echo.
echo ========================================
echo Services are starting...
echo ========================================
echo.
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:3000
echo.
echo Please wait 5-10 seconds for both services to fully load,
echo then open http://localhost:3000 in your browser.
echo.
echo Press any key to continue...
pause

REM Open the application in default browser
start http://localhost:3000
