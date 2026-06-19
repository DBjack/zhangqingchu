@echo off
cd /d "%~dp0"
call npm run build --prefix apps/api
call pm2 delete zhangqingchu-api 2>nul
call pm2 start ecosystem.config.js
pause
