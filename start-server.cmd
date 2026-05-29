@echo off
cd /d "%~dp0"
set "NODE_EXE=C:\Users\PC\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"

if not exist "%NODE_EXE%" (
  echo Bundled Node.js not found:
  echo %NODE_EXE%
  echo.
  echo Please install Node.js or update NODE_EXE in start-server.cmd.
  pause
  exit /b 1
)

echo Starting VOTE server...
echo Admin: http://localhost:3000/admin
echo Press Ctrl+C to stop.
echo.
"%NODE_EXE%" server\index.js
