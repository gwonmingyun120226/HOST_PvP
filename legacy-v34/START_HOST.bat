@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js LTS is required on the HOST computer only.
  echo Install it from https://nodejs.org/ then run this file again.
  pause
  exit /b 1
)
start "" http://localhost:8080/
echo HOST PvP server: http://localhost:8080/
echo Other players on the same network use this computer's IPv4 address and port 8080.
echo Keep this window open while playing. Ctrl+C stops the server.
ipconfig | findstr /i "IPv4"
node server.js
pause
