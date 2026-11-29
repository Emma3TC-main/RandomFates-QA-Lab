#!/usr/bin/env bash
set -euo pipefail

BLACKBOX_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKSPACE_DIR="$(cd "$BLACKBOX_DIR/../.." && pwd)"
BACKEND_DIR="$WORKSPACE_DIR/repos/randomfates-backend"
ENV_FILE="$BLACKBOX_DIR/.env.blackbox"
RUNTIME_DIR="$BLACKBOX_DIR/runtime"
COMPOSE_FILE="$BLACKBOX_DIR/docker-compose.blackbox.yml"
COMPOSE_PROJECT="randomfates-blackbox"
DB_CONTAINER="randomfates-blackbox-postgres"
DB_VOLUME="randomfates_blackbox_pgdata"
DB_NETWORK="randomfates-blackbox_net"

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

load_blackbox_env() {
  [[ -f "$ENV_FILE" ]] || fail "Falta $ENV_FILE; ejecute generate-local-env.sh"
  local mode
  mode="$(stat -c '%a' "$ENV_FILE")"
  [[ "$mode" == "600" ]] || fail "$ENV_FILE debe tener modo 600, tiene $mode"
  while IFS='=' read -r key value; do
    [[ -z "$key" || "$key" == \#* ]] && continue
    [[ "$key" =~ ^BLACKBOX_[A-Z0-9_]+$ ]] || fail "Clave no permitida en .env.blackbox"
    export "$key=$value"
  done < "$ENV_FILE"

  [[ "${BLACKBOX_DB_NAME:-}" == "randomfates_blackbox" ]] || fail "Nombre de base inesperado"
  [[ "${BLACKBOX_DB_USER:-}" == "randomfates_blackbox" ]] || fail "Usuario de base inesperado"
  [[ "${BLACKBOX_DB_PORT:-}" == "55434" ]] || fail "Puerto PostgreSQL inesperado"
  [[ "${BLACKBOX_API_PORT:-}" == "3001" ]] || fail "Puerto API inesperado"
  [[ "${BLACKBOX_DB_NAME}" != "randomfates_dev" ]] || fail "Base histórica prohibida"
  [[ "${BLACKBOX_DB_NAME}" != "randomfates_test" ]] || fail "Base histórica prohibida"
  [[ "${BLACKBOX_DB_NAME}" != "randomfates_e2e" ]] || fail "Base histórica prohibida"
}

compose_blackbox() {
  docker compose -p "$COMPOSE_PROJECT" --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
}

database_url() {
  printf 'postgresql://%s:%s@127.0.0.1:%s/%s?schema=public' \
    "$BLACKBOX_DB_USER" "$BLACKBOX_DB_PASSWORD" "$BLACKBOX_DB_PORT" "$BLACKBOX_DB_NAME"
}

