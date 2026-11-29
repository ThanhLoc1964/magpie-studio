# Loc Chom Chia Studio - 1-Command Windows Installer
# Run in PowerShell:
#   irm https://studio.locchomchia.io.vn/install.ps1 | iex

$ErrorActionPreference = "Stop"

$RepoUrl = "https://github.com/ThanhLoc1964/magpie-studio.git"
$WebUiUrl = "https://studio.locchomchia.io.vn"

function Write-Title($msg) {
  Write-Host ""
  Write-Host "===============================================================" -ForegroundColor Cyan
  Write-Host "  $msg" -ForegroundColor Cyan
  Write-Host "===============================================================" -ForegroundColor Cyan
}

function Write-Step($step, $msg) {
  Write-Host "[$step] $msg" -ForegroundColor Yellow
}

function Write-Ok($msg) {
  Write-Host "  [OK] $msg" -ForegroundColor Green
}

function Write-Warn($msg) {
  Write-Host "  [!] $msg" -ForegroundColor DarkYellow
}

function Refresh-SessionPath {
  $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
  $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
  $env:Path = "$machinePath;$userPath"
}

function Ensure-Tool($cmdName, $label, $wingetId, $downloadUrl) {
  if (Get-Command $cmdName -ErrorAction SilentlyContinue) {
    Write-Ok "$label da san sang."
    return $true
  }
  Write-Warn "Chua tim thay $label tren may."
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    $ans = Read-Host "  Ban co muon tu dong cai $label qua winget ngay bay gio? (Y/n)"
    if ($ans -eq "" -or $ans -match "^[Yy]") {
      Write-Host "  Dang cai $label..." -ForegroundColor Gray
      winget install --id $wingetId -e --accept-package-agreements --accept-source-agreements
      Refresh-SessionPath
      if (Get-Command $cmdName -ErrorAction SilentlyContinue) {
        Write-Ok "Da cai xong $label!"
        return $true
      }
    }
  }
  Write-Host ""
  Write-Host "  Vui long tai & cai $label tai: $downloadUrl" -ForegroundColor Red
  Write-Host "  Sau khi cai xong, dong PowerShell nay, mo lai va chay lai lenh cai!" -ForegroundColor Red
  Start-Process $downloadUrl | Out-Null
  return $false
}

Write-Title "Loc Chom Chia Studio - Cai Dat Local Agent (1 Cham)"

Write-Step "1/5" "Kiem tra cong cu can thiet..."
$hasGit = Ensure-Tool "git" "Git" "Git.Git" "https://git-scm.com/downloads/win"
$hasNode = Ensure-Tool "node" "Node.js (v20+)" "OpenJS.NodeJS.LTS" "https://nodejs.org/"
if (-not ($hasGit -and $hasNode)) {
  exit 1
}

$nodeVerRaw = (node -v).Trim()
$nodeMajor = [int]($nodeVerRaw -replace "^v(\d+).*", '$1')
if ($nodeMajor -lt 18) {
  Write-Warn "Node.js hien tai la $nodeVerRaw (nen dung Node 20 LTS tro len)."
} else {
  Write-Ok "Node.js $nodeVerRaw"
}

$hasAgy = Get-Command agy -ErrorAction SilentlyContinue
if ($hasAgy) {
  Write-Ok "Antigravity CLI (agy) da san sang."
} else {
  Write-Warn "Chua thay Antigravity CLI (agy). Ban van co the mo Studio, nhung hay cai & dang nhap Antigravity de AI tu viet kich ban/ve Video/Poster/Slide."
}

Write-Step "2/5" "Chon thu muc cai dat (uu tien o ngoai o C de tranh day o C)..."
$defaultDir = Join-Path $env:USERPROFILE "LocChomChia-Studio"
foreach ($letter in @("D", "E", "F")) {
  $drive = "${letter}:\"
  if (Test-Path $drive) {
    try {
      $di = New-Object System.IO.DriveInfo($letter)
      if ($di.IsReady -and $di.DriveType -eq "Fixed") {
        $defaultDir = "${letter}:\LocChomChia-Studio"
        break
      }
    } catch {}
  }
}

$chosen = Read-Host "  Thu muc cai dat [Enter de dung: $defaultDir]"
$InstallDir = if ([string]::IsNullOrWhiteSpace($chosen)) { $defaultDir } else { $chosen.Trim().Trim('"') }
Write-Ok "Cai dat vao: $InstallDir"

