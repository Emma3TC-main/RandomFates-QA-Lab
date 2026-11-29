#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
load_blackbox_env
"$SCRIPT_DIR/assert-isolation.sh" running

api_state="stopped"
if [[ -f "$RUNTIME_DIR/api.pid" ]] && kill -0 "$(cat "$RUNTIME_DIR/api.pid")" 2>/dev/null; then
  api_state="running"
fi
db_health="$(docker inspect -f '{{.State.Health.Status}}' "$DB_CONTAINER")"
printf 'scope=blackbox\ncompose_project=%s\ncontainer=%s\nvolume=%s\nnetwork=%s\ndatabase=%s\npostgres=127.0.0.1:%s (%s)\napi=http://127.0.0.1:%s/v1 (%s)\n' \
  "$COMPOSE_PROJECT" "$DB_CONTAINER" "$DB_VOLUME" "$DB_NETWORK" "$BLACKBOX_DB_NAME" \
  "$BLACKBOX_DB_PORT" "$db_health" "$BLACKBOX_API_PORT" "$api_state"

