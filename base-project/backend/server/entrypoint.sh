#!/bin/sh
set -e

echo "Starting base-project server..."

read_secret() {
  var_name="$1"
  file_path="${2:-}"
  [ -z "$var_name" ] && return 1
  if [ -n "$file_path" ] && [ -f "$file_path" ] && [ -r "$file_path" ]; then
    value="$(cat "$file_path" | tr -d '\n\r')"
    [ -n "$value" ] && export "$var_name=$value"
  fi
  return 0
}

read_secret "POSTGRES_PASSWORD" "${POSTGRES_PASSWORD_FILE:-/run/secrets/postgres_password}"
read_secret "JWT_ACCESS_SECRET" "${JWT_ACCESS_SECRET_FILE:-/run/secrets/jwt_access_secret}"

if [ -z "${DATABASE_URL:-}" ] && [ -n "${POSTGRES_PASSWORD:-}" ]; then
  POSTGRES_USER_VAL="${POSTGRES_USER:-postgres}"
  POSTGRES_DB_VAL="${POSTGRES_DB:-app_db}"
  POSTGRES_HOST_VAL="${POSTGRES_HOST:-postgres}"
  POSTGRES_PORT_VAL="${POSTGRES_PORT:-5432}"
  export DATABASE_URL="postgresql://${POSTGRES_USER_VAL}:${POSTGRES_PASSWORD}@${POSTGRES_HOST_VAL}:${POSTGRES_PORT_VAL}/${POSTGRES_DB_VAL}"
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL or POSTGRES_PASSWORD secret is required"
  exit 1
fi

DB_HOST="${POSTGRES_HOST:-postgres}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_USER="${POSTGRES_USER:-postgres}"
DB_NAME="${POSTGRES_DB:-app_db}"
echo "Waiting for database..."
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" 2>/dev/null; do
  sleep 2
done
echo "Database ready."

echo "Running migrations..."
export DATABASE_URL
npx prisma migrate deploy --schema prisma/schema.prisma || true

echo "Generating Prisma client..."
npx prisma generate --schema prisma/schema.prisma

echo "Starting app..."
exec npm run start:prod
