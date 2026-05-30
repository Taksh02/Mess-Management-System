@echo off
title Mess Management System
setlocal

cd /d "%~dp0"

echo Starting Backend...
start "Backend" cmd /k "cd /d "%~dp0backend" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload"

timeout /t 4 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 6 /nobreak >nul

echo Opening Browser...
start http://localhost:5173

echo Project Running Successfully
pause