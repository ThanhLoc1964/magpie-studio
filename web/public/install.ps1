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
  $parts = @()
  foreach ($segment in @($machinePath, $userPath)) {
    if (-not [string]::IsNullOrWhiteSpace($segment)) {
      $parts += ($segment -split ';' | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    }
  }
  $knownDirs = @()
  if ($env:LOCALAPPDATA) {
    $knownDirs += (Join-Path $env:LOCALAPPDATA "agy\bin")
    $knownDirs += (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Links")
  }
  if ($env:ProgramFiles) {
    $knownDirs += (Join-Path $env:ProgramFiles "Git\cmd")
    $knownDirs += (Join-Path $env:ProgramFiles "nodejs")
  }
  if (${env:ProgramFiles(x86)}) {
    $knownDirs += (Join-Path ${env:ProgramFiles(x86)} "Git\cmd")
    $knownDirs += (Join-Path ${env:ProgramFiles(x86)} "nodejs")
  }
  foreach ($dir in $knownDirs) {
    if ($dir -and (Test-Path $dir)) {
      $exists = $false
      foreach ($p in $parts) {
        if ($p.TrimEnd('\').ToLowerInvariant() -eq $dir.TrimEnd('\').ToLowerInvariant()) {
          $exists = $true
          break
        }
      }
      if (-not $exists) {
        $parts += $dir
      }
    }
  }
  if ($parts.Count -gt 0) {
    $env:Path = ($parts -join ';')
  }
}

function Normalize-GitSafeDir($dirPath) {
  $full = [System.IO.Path]::GetFullPath($dirPath)
  $norm = $full.Replace('\', '/')
  if ($norm.Length -gt 3) {
    $norm = $norm.TrimEnd('/')
  }
  if ($norm -match '^[a-z]:') {
    $norm = $norm.Substring(0, 1).ToUpperInvariant() + $norm.Substring(1)
  }
  return $norm
}

function Ensure-GitSafeDirectory($dirPath) {
  $safeDir = Normalize-GitSafeDir $dirPath
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $probeOut = & git -C $dirPath rev-parse --git-dir 2>&1
    $probeExit = $LASTEXITCODE
    if ($probeExit -ne 0) {
      $probeText = ($probeOut | ForEach-Object { "$_" }) -join "`n"
      if ($probeText -match "dubious ownership|safe\.directory") {
        if ($probeText -match "repository at '([^']+)'") {
          $safeDir = $Matches[1]
        }
        $existing = @(& git config --global --get-all safe.directory 2>$null)
        $alreadyAdded = $false
        foreach ($entry in $existing) {
          if ($entry) {
            $trimmed = $entry.Trim()
            if ($trimmed -eq "*" -or $trimmed.ToLowerInvariant() -eq $safeDir.ToLowerInvariant()) {
              $alreadyAdded = $true
              break
            }
          }
        }
        if (-not $alreadyAdded) {
          & git config --global --add safe.directory $safeDir 2>$null | Out-Null
          if ($LASTEXITCODE -eq 0) {
            Write-Ok "Da them '$safeDir' vao git safe.directory (ho tro o exFAT/FAT32 & quyen Admin)."
          }
        }
      }
    }
  } finally {
    $ErrorActionPreference = $prevEap
  }
  return $safeDir
}

function Invoke-PkgInstall($wingetId, $chocoPkg, $scoopPkg, $label, [switch]$Upgrade) {
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
      $action = if ($Upgrade) { "upgrade" } else { "install" }
      Write-Host "  Dang tu dong $(if ($Upgrade) { 'nang cap' } else { 'cai dat' }) $label qua winget..." -ForegroundColor Gray
      & winget $action --id $wingetId -e --source winget --accept-package-agreements --accept-source-agreements --disable-interactivity
      if ($LASTEXITCODE -ne 0) {
        & winget install --id $wingetId -e --accept-package-agreements --accept-source-agreements
      }
      Refresh-SessionPath
      return $true
    }
    if ($chocoPkg -and (Get-Command choco -ErrorAction SilentlyContinue)) {
      $action = if ($Upgrade) { "upgrade" } else { "install" }
      Write-Host "  Dang tu dong $(if ($Upgrade) { 'nang cap' } else { 'cai dat' }) $label qua Chocolatey..." -ForegroundColor Gray
      & choco $action $chocoPkg -y
      Refresh-SessionPath
      return $true
    }
    if ($scoopPkg -and (Get-Command scoop -ErrorAction SilentlyContinue)) {
      $action = if ($Upgrade) { "update" } else { "install" }
      Write-Host "  Dang tu dong $(if ($Upgrade) { 'nang cap' } else { 'cai dat' }) $label qua Scoop..." -ForegroundColor Gray
      & scoop $action $scoopPkg
      Refresh-SessionPath
      return $true
    }
    return $false
  } finally {
    $ErrorActionPreference = $prevEap
  }
}

