# Waits until every Swasthara service answers HTTP (this also warms each
# app's first-page compile), then opens all of them TOGETHER in the browser.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File wait_for_services.ps1
$ErrorActionPreference = "SilentlyContinue"

$services = @(
  @{ Name = "Backend";    Url = "http://localhost:8000/health" },
  @{ Name = "Terminal";   Url = "http://localhost:3000/login" },
  @{ Name = "Landing";   Url = "http://localhost:3000/" },
  @{ Name = "Register";   Url = "http://localhost:3000/register" },
  @{ Name = "AI Chat";    Url = "http://localhost:3003/" }
)

$deadline = (Get-Date).AddSeconds(210)
$ready = @{}
Write-Output "Waiting for services (warms each app so first click is fast)..."

while ((Get-Date) -lt $deadline) {
  $allReady = $true
  foreach ($s in $services) {
    if ($ready[$s.Url]) { continue }
    try {
      $r = Invoke-WebRequest -Uri $s.Url -TimeoutSec 5 -UseBasicParsing
      if ($r.StatusCode -lt 500) {
        $ready[$s.Url] = $true
        Write-Output ("  READY  " + $s.Name + " (" + $s.Url + ")")
      } else {
        $allReady = $false
      }
    } catch {
      $allReady = $false
    }
  }
  if ($allReady) { break }
  Start-Sleep -Seconds 3
}

$missing = @($services | Where-Object { -not $ready[$_.Url] })
if ($missing.Count -gt 0) {
  Write-Output ""
  Write-Output "WARNING: these did not answer in time (their windows show the error):"
  foreach ($s in $missing) { Write-Output ("  MISSING  " + $s.Name + " (" + $s.Url + ")") }
}

$openUrls = @($services | Where-Object { $ready[$_.Url] } | Select-Object -ExpandProperty Url)
if ($openUrls.Count -eq 0) {
  Write-Output "Nothing is up - not opening the browser. Check the server windows above."
  exit 1
}

# Prefer Chrome when registered, else the default browser. All tabs open at once.
$chrome = $false
foreach ($hive in @("HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe",
                    "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe")) {
  if (Test-Path $hive) { $chrome = $true }
}
if ($chrome) {
  Start-Process "chrome" -ArgumentList $openUrls
  Write-Output ("Opened " + $openUrls.Count + " pages in Chrome, all at once.")
} else {
  foreach ($u in $openUrls) { Start-Process $u }
  Write-Output ("Opened " + $openUrls.Count + " pages in your default browser, all at once.")
}
