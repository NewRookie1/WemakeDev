<#
.SYNOPSIS
 SwasthCare AI Engine - Startup Script for Windows
 Starts the FastAPI backend (:8000) and the static frontend (:8080).

.DESCRIPTION
 Reads the ONE canonical repo-root .env (../../.env from this script).
 The app itself loads that file (app/config.py), so this script must NOT
 create or load a local services/ai-engine/.env doing so previously
 poisoned the process env with placeholder secrets and pointed
 DATABASE_URL at a placeholder host, breaking every DB-backed endpoint.
#>

param(
 [int]$BackendPort = 8000,
 [int]$FrontendPort = 8080,
 [string]$BackendHost = "0.0.0.0",
 [string]$FrontendHost = "0.0.0.0"
)

$ErrorActionPreference = "Stop"

# services/ai-engine -> services -> repo root
$RepoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$RootEnv = Join-Path $RepoRoot ".env"
$RootEnvExample = Join-Path $RepoRoot ".env.example"

Write-Host " Starting SwasthCare AI Engine..." -ForegroundColor Green

if (-not (Test-Path $RootEnv)) {
 Write-Host " Root .env not found at $RootEnv. Copying from .env.example..." -ForegroundColor Yellow
 Copy-Item $RootEnvExample $RootEnv
 Write-Host " Fill in real values in $RootEnv (DATABASE_URL, JWT_SECRET_KEY, SWASTHARA_API_SECRET), then run again." -ForegroundColor Yellow
 exit 1
}
Write-Host " Using root .env: $RootEnv" -ForegroundColor Green
# NOTE: deliberately do NOT load any .env into $env: here app/config.py
# reads the root .env itself, and process-env placeholders would override it.

function Test-PortInUse {
 param([int]$Port)
 $listeners = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
 return $listeners.Port -contains $Port
}

$BackendPID = $null
$FrontendPID = $null

if (Test-PortInUse -Port $BackendPort) {
 Write-Host " Port $BackendPort is already in use. Backend may already be running." -ForegroundColor Yellow
} else {
 Write-Host " Starting FastAPI backend on port $BackendPort (cwd: $PSScriptRoot)..." -ForegroundColor Blue
 $backendProcess = Start-Process python -WorkingDirectory $PSScriptRoot -ArgumentList "-X utf8 -m uvicorn app.main:app --host $BackendHost --port $BackendPort" -PassThru
 $BackendPID = $backendProcess.Id
 Write-Host " Backend started (PID: $BackendPID)" -ForegroundColor Green
}

Write-Host " Waiting for backend to be ready (ML warm-up takes ~10s)..." -ForegroundColor Blue
$ready = $false
for ($i = 1; $i -le 60; $i++) {
 try {
 $response = Invoke-RestMethod -Uri "http://localhost:$BackendPort/health" -Method Get -ErrorAction Stop -TimeoutSec 2
 Write-Host " Backend is ready! status=$($response.status) database=$($response.database)" -ForegroundColor Green
 $ready = $true
 break
 } catch {
 Start-Sleep -Seconds 1
 }
}
if (-not $ready) {
 Write-Host " Backend did not answer on port $BackendPort within 60s check the backend window for errors." -ForegroundColor Red
}

Write-Host " Starting Python HTTP server for frontend on port $FrontendPort..." -ForegroundColor Blue
$StaticDir = Join-Path $PSScriptRoot "static-frontend"
$frontendProcess = Start-Process python -WorkingDirectory $StaticDir -ArgumentList "-X utf8 -m http.server $FrontendPort --bind $FrontendHost" -PassThru
$FrontendPID = $frontendProcess.Id
Write-Host " Frontend started with Python HTTP server (PID: $FrontendPID)" -ForegroundColor Green

Write-Host ""
Write-Host " SwasthCare AI Engine is running!" -ForegroundColor Green
Write-Host " Services:" -ForegroundColor Blue
Write-Host " Backend API: http://localhost:$BackendPort" -ForegroundColor Cyan
Write-Host " Frontend UI: http://localhost:$FrontendPort" -ForegroundColor Cyan
Write-Host " API Docs: http://localhost:$BackendPort/docs (enabled when DEBUG=true in root .env)" -ForegroundColor Cyan
Write-Host " Health Check: http://localhost:$BackendPort/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow

function Cleanup {
 Write-Host "`n Shutting down..." -ForegroundColor Yellow
 if ($BackendPID) { Stop-Process -Id $BackendPID -Force -ErrorAction SilentlyContinue }
 if ($FrontendPID) { Stop-Process -Id $FrontendPID -Force -ErrorAction SilentlyContinue }
 Write-Host " All services stopped" -ForegroundColor Green
}

try {
 while ($true) { Start-Sleep -Seconds 1 }
} finally {
 Cleanup
}
