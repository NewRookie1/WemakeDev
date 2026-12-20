@echo off
REM Swasthara Platform - clear stale Next.js build caches.
REM Only needed if a Turbopack junction/panic error returns.
REM Normal starts keep the cache for fast warm boots - do NOT run this every time.

cd /d %~dp0..

echo Clearing Next.js caches ...
for %%A in (hospital_terminal ai-chat) do @if exist apps\%%A\.next (rmdir /s /q apps\%%A\.next && echo   cleared apps\%%A\.next)
echo.
echo Done. Start again with scripts\start_everything.bat.
pause
