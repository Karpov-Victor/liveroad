@echo off
echo Подсчет тегов в gallery.json
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command "Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force"

echo.
echo Запускаю count_tags.ps1 (режим просмотра)...
set DELETE_LESS_THAN=20


rem Для удаления без запроса добавьте -Remove в конец следующей строки
rem powershell -NoProfile -ExecutionPolicy Bypass -File ".\count_tags.ps1" -DeleteLessThan %DELETE_LESS_THAN% -Remove
powershell -NoProfile -ExecutionPolicy Bypass -File ".\count_tags.ps1" -DeleteLessThan %DELETE_LESS_THAN%

echo.
pause