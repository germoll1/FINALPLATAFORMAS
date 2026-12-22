@echo off
cd /d "%~dp0"
if exist .local\root.cnf node mysql-local.mjs stop
if errorlevel 1 pause
