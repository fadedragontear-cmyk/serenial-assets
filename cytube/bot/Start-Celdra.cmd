@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 or later first.& pause& exit /b 1)
node -e "if(Number(process.versions.node.split('.')[0])<22)process.exit(1)" || (echo Node.js 22 or later required.& pause& exit /b 1)
if not exist node_modules\socket.io-client\package.json call npm install || exit /b 1
if not exist .env copy .env.example .env >nul
call npm test || (pause& exit /b 1)
echo.
echo Local configuration: %CD%\.env
echo 1. Edit config (opens Notepad)
echo 2. Public diagnostics (no login or AI)
echo 3. Login check (requires CONNECT=true and POST=false)
echo 4. Start Celdra (uses your local settings)
choice /c 1234 /n /m "Select: "
if errorlevel 4 goto start
if errorlevel 3 goto login
if errorlevel 2 goto doctor
notepad .env
goto finish
:doctor
call npm run doctor
goto finish
:login
call npm run login-check
goto finish
:start
call npm start
:finish
pause
