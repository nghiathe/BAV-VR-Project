#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"
COMPOSE="docker compose -f docker-compose.production.yml --env-file .env"
STATE_DIR="$PROJECT_ROOT/data/state"
BACKUPS_DIR="$PROJECT_ROOT/data/backups"
UPLOADS_HOST_DIR="$PROJECT_ROOT/data/uploads"
LOG_DIR="$PROJECT_ROOT/data/logs"
LAST_GOOD="$STATE_DIR/last-good-commit"

mkdir -p "$STATE_DIR" "$BACKUPS_DIR" "$LOG_DIR" "$UPLOADS_HOST_DIR"

ensure_env() {
  if [ ! -f .env ]; then
    echo "ERROR: .env not found. Run ./scripts/setup-server.sh or ./deploy.sh first."
    exit 1
  fi
  if ! grep -q '^POSTGRES_PASSWORD=.\+' .env 2>/dev/null; then
    echo "ERROR: POSTGRES_PASSWORD must be set in .env"
    exit 1
  fi
  if ! grep -q '^JWT_ACCESS_SECRET=.\+' .env 2>/dev/null; then
    echo "ERROR: JWT_ACCESS_SECRET must be set in .env (min 32 chars)"
    exit 1
  fi
}

run_migrate() {
  $COMPOSE exec -T app npx prisma migrate deploy --schema prisma/schema.prisma
}

# Nếu host data/uploads trống nhưng container còn file (bản deploy cũ), đồng bộ trước khi nén backup.
maybe_sync_uploads_from_container() {
  local has_file
  has_file=$(find "$UPLOADS_HOST_DIR" -type f 2>/dev/null | head -1 || true)
  if [ -n "$has_file" ]; then
    return 0
  fi
  if docker ps --format '{{.Names}}' 2>/dev/null | grep -qx 'base-app'; then
    echo "Note: data/uploads on host is empty; copying from container base-app:/app/uploads ..."
    mkdir -p "$UPLOADS_HOST_DIR"
    docker cp base-app:/app/uploads/. "$UPLOADS_HOST_DIR/" 2>/dev/null || true
  fi
}

# Backup thư mục uploads (ảnh 360°, tài nguyên) → tar.gz trong data/backups/. In ra đường dẫn file.
run_backup_uploads() {
  mkdir -p "$UPLOADS_HOST_DIR"
  maybe_sync_uploads_from_container
  local name="uploads_$(date +%Y%m%d_%H%M%S).tar.gz"
  local out="$BACKUPS_DIR/$name"
  tar czf "$out" -C "$PROJECT_ROOT" data/uploads
  echo "$out"
}

# Backup DB; prints path to stdout. Uses POSTGRES_* from .env.
run_backup() {
  local name="backup_$(date +%Y%m%d_%H%M%S).sql"
  local pg_user pg_db
  pg_user=$(grep -E '^POSTGRES_USER=' .env 2>/dev/null | cut -d= -f2-) || true
  pg_db=$(grep -E '^POSTGRES_DB=' .env 2>/dev/null | cut -d= -f2-) || true
  pg_user=${pg_user:-postgres}
  pg_db=${pg_db:-app_db}
  $COMPOSE exec -T postgres pg_dump -U "$pg_user" --clean --if-exists "$pg_db" > "$BACKUPS_DIR/$name"
  echo "$BACKUPS_DIR/$name"
}

# Restore DB from a backup .sql file. Usage: run_restore <path-to-backup.sql>
run_restore() {
  local backup_file="$1"
  if [ -z "$backup_file" ] || [ ! -f "$backup_file" ]; then
    echo "ERROR: Backup file not found: $backup_file"
    return 1
  fi
  local pg_user pg_db
  pg_user=$(grep -E '^POSTGRES_USER=' .env 2>/dev/null | cut -d= -f2-) || true
  pg_db=$(grep -E '^POSTGRES_DB=' .env 2>/dev/null | cut -d= -f2-) || true
  pg_user=${pg_user:-postgres}
  pg_db=${pg_db:-app_db}
  echo "Restoring from $backup_file (this may take a moment)..."
  $COMPOSE exec -T postgres psql -U "$pg_user" "$pg_db" < "$backup_file"
  echo "Restore finished."
}

run_seed() {
  $COMPOSE exec -T app npx prisma db seed --schema prisma/schema.prisma || true
}

run_health() {
  local port
  port=$(grep -E '^APP_PORT=' .env 2>/dev/null | cut -d= -f2-)
  port=${port:-3003}
  curl -sf "http://127.0.0.1:${port}/api/health/ping" || { echo "Health check failed."; return 1; }
}

