@echo off
setlocal
if "%~2"=="" (
  echo Usage: validate-gallery-json.bat ^<file^> ^<langs^>
  echo Example: validate-gallery-json.bat gallery.json ru,en,de
  exit /b 2
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0validate-gallery-json.ps1" -File "%~1" -Langs "%~2"
set RC=%ERRORLEVEL%
endlocal & exit /b %RC%