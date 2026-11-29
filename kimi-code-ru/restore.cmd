@echo off
chcp 65001 >nul
cd /d "%~dp0"
tasklist /FI "IMAGENAME eq Kimi Code.exe" | find /I "Kimi Code.exe" >nul
if not errorlevel 1 (
  echo Полностью закройте Kimi Code и запустите откат ещё раз.
  pause
  exit /b 1
)
set "ELECTRON_RUN_AS_NODE=1"
"%LOCALAPPDATA%\Programs\Kimi Code\Kimi Code.exe" restore.cjs
pause
