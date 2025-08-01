@echo off
echo Starting Swagosaur Backend...
echo.
echo This will:
echo 1. Kill any existing Node.js processes
echo 2. Start the backend server with automatic port detection
echo 3. Keep the server running
echo.
pause

taskkill /f /im node.exe >nul 2>&1
echo Killed existing Node.js processes

echo Starting server...
node start-server-robust.js

pause 