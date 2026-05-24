#!/usr/bin/env bash
# Sau lần deploy đầu: git pull rồi chạy script này để cập nhật (build, up, migrate, seed, health).
# Mặc định: giữ dữ liệu, chỉ build + migration + seed.
# --fresh: xóa toàn bộ DB và deploy từ đầu (migrate + seed lại; phải gõ 'yes' để xác nhận).
# --frontend-only hoặc --fe: chỉ build + up + health (không backup/migrate/seed DB).
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"
BRANCH="${DEPLOY_BRANCH:-main}"
if [ -d .git ]; then
  current=$(git branch --show-current 2>/dev/null || true)
  if [ -n "$current" ] && [ "$current" != "$BRANCH" ]; then
    echo "WARN: Current branch is '$current', expected '$BRANCH'. Continue? [y/N]"
    read -r r
    [ "$r" = "y" ] || [ "$r" = "Y" ] || exit 1
  fi
fi
"$SCRIPT_DIR/devops.sh" vps deploy "$@"
