@echo off
cd /d "%~dp0"
if not exist "node_modules\vite\package.json" call npm ci
if errorlevel 1 goto failed
call npm run build
if errorlevel 1 goto failed
call npm run preview -- --host 127.0.0.1 --open
if not errorlevel 1 exit /b 0
:failed
pause
exit /b 1
