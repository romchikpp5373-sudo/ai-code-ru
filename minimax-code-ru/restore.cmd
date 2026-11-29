@echo off
chcp 65001 >nul
cd /d "%~dp0"
taskkill /IM "MiniMax Code.exe" /F >nul 2>nul
timeout /t 2 >nul
set "RES=%LOCALAPPDATA%\Programs\MiniMax Code\resources"
if exist "%RES%\app" rmdir /s /q "%RES%\app"
if exist "%RES%\app.asar.original" ren "%RES%\app.asar.original" app.asar
echo Оригинальные файлы MiniMax Code восстановлены.
pause
