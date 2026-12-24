@echo off
rem Bam dup file nay de xem thu web tren may. Dong cua so nay de tat.
cd /d "%~dp0"
start "" /min cmd /c "timeout /t 10 >nul & start http://localhost:3000"
where pnpm >nul 2>nul
if %errorlevel%==0 (call pnpm exec next dev) else (call npx next dev)
pause