function Ensure-Git {
  Refresh-SessionPath
  if (Get-Command git -ErrorAction SilentlyContinue) {
    $gitVer = (& git --version 2>$null | Select-Object -First 1)
    Write-Ok "Git da san sang ($gitVer)."
    return $true
  }
  Write-Warn "Chua tim thay Git tren may -> dang tu dong cai dat..."
  [void](Invoke-PkgInstall "Git.Git" "git" "git" "Git")
  if (Get-Command git -ErrorAction SilentlyContinue) {
    $gitVer = (& git --version 2>$null | Select-Object -First 1)
    Write-Ok "Da tu dong cai xong Git ($gitVer)!"
    return $true
  }
  Write-Host ""
  Write-Host "  [LOI] Khong the tu dong cai Git (may chua co winget/choco/scoop hoac cai that bai)." -ForegroundColor Red
  Write-Host "  Vui long tai & cai Git tai: https://git-scm.com/downloads/win" -ForegroundColor Red
  Write-Host "  Sau khi cai xong, dong PowerShell nay, mo lai va chay lai lenh cai!" -ForegroundColor Red
  try { Start-Process "https://git-scm.com/downloads/win" | Out-Null } catch {}
  return $false
}

function Get-NodeMajorVersion {
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $raw = (& node -v 2>$null | Select-Object -First 1)
    if ($raw -and ($raw.Trim() -match "^v(\d+)")) {
      return [int]$Matches[1]
    }
    return 0
  } finally {
    $ErrorActionPreference = $prevEap
  }
}

function Ensure-NodeJs {
  Refresh-SessionPath
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Warn "Chua tim thay Node.js (v20+) tren may -> dang tu dong cai dat..."
    [void](Invoke-PkgInstall "OpenJS.NodeJS.LTS" "nodejs-lts" "nodejs-lts" "Node.js LTS (v20+)")
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
      Write-Host ""
      Write-Host "  [LOI] Khong the tu dong cai Node.js (may chua co winget/choco/scoop hoac cai that bai)." -ForegroundColor Red
      Write-Host "  Vui long tai & cai Node.js LTS tai: https://nodejs.org/" -ForegroundColor Red
      Write-Host "  Sau khi cai xong, dong PowerShell nay, mo lai va chay lai lenh cai!" -ForegroundColor Red
      try { Start-Process "https://nodejs.org/" | Out-Null } catch {}
      return $false
    }
    $newVer = (& node -v 2>$null | Select-Object -First 1)
    Write-Ok "Da tu dong cai xong Node.js ($newVer)!"
    return $true
  }

  $nodeVerRaw = (& node -v 2>$null | Select-Object -First 1)
  $nodeVerRaw = if ($nodeVerRaw) { $nodeVerRaw.Trim() } else { "" }
  $nodeMajor = Get-NodeMajorVersion
  if ($nodeMajor -ge 20) {
    Write-Ok "Node.js $nodeVerRaw da san sang."
    return $true
  }

  Write-Warn "Node.js hien tai la $nodeVerRaw (yeu cau Node.js v20+ -> dang tu dong nang cap Node.js LTS)..."
  [void](Invoke-PkgInstall "OpenJS.NodeJS.LTS" "nodejs-lts" "nodejs-lts" "Node.js LTS (v20+)" -Upgrade)
  $nodeVerRaw = (& node -v 2>$null | Select-Object -First 1)
  $nodeVerRaw = if ($nodeVerRaw) { $nodeVerRaw.Trim() } else { "" }
  $nodeMajor = Get-NodeMajorVersion
  if ($nodeMajor -ge 20) {
    Write-Ok "Da nang cap Node.js len $nodeVerRaw!"
  } elseif ($nodeMajor -ge 18) {
    Write-Warn "Node.js hien van la $nodeVerRaw (co the can dong mo lai PowerShell de nhan ban moi)."
  } else {
    Write-Warn "Node.js hien tai la $nodeVerRaw (qua cu - nen cai Node 20 LTS tai https://nodejs.org/)."
  }
  return $true
}

function Find-AgyCommand {
  Refresh-SessionPath
  $cmd = Get-Command agy -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  if ($env:LOCALAPPDATA) {
    $candidate = Join-Path $env:LOCALAPPDATA "agy\bin\agy.exe"
    if (Test-Path $candidate) { return $candidate }
  }
  return $null
}