cmd_deploy() {
  ensure_env
  echo "Backing up uploads (data/uploads) before build..."
  local uploads_arc
  uploads_arc=$(run_backup_uploads)
  echo "Uploads archive: $uploads_arc"
  echo "Building and starting..."
  $COMPOSE build --no-cache
  $COMPOSE up -d
  echo "Waiting for app to be ready..."
  sleep 15
  echo "Backing up DB before migration..."
  local pre_backup
  pre_backup=$(run_backup)
  echo "Backup saved: $pre_backup"
  if ! run_migrate; then
    echo "ERROR: Migration failed."
    printf "Restore DB from backup? [y/N]: "
    read -r restore_confirm
    if [ "$restore_confirm" = "y" ] || [ "$restore_confirm" = "Y" ]; then
      run_restore "$pre_backup" && echo "DB restored."
    fi
    exit 1
  fi
  run_seed
  echo "Health check..."
  if ! run_health; then
    echo "ERROR: Health check failed."
    printf "Restore DB to pre-deploy state? [y/N]: "
    read -r restore_confirm
    if [ "$restore_confirm" = "y" ] || [ "$restore_confirm" = "Y" ]; then
      run_restore "$pre_backup" && echo "DB restored."
    fi
    exit 1
  fi
  echo "Deploy done."
}

cmd_vps_bootstrap() {
  cmd_vps_deploy
}

cmd_vps_deploy() {
  ensure_env
  local fresh=0
  local frontend_only=0
  local uploads_arc=""
  for arg in "${2:-}" "${3:-}" "${4:-}"; do
    if [ "$arg" = "--fresh" ]; then fresh=1; fi
    if [ "$arg" = "--frontend-only" ] || [ "$arg" = "--fe" ]; then frontend_only=1; fi
  done
  if [ "$frontend_only" = "1" ] && [ "$fresh" = "1" ]; then
    echo "ERROR: --frontend-only/--fe and --fresh cannot be used together."
    exit 1
  fi

  if [ "$frontend_only" = "1" ]; then
    echo "Deploy mode: frontend only (build + up + health; uploads backup before build; no DB backup/migrate/seed)."
  elif [ "$fresh" != "1" ]; then
    echo "Deploy mode: keep existing data (migrate + seed only)."
  fi

  if [ "$fresh" = "1" ]; then
    echo "WARNING: --fresh will REMOVE all database data (volumes)."
    printf "Type 'yes' to confirm: "
    read -r confirm
    if [ "$confirm" != "yes" ]; then
      echo "Aborted."
      exit 1
    fi
    echo "Backing up uploads (data/uploads) before removing containers (--fresh)..."
    uploads_arc=$(run_backup_uploads)
    echo "Uploads archive: $uploads_arc"
    echo "Stopping and removing containers and volumes..."
    $COMPOSE down -v
  fi
  if [ -d .git ]; then
    git pull --ff-only || true
  fi
  if [ "$fresh" != "1" ]; then
    echo "Backing up uploads (data/uploads) before build..."
    uploads_arc=$(run_backup_uploads)
    echo "Uploads archive: $uploads_arc"
  fi
  echo "Building..."
  $COMPOSE build
  $COMPOSE up -d
  echo "Waiting for app..."
  sleep 15

  if [ "$frontend_only" = "1" ]; then
    if ! run_health; then
      echo "ERROR: Health check failed after deploy."
      exit 1
    fi
    echo "Deploy OK (frontend only)."
    if [ -d .git ]; then
      git rev-parse HEAD > "$LAST_GOOD" 2>/dev/null || true
    fi
    return 0
  fi

  local pre_backup=""
  if [ "$fresh" != "1" ]; then
    echo "Backing up DB before migration..."
    pre_backup=$(run_backup)
    echo "Backup saved: $pre_backup"
  fi

  if ! run_migrate; then
    echo "ERROR: Migration failed."
    if [ -n "$pre_backup" ] && [ -f "$pre_backup" ]; then
      printf "Restore DB from backup just taken? [y/N]: "
      read -r restore_confirm
      if [ "$restore_confirm" = "y" ] || [ "$restore_confirm" = "Y" ]; then
        run_restore "$pre_backup" && echo "DB restored from $pre_backup"
      fi
    fi
    exit 1
  fi

  run_seed

  if ! run_health; then
    echo "ERROR: Health check failed after deploy."
    if [ -n "$pre_backup" ] && [ -f "$pre_backup" ]; then
      printf "Restore DB to pre-deploy state? [y/N]: "
      read -r restore_confirm
      if [ "$restore_confirm" = "y" ] || [ "$restore_confirm" = "Y" ]; then
        run_restore "$pre_backup" && echo "DB restored from $pre_backup"
      fi
    fi
    exit 1
  fi

  echo "Deploy OK."
  if [ -d .git ]; then
    git rev-parse HEAD > "$LAST_GOOD" 2>/dev/null || true
  fi
}

