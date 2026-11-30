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
set "STUDIO_SUPERVISED=1"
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

rem Auto-update from GitHub when opening via Desktop shortcut (skips silently if offline or dirty)
if "%STUDIO_NO_AUTO_UPDATE%"=="1" goto skip_auto_update
if not exist "%~dp0.git" goto skip_auto_update
where git >nul 2>&1
if errorlevel 1 goto skip_auto_update

set "DIRTY_COUNT="
for /f %%d in ('git -c "safe.directory=*" status --porcelain -uno 2^>nul') do set "DIRTY_COUNT=1"
if defined DIRTY_COUNT goto skip_auto_update

echo [Cap nhat] Dang kiem tra ban moi tren GitHub...
git -c "safe.directory=*" fetch origin main --quiet >nul 2>&1
if errorlevel 1 goto skip_auto_update

set "BEHIND_COUNT=0"
for /f %%c in ('git -c "safe.directory=*" rev-list --count HEAD..origin/main 2^>nul') do set "BEHIND_COUNT=%%c"
if "%BEHIND_COUNT%"=="0" goto skip_auto_update
if "%BEHIND_COUNT%"=="" goto skip_auto_update

set "OLD_HEAD="
for /f %%h in ('git -c "safe.directory=*" rev-parse HEAD 2^>nul') do set "OLD_HEAD=%%h"
echo [Cap nhat] Phat hien %BEHIND_COUNT% ban cap nhat moi -^> dang tu dong tai ve...
git -c "safe.directory=*" pull --ff-only origin main
if errorlevel 1 (
  echo [!] Khong the tu dong cap nhat ^(se tiep tuc chay phien ban hien tai^).
  goto skip_auto_update
)
echo [OK] Da cap nhat len phien ban moi nhat!

if defined OLD_HEAD (
  git -c "safe.directory=*" diff --name-only %OLD_HEAD% HEAD 2>nul | findstr /i /r "^package\.json$ ^package-lock\.json$" >nul
  if not errorlevel 1 (
    echo [Cap nhat] Phat hien thu vien moi -^> dang chay npm install...
    call npm install --no-audit --no-fund
  )
)

:skip_auto_update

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

:run_agent
call npm run agent
set "AGENT_EXIT=%ERRORLEVEL%"
if "%AGENT_EXIT%"=="75" (
  echo.
  echo ===============================================================
  echo   [Cap nhat] Dang tu khoi dong lai Local Agent phien ban moi...
  echo ===============================================================
  echo.
  set "STUDIO_AUTO_OPEN=0"
  goto run_agent
)
pause