function Ensure-AgyCli {
  $script:AgyFreshlyInstalled = $false
  $agyBin = Find-AgyCommand
  if ($agyBin) {
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $agyVer = (& $agyBin --version 2>$null | Select-Object -First 1)
    } finally {
      $ErrorActionPreference = $prevEap
    }
    if ($agyVer) {
      Write-Ok "Antigravity CLI (agy $agyVer) da san sang."
    } else {
      Write-Ok "Antigravity CLI (agy) da san sang."
    }
    return $true
  }

  Write-Warn "Chua tim thay Antigravity CLI (agy) -> dang tu dong cai dat..."
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    # Method 1: Official Google Antigravity CLI installer (runs in isolated PowerShell so StrictMode does not leak)
    $psExe = if (Get-Command pwsh -ErrorAction SilentlyContinue) { "pwsh" } else { "powershell.exe" }
    Write-Host "  Dang tai & cai Antigravity CLI (agy) tu antigravity.google..." -ForegroundColor Gray
    & $psExe -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}; irm https://antigravity.google/cli/install.ps1 | iex"
  } catch {
    # Fall through to winget fallback
  } finally {
    $ErrorActionPreference = $prevEap
  }

  $agyBin = Find-AgyCommand
  if (-not $agyBin) {
    # Method 2: Fallback via winget (Google.AntigravityCLI)
    [void](Invoke-PkgInstall "Google.AntigravityCLI" $null $null "Antigravity CLI (agy)")
    $agyBin = Find-AgyCommand
  }

  if ($agyBin) {
    $script:AgyFreshlyInstalled = $true
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $agyVer = (& $agyBin --version 2>$null | Select-Object -First 1)
    } finally {
      $ErrorActionPreference = $prevEap
    }
    if ($agyVer) {
      Write-Ok "Da tu dong cai xong Antigravity CLI (agy $agyVer)!"
    } else {
      Write-Ok "Da tu dong cai xong Antigravity CLI (agy)!"
    }
    Write-Warn "Lan dau dung agy: hay mo 1 cua so Terminal va go 'agy' de dang nhap tai khoan Google (hoac dang nhap trong Antigravity App)."
    return $true
  }

  Write-Warn "Khong the tu dong cai Antigravity CLI (agy). Ban van co the mo Studio, hoac cai thu cong sau bang lenh:"
  Write-Host "      irm https://antigravity.google/cli/install.ps1 | iex" -ForegroundColor Gray
  return $false
}

Write-Title "Loc Chom Chia Studio - Cai Dat Local Agent (1 Cham)"

Write-Step "1/5" "Kiem tra & tu dong cai cong cu can thiet (Git, Node.js, Antigravity CLI)..."
$hasGit = Ensure-Git
$hasNode = Ensure-NodeJs
if (-not ($hasGit -and $hasNode)) {
  exit 1
}
[void](Ensure-AgyCli)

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
$InstallDir = [System.IO.Path]::GetFullPath($InstallDir)
if ($InstallDir.Length -gt 3) {
  $InstallDir = $InstallDir.TrimEnd('\', '/')
}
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
  $safeDir = Ensure-GitSafeDirectory $InstallDir
  Push-Location $InstallDir
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    & git -c "safe.directory=$safeDir" -c "safe.directory=*" fetch origin main --quiet
    if ($LASTEXITCODE -ne 0) {
      Write-Warn "Khong the ket noi GitHub de tai ban moi (git fetch loi). Hay kiem tra ket noi mang va thu lai."
    } else {
      & git -c "safe.directory=$safeDir" -c "safe.directory=*" pull --ff-only origin main
      if ($LASTEXITCODE -ne 0) {
        Write-Warn "git pull khong the fast-forward (co thay doi cuc bo trong $InstallDir). Hay kiem tra 'git status'."
      }
    }
  } finally {
    $ErrorActionPreference = $prevEap
    Pop-Location
  }
} else {
  $parentDir = Split-Path -Parent $InstallDir
  if ($parentDir -and -not (Test-Path $parentDir)) {
    New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
  }
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    & git clone $RepoUrl $InstallDir
    $cloneExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }
  if ($cloneExit -ne 0) {
    Write-Host ""
    Write-Host "  [LOI] Khong the tai repo tu GitHub ($RepoUrl)." -ForegroundColor Red
    Write-Host "  Neu repo dang o che do Private, hay nho chu du an moi ban vao GitHub Collaborators hoac chuyen repo sang Public." -ForegroundColor Yellow
    exit 1
  }
  Ensure-GitSafeDirectory $InstallDir | Out-Null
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
if ($script:AgyFreshlyInstalled) {
  Write-Host "  [Luu y AI] Antigravity CLI (agy) vua duoc cai moi — hay mo 1 tab Terminal khac go 'agy' de dang nhap Google 1 lan!" -ForegroundColor Yellow
}
Write-Host ""

$env:WEB_UI_URL = $WebUiUrl
$env:STUDIO_AUTO_OPEN = "1"
Set-Location $InstallDir
& (Join-Path $InstallDir "start-agent.bat")
