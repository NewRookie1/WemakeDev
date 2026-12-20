@echo off
title Swasthara Platform Startup
echo ========================================================
echo Starting Swasthara Global Environment and All Services...
echo ========================================================

cd /d "%~dp0.."

if not exist ".env" (
    echo [WARNING] .env file not found in root! Copying from .env.example...
    copy .env.example .env
    echo [ACTION NEEDED] Fill in real values in .env before continuing.
    pause
)

echo [1/3] Installing Node dependencies across all workspaces...
call npm install

echo [2/3] Starting Python AI Engine in a new window (FastAPI :8000)...
start "Swasthara AI Engine :8000" cmd /k "cd /d %~dp0..\services\ai-engine && python -X utf8 -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

echo [3/3] Starting development servers (Hospital Terminal :3000, AI Chat :3003)...
npm run dev
pause
