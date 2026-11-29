#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
load_blackbox_env

mode="${1:-running}"
[[ "$mode" == "precreate" || "$mode" == "running" ]] || fail "Modo: precreate|running"

if [[ "$mode" == "precreate" ]]; then
  ! ss -ltnH "( sport = :$BLACKBOX_API_PORT or sport = :$BLACKBOX_DB_PORT )" | grep -q . \
    || fail "Uno de los puertos blackbox ya está ocupado"
  [[ -z "$(docker ps -a --filter "name=^/${DB_CONTAINER}$" --format '{{.Names}}')" ]] \
    || fail "El contenedor blackbox ya existe"
  [[ -z "$(docker volume ls --filter "name=^${DB_VOLUME}$" --format '{{.Name}}')" ]] \
    || fail "El volumen blackbox ya existe"
  [[ -z "$(docker network ls --filter "name=^${DB_NETWORK}$" --format '{{.Name}}')" ]] \
    || fail "La red blackbox ya existe"
  printf 'Aislamiento precreate verificado: nombres ausentes y puertos libres.\n'
  exit 0
fi

[[ "$(docker inspect -f '{{ index .Config.Labels "randomfates.qa.scope" }}' "$DB_CONTAINER")" == "blackbox" ]] \
  || fail "Etiqueta de alcance inválida en contenedor"
[[ "$(docker inspect -f '{{ index .Config.Labels "com.docker.compose.project" }}' "$DB_CONTAINER")" == "$COMPOSE_PROJECT" ]] \
  || fail "Proyecto Compose inválido"
[[ "$(docker inspect -f '{{.State.Health.Status}}' "$DB_CONTAINER")" == "healthy" ]] \
  || fail "PostgreSQL blackbox no está healthy"
[[ "$(docker volume inspect -f '{{ index .Labels "randomfates.qa.scope" }}' "$DB_VOLUME")" == "blackbox" ]] \
  || fail "Etiqueta de alcance inválida en volumen"
[[ "$(docker network inspect -f '{{ index .Labels "randomfates.qa.scope" }}' "$DB_NETWORK")" == "blackbox" ]] \
  || fail "Etiqueta de alcance inválida en red"

binding="$(docker inspect -f '{{(index (index .NetworkSettings.Ports "5432/tcp") 0).HostIp}}:{{(index (index .NetworkSettings.Ports "5432/tcp") 0).HostPort}}' "$DB_CONTAINER")"
[[ "$binding" == "127.0.0.1:$BLACKBOX_DB_PORT" ]] || fail "Binding PostgreSQL inesperado: $binding"

identity="$(docker exec "$DB_CONTAINER" psql -At -U "$BLACKBOX_DB_USER" -d "$BLACKBOX_DB_NAME" -c 'SELECT current_database() || chr(124) || current_user')"
[[ "$identity" == "$BLACKBOX_DB_NAME|$BLACKBOX_DB_USER" ]] || fail "Identidad SQL inesperada"
printf 'Identidad blackbox verificada: proyecto, contenedor, volumen, red, binding y base exclusivos.\n'

