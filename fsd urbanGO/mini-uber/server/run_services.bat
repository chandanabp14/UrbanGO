@echo off
REM This script starts the two backend microservices for the Mini-Uber application.
REM Each service will run in its own separate terminal window.

REM Set the title of the current window for clarity.
TITLE Mini-Uber Service Runner

echo Starting backend services...

REM Start the API Gateway (State Manager) on port 9000
echo Starting API Gateway on port 9000...
start "API Gateway - Port 9000" cmd /k "python api_gateway.py"

REM Wait a moment to allow the first server to initialize before starting the next.
timeout /t 2 >nul

REM Start the Orchestrator Server (The Brain) on port 7001
echo Starting Orchestrator Server on port 7001...
start "Orchestrator - Port 7001" cmd /k "python orchestrator_server.py"

echo All services have been launched in separate windows.
