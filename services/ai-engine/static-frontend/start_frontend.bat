@echo off
REM Swasthara AI Engine - Static Frontend Server
REM Serves the static frontend on http://localhost:8080

echo Starting Swasthara AI Static Frontend Server...
echo.
echo The frontend will be available at: http://localhost:8080
echo Make sure the AI Engine Backend is running on http://localhost:8000
echo.

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python not found in PATH
    echo Please install Python from https://python.org
    pause
    exit /b 1
)

REM Change to the static-frontend directory
cd /d "%~dp0"

echo Starting HTTP server on port 8080...
echo Press Ctrl+C to stop the server
echo.

python -m http.server 8080 --bind 0.0.0.0