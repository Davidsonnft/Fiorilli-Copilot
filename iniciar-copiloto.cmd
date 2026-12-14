@echo off
cd /d "%~dp0"
echo Iniciando Fiorilli Copiloto Enxuto (porta 4518)...
node apps/server/src/server.ts
pause
