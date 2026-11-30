#!/usr/bin/env bash
# Loc Chom Chia Studio - 1-Command macOS / Linux Installer
# Run in Terminal:
#   curl -fsSL https://studio.locchomchia.io.vn/install.sh | bash

set -euo pipefail

REPO_URL="https://github.com/ThanhLoc1964/magpie-studio.git"
WEB_UI_URL="https://studio.locchomchia.io.vn"
DEFAULT_DIR="$HOME/LocChomChia-Studio"

echo ""
echo "==============================================================="
echo "  Loc Chom Chia Studio - Cai Dat Local Agent (1 Cham)"
echo "==============================================================="
echo ""

export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

run_as_root() {
  if [ "$(id -u)" -eq 0 ]; then
    "$@"
  elif command -v sudo >/dev/null 2>&1; then
    sudo "$@"
  else
    return 1
  fi
}

ensure_git() {
  if command -v git >/dev/null 2>&1; then
    echo "  [OK] Git da san sang ($(git --version))."
    return 0
  fi
  echo "  [!] Chua tim thay Git -> dang tu dong cai dat..."
  if [ "$(uname -s)" = "Darwin" ]; then
    if command -v brew >/dev/null 2>&1; then
      brew install git || true
    fi
  elif command -v apt-get >/dev/null 2>&1; then
    run_as_root apt-get update -qq && run_as_root apt-get install -y git || true
  elif command -v dnf >/dev/null 2>&1; then
    run_as_root dnf install -y git || true
  elif command -v yum >/dev/null 2>&1; then
    run_as_root yum install -y git || true
  elif command -v pacman >/dev/null 2>&1; then
    run_as_root pacman -Sy --noconfirm git || true
  elif command -v zypper >/dev/null 2>&1; then
    run_as_root zypper --non-interactive install git || true
  fi

  if command -v git >/dev/null 2>&1; then
    echo "  [OK] Da tu dong cai xong Git ($(git --version))!"
    return 0
  fi
  echo "  [LOI] Khong the tu dong cai Git. Hay cai Git truoc: https://git-scm.com/downloads"
  return 1
}

get_node_major() {
  node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || echo 0
}

ensure_node() {
  local need_install=0
  if ! command -v node >/dev/null 2>&1; then
    echo "  [!] Chua tim thay Node.js (v20+) -> dang tu dong cai dat..."
    need_install=1
  else
    local major
    major="$(get_node_major)"
    if [ "${major:-0}" -ge 20 ]; then
      echo "  [OK] Node.js $(node -v) da san sang."
      return 0
    fi
    echo "  [!] Node.js hien tai la $(node -v) (can v20+ -> dang tu dong nang cap)..."
    need_install=1
  fi

  if [ "$need_install" -eq 1 ]; then
    if [ "$(uname -s)" = "Darwin" ]; then
      if command -v brew >/dev/null 2>&1; then
        brew install node || brew upgrade node || true
      fi
    elif command -v apt-get >/dev/null 2>&1; then
      if command -v curl >/dev/null 2>&1; then
        curl -fsSL https://deb.nodesource.com/setup_22.x | run_as_root bash - || true
      fi
      run_as_root apt-get install -y nodejs || true
    elif command -v dnf >/dev/null 2>&1; then
      run_as_root dnf install -y nodejs npm || true
    elif command -v pacman >/dev/null 2>&1; then
      run_as_root pacman -Sy --noconfirm nodejs npm || true
    elif command -v zypper >/dev/null 2>&1; then
      run_as_root zypper --non-interactive install nodejs22 npm22 || run_as_root zypper --non-interactive install nodejs npm || true
    fi
  fi

  if command -v node >/dev/null 2>&1; then
    echo "  [OK] Node.js $(node -v) da san sang."
    return 0
  fi
  echo "  [LOI] Khong the tu dong cai Node.js (yeu cau v20+). Hay tai tai: https://nodejs.org/"
  return 1
}