cmd_vps_rollback() {
  ensure_env
  if [ ! -f "$LAST_GOOD" ]; then
    echo "No last-good-commit found. Cannot rollback."
    exit 1
  fi
  commit=$(cat "$LAST_GOOD")
  echo "Rolling back to $commit..."
  git checkout "$commit"
  $COMPOSE build
  $COMPOSE up -d
  sleep 15
  run_migrate
  run_health && echo "Rollback done."
}

cmd_status() {
  ensure_env
  $COMPOSE ps
  echo "---"
  run_health && echo "App is healthy."
}

cmd_health() {
  ensure_env
  run_health
  echo "OK"
}

cmd_backup() {
  ensure_env
  local path up
  echo "Backing up uploads..."
  up=$(run_backup_uploads)
  echo "Uploads archive: $up"
  echo "Backing up database..."
  path=$(run_backup)
  echo "Database dump: $path"
}

# Khôi phục data/uploads từ bản tar.gz. Usage: devops.sh restore-uploads [path.tar.gz|latest]
cmd_restore_uploads() {
  ensure_env
  local archive="$1"
  if [ -z "$archive" ] || [ "$archive" = "latest" ]; then
    archive=$(ls -t "$BACKUPS_DIR"/uploads_*.tar.gz 2>/dev/null | head -1)
    if [ -z "$archive" ] || [ ! -f "$archive" ]; then
      echo "ERROR: No uploads_*.tar.gz found in $BACKUPS_DIR"
      echo "Usage: $0 restore-uploads <path-to-uploads_*.tar.gz|latest>"
      exit 1
    fi
    echo "Using latest: $archive"
  fi
  if [ ! -f "$archive" ]; then
    echo "ERROR: File not found: $archive"
    exit 1
  fi
  mkdir -p "$UPLOADS_HOST_DIR"
  tar xzf "$archive" -C "$PROJECT_ROOT"
  echo "Restored data/uploads from $archive"
}

# Restore DB from backup. Usage: devops.sh restore [path.sql|latest]
cmd_restore() {
  ensure_env
  local backup_file="$1"
  if [ -z "$backup_file" ]; then
    echo "Usage: $0 restore <path-to-backup.sql|latest>"
    echo "Available backups:"
    ls -t "$BACKUPS_DIR"/backup_*.sql 2>/dev/null | head -10 || echo "  (none)"
    exit 1
  fi
  if [ "$backup_file" = "latest" ]; then
    backup_file=$(ls -t "$BACKUPS_DIR"/backup_*.sql 2>/dev/null | head -1)
    if [ -z "$backup_file" ]; then
      echo "No backup files found in $BACKUPS_DIR"
      exit 1
    fi
    echo "Using latest: $backup_file"
  fi
  run_restore "$backup_file"
}

cmd_logs() {
  ensure_env
  $COMPOSE logs "${@:--f}"
}

cmd_stop() {
  ensure_env
  $COMPOSE down
  echo "Stopped."
}

case "${1:-}" in
  deploy)           cmd_deploy ;;
  vps)              case "${2:-}" in bootstrap) cmd_vps_bootstrap ;; deploy) cmd_vps_deploy "$2" "$3" "$4" ;; rollback) cmd_vps_rollback ;; *) echo "Usage: $0 vps {bootstrap|deploy [--fresh|--frontend-only|--fe]|rollback}"; exit 1 ;; esac ;;
  status)           cmd_status ;;
  health)           cmd_health ;;
  backup)           cmd_backup ;;
  restore-uploads)  shift; cmd_restore_uploads "${1:-}" ;;
  restore)          shift; cmd_restore "$@" ;;
  logs)             shift; cmd_logs "$@" ;;
  stop)             cmd_stop ;;
  *)                echo "Usage: $0 {deploy|vps bootstrap|vps deploy [--fresh|--frontend-only|--fe]|vps rollback|status|health|backup|restore [path|latest]|restore-uploads [path|latest]|logs [-- -f app]|stop}"; exit 1 ;;
esac
