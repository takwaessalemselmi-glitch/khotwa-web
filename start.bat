@echo off
cd /d "%~dp0"
if not exist node_modules call npm install --no-audit --no-fund
start "" /min cmd /c "npm run api"
ping -n 4 127.0.0.1 >nul
start http://localhost:3001/index.html