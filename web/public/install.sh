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

echo "[1/4] Kiem tra cong cu can thiet..."
if ! command -v git >/dev/null 2>&1; then
  echo "  [LOI] Chua cai Git. Hay cai Git truoc: https://git-scm.com/downloads"
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "  [LOI] Chua cai Node.js (yeu cau v20+). Hay tai tai: https://nodejs.org/"
  exit 1
fi
echo "  [OK] Git & Node.js $(node -v) da san sang."

if command -v agy >/dev/null 2>&1; then
  echo "  [OK] Antigravity CLI (agy) da san sang."
else
  echo "  [!] Chua thay Antigravity CLI (agy). Hay cai & dang nhap Antigravity de AI tu tao Video/Poster/Slide."
fi

echo ""
echo "[2/4] Thu muc cai dat: $DEFAULT_DIR"
INSTALL_DIR="${LOC_STUDIO_DIR:-$DEFAULT_DIR}"

echo "[3/4] Tai / cap nhat ma nguon..."
if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" pull --ff-only
else
  if ! git clone "$REPO_URL" "$INSTALL_DIR"; then
    echo "  [LOI] Khong the tai repo tu GitHub ($REPO_URL)."
    echo "  Neu repo dang o che do Private, hay nho chu du an moi ban vao Collaborators hoac chuyen sang Public."
    exit 1
  fi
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
echo "==============================================================="
echo ""

export WEB_UI_URL="$WEB_UI_URL"
export STUDIO_AUTO_OPEN="1"
exec "$INSTALL_DIR/start-agent.command"
