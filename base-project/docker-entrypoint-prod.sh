#!/bin/sh
# Chạy root: đảm bảo thư mục upload (volume mount) tồn tại và user nestjs ghi được, rồi chuyển sang nestjs.
set -e
UPLOAD_ROOT="${UPLOAD_DIR:-/app/uploads}"
mkdir -p "$UPLOAD_ROOT"
chown -R nestjs:nodejs "$UPLOAD_ROOT"
exec su-exec nestjs /app/entrypoint.sh
