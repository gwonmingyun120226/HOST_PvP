@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ on the host PC first.
  start "" https://nodejs.org/
  pause
  exit /b 1
)
call npm run online
pause
