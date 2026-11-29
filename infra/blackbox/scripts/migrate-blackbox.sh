#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
load_blackbox_env
"$SCRIPT_DIR/assert-isolation.sh" running

url="$(database_url)"
(
  cd "$BACKEND_DIR"
  DATABASE_URL="$url" DIRECT_URL="$url" npx prisma migrate deploy
)
printf 'Migraciones versionadas aplicadas exclusivamente a %s.\n' "$BLACKBOX_DB_NAME"

