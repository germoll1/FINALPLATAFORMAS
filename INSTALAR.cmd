@echo off
cd /d "%~dp0"
cd backend
node src/configure.js
if errorlevel 1 goto error
call npm ci
if errorlevel 1 goto error
call npx prisma generate
if errorlevel 1 goto error
cd ..
if not exist .local\bin\mysqld.exe (
 node descargar-mysql.mjs
 if errorlevel 1 goto error
)
node mysql-local.mjs
if errorlevel 1 goto error
cd backend
call npm run migrar
if errorlevel 1 goto error
call npm run seed
if errorlevel 1 goto error
cd ..\frontend
call npm ci
if errorlevel 1 goto error
call npm run build
if errorlevel 1 goto error
echo Instalacion completa. Ejecutar INICIAR.cmd
pause
exit /b 0
:error
echo No se pudo completar la instalacion. Ver README.TXT
pause
exit /b 1
