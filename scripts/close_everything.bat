@echo off
REM Swasthara Platform - stop EVERYTHING (ports 3000, 3003 + 8000)
REM Kills only the processes listening on Swasthara ports. Nothing else.

echo Stopping Swasthara servers (ports 3000, 3003, 8000)...

powershell -NoProfile -Command "$pids = Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { ($_.LocalPort -eq 3000 -or $_.LocalPort -eq 3003 -or $_.LocalPort -eq 8000) -and $_.State -eq 'Listen' } | Select-Object -ExpandProperty OwningProcess -Unique; if ($pids) { foreach ($p in $pids) { try { Stop-Process -Id $p -Force; Write-Output ('Stopped PID ' + $p) } catch { } } } else { Write-Output 'Nothing running on Swasthara ports.' }"

echo Closing server windows...
for %%T in ("Backend :8000" "Terminal :3000" "AI Chat :3003" "Swasthara Backend" "Swasthara Frontend") do @taskkill /F /FI "WINDOWTITLE eq %%T*" /IM cmd.exe 2>nul >nul

echo.
echo Done. Start again with scripts\start_everything.bat.
pause