AGY_FRESHLY_INSTALLED=0
ensure_agy() {
  if command -v agy >/dev/null 2>&1; then
    echo "  [OK] Antigravity CLI (agy $(agy --version 2>/dev/null || true)) da san sang."
    return 0
  fi
  echo "  [!] Chua tim thay Antigravity CLI (agy) -> dang tu dong cai dat..."
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL https://antigravity.google/cli/install.sh | bash || true
    export PATH="$HOME/.local/bin:$PATH"
  fi
  if command -v agy >/dev/null 2>&1; then
    AGY_FRESHLY_INSTALLED=1
    echo "  [OK] Da tu dong cai xong Antigravity CLI (agy $(agy --version 2>/dev/null || true))!"
    echo "  [!] Lan dau dung agy: hay mo 1 tab Terminal va go 'agy' de dang nhap tai khoan Google."
    return 0
  fi
  echo "  [!] Khong the tu dong cai Antigravity CLI (agy). Ban co the cai sau bang lenh:"
  echo "      curl -fsSL https://antigravity.google/cli/install.sh | bash"
  return 0
}

echo "[1/4] Kiem tra & tu dong cai cong cu can thiet (Git, Node.js, Antigravity CLI)..."
ensure_git || exit 1
ensure_node || exit 1
ensure_agy

echo ""
echo "[2/4] Thu muc cai dat: $DEFAULT_DIR"
INSTALL_DIR="${LOC_STUDIO_DIR:-$DEFAULT_DIR}"

ensure_git_safe_dir() {
  local dir="$1"
  SAFE_DIR="$(cd "$dir" && pwd -P)"
  local probe_out=""
  if ! probe_out="$(git -C "$dir" rev-parse --git-dir 2>&1)"; then
    if printf '%s' "$probe_out" | grep -qiE 'dubious ownership|safe\.directory'; then
      if ! git config --global --get-all safe.directory 2>/dev/null | grep -Fxq -e "$SAFE_DIR" -e '*'; then
        if git config --global --add safe.directory "$SAFE_DIR" 2>/dev/null; then
          echo "  [OK] Da them '$SAFE_DIR' vao git safe.directory."
        fi
      fi
    fi
  fi
}

echo "[3/4] Tai / cap nhat ma nguon..."
if [ -d "$INSTALL_DIR/.git" ]; then
  echo "  Thu muc da ton tai -> dang cap nhat phien ban moi nhat..."
  ensure_git_safe_dir "$INSTALL_DIR"
  if ! git -C "$INSTALL_DIR" -c "safe.directory=$SAFE_DIR" -c 'safe.directory=*' fetch origin main --quiet; then
    echo "  [!] Khong the ket noi GitHub de tai ban moi (git fetch loi). Hay kiem tra ket noi mang va thu lai."
  elif ! git -C "$INSTALL_DIR" -c "safe.directory=$SAFE_DIR" -c 'safe.directory=*' pull --ff-only origin main; then
    echo "  [!] git pull khong the fast-forward (co thay doi cuc bo trong $INSTALL_DIR). Hay kiem tra 'git status'."
  fi
else
  if ! git clone "$REPO_URL" "$INSTALL_DIR"; then
    echo "  [LOI] Khong the tai repo tu GitHub ($REPO_URL)."
    echo "  Neu repo dang o che do Private, hay nho chu du an moi ban vao Collaborators hoac chuyen sang Public."
    exit 1
  fi
  ensure_git_safe_dir "$INSTALL_DIR"
fi

echo "[4/4] Cai dat thu vien..."
cd "$INSTALL_DIR"
export TEMP="$INSTALL_DIR/.tmp"
export TMP="$INSTALL_DIR/.tmp"
export TMPDIR="$INSTALL_DIR/.tmp"
export npm_config_cache="$INSTALL_DIR/.cache/npm"
export PUPPETEER_CACHE_DIR="$INSTALL_DIR/.cache/browser"
mkdir -p "$TEMP" "$npm_config_cache"

npm install --no-audit --no-fund
chmod +x "$INSTALL_DIR/start-agent.command" || true

echo ""
echo "==============================================================="
echo "  CAI DAT THANH CONG! DANG MO WEB STUDIO VA TU GHEP NOI..."
echo "  Lan sau chi can chay: $INSTALL_DIR/start-agent.command"
if [ "${AGY_FRESHLY_INSTALLED:-0}" -eq 1 ]; then
  echo "  [Luu y AI] Hay mo 1 tab Terminal khac go 'agy' de dang nhap Google 1 lan!"
fi
echo "==============================================================="
echo ""

export WEB_UI_URL="$WEB_UI_URL"
export STUDIO_AUTO_OPEN="1"
exec "$INSTALL_DIR/start-agent.command"
