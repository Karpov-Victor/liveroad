@echo off
setlocal
set PARTS=6
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0split-gallery-json.ps1" -Parts %PARTS%
endlocal
pause