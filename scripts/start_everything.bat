@echo off
REM Swasthara Platform - run EVERYTHING at once (terminal :3000 + ai-chat :3003 + backend :8000)
REM Backend :8000 | Terminal (incl. /hub, /hr, /register, /pharmacy, /superadmin) :3000 | AI Chat :3003

cd /d %~dp0..

if not exist services\ai-engine\app\main.py (
    echo ERROR: run from the swasthcare-platform folder.
    pause
    exit /b 1
)
if not exist apps\hospital_terminal\package.json (
    echo ERROR: run from the swasthcare-platform folder.
    pause
    exit /b 1
)
if not exist package.json (
    echo ERROR: root package.json missing - npm install not done.
    pause
    exit /b 1
)

echo ============================================
echo  Swasthara - starting ALL services
echo ============================================
echo.

echo [0/3] Checking backend Python deps ...
python -c "import email_validator" 2>nul || (echo Installing backend deps ... & python -m pip install -r services\ai-engine\requirements.txt)
echo NOTE: Next.js caches are kept for fast warm boots. If a Turbopack
echo junction/panic error ever returns, run scripts\clean_caches.bat once, then start again.
echo.

echo [1/3] AI Engine backend :8000 ...
start "Backend :8000" cmd /k cd /d %~dp0..\services\ai-engine ^& python -X utf8 -m uvicorn app.main:app --host 0.0.0.0 --port 8000
timeout /t 8 /nobreak >nul

echo [2/3] Hospital Terminal (all sections) :3000 ...
start "Terminal :3000" cmd /k cd /d %~dp0..\apps\hospital_terminal ^& npm run dev
timeout /t 5 /nobreak >nul

echo [3/3] AI Chat :3003 ...
start "AI Chat :3003" cmd /k npm run dev --workspace=apps/ai-chat

echo.
echo ============================================
echo  All starting! Entry point: http://localhost:3000/
echo ============================================
echo  Backend    : http://localhost:8000/health
echo  Terminal   : http://localhost:3000  (landing: /, customer: /customer, facility login: /facility/login, register: /register, HR: /hr, pharmacy: /pharmacy, superadmin: /superadmin)
echo  AI Chat    : http://localhost:3003
echo.
echo ============================================
echo  Waiting for every service to answer, warming
echo  each app, then opening all pages TOGETHER...
echo ============================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0wait_for_services.ps1"
echo.
echo  Server windows stay open. Close them (or Ctrl+C) to stop.
echo  If a port is already in use, run scripts\close_everything.bat first.
echo.
pause
