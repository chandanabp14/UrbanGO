@echo off
echo Restarting Orchestrator Server...
echo.
echo Please manually:
echo 1. Go to the terminal running orchestrator_server.py
echo 2. Press Ctrl+C to stop it
echo 3. Run: ..\venv\Scripts\Activate.ps1; python orchestrator_server.py
echo.
echo The orchestrator has been running for 7+ hours with old code.
echo Auto-reload may not have picked up the changes.
echo.
pause
