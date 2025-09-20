@echo off
echo ===============================================
echo Nabha Digital Learning Platform
echo Rural Education Innovation
echo ===============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js detected: 
node --version

echo.
echo Installing dependencies...
npm install

if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Starting the server...
echo.
echo Platform will be available at: http://localhost:5000
echo.
echo Demo Credentials:
echo ================
echo Admin:   admin@nabha.edu / admin123
echo Teacher: teacher@nabha.edu / teacher123
echo Student: student@nabha.edu / student123
echo.
echo Press Ctrl+C to stop the server
echo.

npm start

pause
