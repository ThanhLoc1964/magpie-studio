@echo off
chcp 65001 >nul
title Loc Chom Chia Studio - Local Agent (127.0.0.1:4400)
cd /d "%~dp0"

set "TEMP=%~dp0.tmp"
set "TMP=%~dp0.tmp"
set "TMPDIR=%~dp0.tmp"
set "npm_config_cache=%~dp0.cache\npm"
set "PUPPETEER_CACHE_DIR=%~dp0.cache\browser"
set "HF_HOME=%~dp0.cache\huggingface"
set "PYTHONUTF8=1"
if not defined STUDIO_AUTO_OPEN set "STUDIO_AUTO_OPEN=1"

if not exist "%TEMP%" mkdir "%TEMP%" >nul 2>&1
if not exist "%npm_config_cache%" mkdir "%npm_config_cache%" >nul 2>&1

where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo [LOI] May ban chua cai Node.js ^(yeu cau Node.js 20 tro len^).
  echo Hay tai Node.js LTS tai: https://nodejs.org/
  echo Sau khi cai xong, mo lai file start-agent.bat nay!
  echo.
  rundll32.exe url.dll,FileProtocolHandler https://nodejs.org/
  pause
  exit /b 1
)

if not exist "%~dp0node_modules" (
  echo.
  echo ===============================================================
  echo   Lan chay dau tien: Dang cai thu vien ^(luu gon trong thu muc nay^)...
  echo   Vui long cho khoang 1-2 phut...
  echo ===============================================================
  echo.
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [LOI] Cai dat thu vien that bai. Hay kiem tra ket noi mang va thu lai!
    pause
    exit /b 1
  )
)

echo.
echo ===============================================================
echo   Khoi dong Local Agent ^(100%% tai nguyen chay tren may ban^)
echo   Trinh duyet se tu mo va ghep noi 1 cham voi Web Studio!
echo   Giu cua so nay mo trong suot qua trinh su dung.
echo ===============================================================
echo.

call npm run agent
pause
