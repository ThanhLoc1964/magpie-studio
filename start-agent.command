#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export TEMP="$DIR/.tmp"
export TMP="$DIR/.tmp"
export TMPDIR="$DIR/.tmp"
export npm_config_cache="$DIR/.cache/npm"
export PUPPETEER_CACHE_DIR="$DIR/.cache/browser"
export HF_HOME="$DIR/.cache/huggingface"
export PYTHONUTF8="1"
export STUDIO_SUPERVISED="1"
export STUDIO_AUTO_OPEN="${STUDIO_AUTO_OPEN:-1}"

mkdir -p "$TEMP" "$npm_config_cache"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "[LOI] May ban chua cai Node.js (yeu cau Node.js 20+)."
  echo "Hay tai tai: https://nodejs.org/"
  exit 1
fi

# Auto-update from GitHub on launch (skips silently if offline or local tracked files are modified)
if [ "${STUDIO_NO_AUTO_UPDATE:-0}" != "1" ] && [ -d "$DIR/.git" ] && command -v git >/dev/null 2>&1; then
  SAFE_DIR="$(pwd -P)"
  GIT_SAFE=(git -c "safe.directory=$SAFE_DIR" -c 'safe.directory=*')
  if [ -z "$("${GIT_SAFE[@]}" status --porcelain --untracked-files=no 2>/dev/null || true)" ]; then
    echo "[Cap nhat] Dang kiem tra ban moi tren GitHub..."
    if "${GIT_SAFE[@]}" fetch origin main --quiet 2>/dev/null; then
      BEHIND="$("${GIT_SAFE[@]}" rev-list --count HEAD..origin/main 2>/dev/null || echo 0)"
      if [ "${BEHIND:-0}" -gt 0 ]; then
        OLD_HEAD="$("${GIT_SAFE[@]}" rev-parse HEAD 2>/dev/null || true)"
        echo "[Cap nhat] Phat hien $BEHIND ban cap nhat moi -> dang tu dong tai ve..."
        if "${GIT_SAFE[@]}" pull --ff-only origin main; then
          echo "[OK] Da cap nhat len phien ban moi nhat!"
          if [ -n "$OLD_HEAD" ] && "${GIT_SAFE[@]}" diff --name-only "$OLD_HEAD" HEAD 2>/dev/null | grep -Eq '^(package\.json|package-lock\.json)$'; then
            echo "[Cap nhat] Phat hien thu vien moi -> dang chay npm install..."
            npm install --no-audit --no-fund
          fi
        else
          echo "[!] Khong the tu dong cap nhat (se tiep tuc chay phien ban hien tai)."
        fi
      fi
    fi
  fi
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

while true; do
  set +e
  npm run agent
  AGENT_EXIT=$?
  set -e
  if [ "$AGENT_EXIT" -eq 75 ]; then
    echo ""
    echo "==============================================================="
    echo "  [Cap nhat] Dang tu khoi dong lai Local Agent phien ban moi..."
    echo "==============================================================="
    echo ""
    export STUDIO_AUTO_OPEN="0"
    continue
  fi
  exit "$AGENT_EXIT"
done