Write-Step "3/5" "Tai ma nguon Loc Chom Chia Studio..."
# Stop any existing Local Agent listening on port 4400 so updated code loads cleanly
try {
  $conns = Get-NetTCPConnection -LocalPort 4400 -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
    if ($p -and $p.ProcessName -match "^node") {
      Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
      Write-Ok "Da dong Local Agent ban cu (port 4400) de nang cap."
    }
  }
} catch {}

if (Test-Path (Join-Path $InstallDir ".git")) {
  Write-Host "  Thu muc da ton tai -> dang cap nhat phien ban moi nhat..." -ForegroundColor Gray
  Push-Location $InstallDir
  git fetch origin main --quiet
  git pull --ff-only origin main
  if ($LASTEXITCODE -ne 0) {
    Write-Warn "git pull khong the fast-forward (co thay doi cuc bo trong $InstallDir). Hay kiem tra 'git status'."
  }
  Pop-Location
} else {
  $parentDir = Split-Path -Parent $InstallDir
  if ($parentDir -and -not (Test-Path $parentDir)) {
    New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
  }
  git clone $RepoUrl $InstallDir
  if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "  [LOI] Khong the tai repo tu GitHub ($RepoUrl)." -ForegroundColor Red
    Write-Host "  Neu repo dang o che do Private, hay nho chu du an moi ban vao GitHub Collaborators hoac chuyen repo sang Public." -ForegroundColor Yellow
    exit 1
  }
}
Write-Ok "Ma nguon da san sang."

Write-Step "4/5" "Cai dat thu vien (tat ca cache luu gon trong thu muc cai)..."
Push-Location $InstallDir
$env:TEMP = Join-Path $InstallDir ".tmp"
$env:TMP = Join-Path $InstallDir ".tmp"
$env:TMPDIR = Join-Path $InstallDir ".tmp"
$env:npm_config_cache = Join-Path $InstallDir ".cache\npm"
$env:PUPPETEER_CACHE_DIR = Join-Path $InstallDir ".cache\browser"
New-Item -ItemType Directory -Path $env:TEMP, $env:npm_config_cache -Force | Out-Null

# Use npm.cmd instead of npm so Windows PowerShell Restricted ExecutionPolicy never blocks npm.ps1
$npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue
if ($npmCmd) {
  & $npmCmd.Source install --no-audit --no-fund
} else {
  & cmd.exe /c "npm install --no-audit --no-fund"
}
if ($LASTEXITCODE -ne 0) {
  Pop-Location
  Write-Host "  [LOI] npm install that bai. Hay kiem tra ket noi mang va thu lai." -ForegroundColor Red
  exit 1
}
Pop-Location
Write-Ok "Cai dat thu vien hoan tat!"

Write-Step "5/5" "Tao bieu tuong (Shortcut) ngoai Desktop va khoi dong..."
try {
  $desktop = [Environment]::GetFolderPath("Desktop")
  $shortcutPath = Join-Path $desktop "Loc Chom Chia Studio.lnk"
  $wsh = New-Object -ComObject WScript.Shell
  $sc = $wsh.CreateShortcut($shortcutPath)
  $sc.TargetPath = Join-Path $InstallDir "start-agent.bat"
  $sc.WorkingDirectory = $InstallDir
  $sc.Description = "Khoi dong Loc Chom Chia Local Agent va mo Web Studio 1 cham"
  $sc.Save()
  Write-Ok "Da tao bieu tuong 'Loc Chom Chia Studio' ngoai Desktop!"
} catch {
  Write-Warn "Khong tao duoc shortcut Desktop (ban van mo duoc bang file start-agent.bat trong $InstallDir)."
}

Write-Title "CAI DAT THANH CONG! DANG MO WEB STUDIO VA TU GHEP NOI..."
Write-Host "  Tu lan sau, chi can nhan dup bieu tuong 'Loc Chom Chia Studio' ngoai Desktop!" -ForegroundColor Green
Write-Host ""

$env:WEB_UI_URL = $WebUiUrl
$env:STUDIO_AUTO_OPEN = "1"
Set-Location $InstallDir
& (Join-Path $InstallDir "start-agent.bat")
