@echo off
title AXKE Dev

echo.
echo  ===================================
echo   AXKE BJJ - Ambiente de Dev
echo  ===================================
echo.

echo  [1/2] Iniciando Backend (porta 8001)...
start "AXKE Backend" cmd /k "cd /d "%~dp0" && python -m uvicorn backend.main:app --port 8001 --reload --log-level info"

timeout /t 2 /nobreak >nul

echo  [2/2] Iniciando Frontend (porta 5173)...
start "AXKE Frontend" cmd /k "cd /d "%~dp0Frontend" && npm run dev"

echo.
echo  Servidores iniciados em janelas separadas.
echo.
echo    Backend:   http://127.0.0.1:8001
echo    Frontend:  http://localhost:5173
echo    Admin:     http://localhost:5173/admin
echo.
echo  Feche as janelas "AXKE Backend" e "AXKE Frontend" para parar.
echo.
pause
