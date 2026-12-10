@echo off
echo =====================================================================
echo   AdaptLearn AI - Starting Full Ecosystem Stack
echo   Ensure MongoDB is running on 127.0.0.1:27017 before starting.
echo =====================================================================

echo [1/3] Starting FastAPI Explainable ML Service (Port 8000)...
start "AdaptLearn-ML-Service" cmd /k "cd /d %~dp0ml-service && python -m uvicorn main:app --host 127.0.0.1 --port 8000"

timeout /t 3 /nobreak > nul

echo [2/3] Starting Express + MongoDB Backend API (Port 5000)...
start "AdaptLearn-Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak > nul

echo [3/3] Starting Next.js Frontend Application (Port 3000)...
start "AdaptLearn-Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo =====================================================================
echo   All 3 services started!
echo   Frontend Web App : http://localhost:3000
echo   Backend Swagger  : http://localhost:5000/api/docs
echo   FastAPI ML Health: http://localhost:8000/health
echo =====================================================================
pause
