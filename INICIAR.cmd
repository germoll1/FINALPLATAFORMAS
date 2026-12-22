@echo off
cd /d "%~dp0"
if not exist frontend\dist\index.html goto falta
if not exist backend\.env goto falta
if exist .local\bin\mysqld.exe (
 node mysql-local.mjs
 if errorlevel 1 goto error
)
cd backend
echo Abrir http://127.0.0.1:3001 cuando el servidor este listo.
node src/server.js
if errorlevel 1 goto error
exit /b 0
:falta
echo Ejecutar INSTALAR.cmd primero.
:error
pause
exit /b 1
