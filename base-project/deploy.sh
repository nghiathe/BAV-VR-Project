#!/usr/bin/env bash
# Script triển khai một lần lên VPS (Ubuntu).
# Chạy từ thư mục base-project: chmod +x deploy.sh && ./deploy.sh
# Sẽ: cài Docker (nếu chưa có) → tạo/cập nhật .env → build + Postgres + app + migrate + seed + health.
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/scripts" && pwd)"
if [ ! -f "$SCRIPT_DIR/setup-server.sh" ]; then
  echo "ERROR: scripts/setup-server.sh not found. Run from base-project root."
  exit 1
fi
chmod +x "$SCRIPT_DIR/setup-server.sh" "$SCRIPT_DIR/devops.sh" "$SCRIPT_DIR/deploy-now.sh" 2>/dev/null || true
exec "$SCRIPT_DIR/setup-server.sh"
