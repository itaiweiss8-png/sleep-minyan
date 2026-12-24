@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Installing it now...
  winget install OpenJS.NodeJS.LTS
  echo.
  echo Done. Close this window and double-click run.bat again.
  pause
  exit /b
)
if not exist node_modules (
  echo First run: installing, this takes a minute...
  call npm install
)
call npm start
