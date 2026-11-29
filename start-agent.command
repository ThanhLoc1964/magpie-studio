#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

export TEMP="$DIR/.tmp"
export TMP="$DIR/.tmp"
export TMPDIR="$DIR/.tmp"
export npm_config_cache="$DIR/.cache/npm"
export PUPPETEER_CACHE_DIR="$DIR/.cache/browser"
export HF_HOME="$DIR/.cache/huggingface"
export PYTHONUTF8="1"
export STUDIO_AUTO_OPEN="${STUDIO_AUTO_OPEN:-1}"

mkdir -p "$TEMP" "$npm_config_cache"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "[LOI] May ban chua cai Node.js (yeu cau Node.js 20+)."
  echo "Hay tai tai: https://nodejs.org/"
  exit 1
fi

if [ ! -d "$DIR/node_modules" ]; then
  echo ""
  echo "==============================================================="
  echo "  Lan chay dau tien: Dang cai thu vien (1-2 phut)..."
  echo "==============================================================="
  npm install --no-audit --no-fund
fi

echo ""
echo "==============================================================="
echo "  Khoi dong Local Agent (100% tai nguyen chay tren may ban)"
echo "  Trinh duyet se tu mo va ghep noi 1 cham voi Web Studio!"
echo "  Giu cua so nay mo trong suot qua trinh su dung."
echo "==============================================================="
echo ""

npm run agent
