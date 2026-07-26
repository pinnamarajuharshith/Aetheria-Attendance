@echo off
echo ===================================================
echo   Building Aetheria OS Distro (Alpine Linux)
echo ===================================================

echo [1/3] Building the Frontend...
call npm run build

echo [2/3] Installing Javascript Obfuscator to protect source code...
call npm install -g javascript-obfuscator

echo [3/3] Obfuscating server.js...
:: Backup original
copy server.js server.backup.js
call javascript-obfuscator server.js --output server.js --compact true --self-defending true

echo [4/4] Building the Alpine Linux Docker Image...
call docker build -t aetheria-os:latest .

:: Restore original after docker build is done
move /Y server.backup.js server.js

echo ===================================================
echo   Build Complete!
echo   To run the Virtual Appliance locally, use:
echo   docker run -it -p 3001:3001 aetheria-os:latest
echo ===================================================
pause
