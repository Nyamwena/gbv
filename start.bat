@echo off
REM GBV Hotline System - Windows Startup Script

echo ========================================
echo   Starting GBV Hotline System
echo ========================================
echo.

REM Check Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed
    pause
    exit /b 1
)

REM Check Node
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed
    pause
    exit /b 1
)

echo Installing dependencies...
echo.

REM Install backend dependencies
echo Installing Python dependencies...
cd backend
pip install -r requirements.txt >nul 2>&1
cd ..

REM Install frontend dependencies
echo Installing Node dependencies...
cd frontend
call npm install >nul 2>&1
cd ..

echo.
echo Dependencies installed
echo.

REM Start backend
echo Starting Backend API Server...
cd backend
start "GBV Backend" cmd /k python app.py
cd ..

REM Wait for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo Starting Frontend React Server...
cd frontend
echo.
echo ========================================
echo   GBV Hotline System is running!
echo ========================================
echo.
echo User Interface: http://localhost:3000
echo API Backend: http://localhost:5000
echo.
echo Admin Login:
echo   Username: admin
echo   Password: admin123
echo.
echo Press Ctrl+C to stop
echo.

npm start

cd ..
