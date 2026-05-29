$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$nodeExe = "C:\Users\PC\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"

if (-not (Test-Path $nodeExe)) {
  Write-Host "Bundled Node.js not found:" -ForegroundColor Red
  Write-Host $nodeExe
  Write-Host "Please install Node.js or update start-server.ps1."
  exit 1
}

Write-Host "Starting VOTE server..." -ForegroundColor Green
Write-Host "Admin: http://localhost:3000/admin"
Write-Host "Press Ctrl+C to stop."
Write-Host ""
& $nodeExe server/index.js
