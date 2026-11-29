#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
load_blackbox_env
"$SCRIPT_DIR/assert-isolation.sh" running

mkdir -p "$RUNTIME_DIR"
chmod 700 "$RUNTIME_DIR"
[[ ! -e "$RUNTIME_DIR/fixture-manifest.private.json" ]] || fail "Los fixtures ya fueron preparados"

counts="$(docker exec "$DB_CONTAINER" psql -At -U "$BLACKBOX_DB_USER" -d "$BLACKBOX_DB_NAME" -c 'SELECT (SELECT count(*) FROM users) || chr(124) || (SELECT count(*) FROM raffles)')"
if [[ "$counts" == "0|0" ]]; then
  BLACKBOX_RUNTIME_DIR="$RUNTIME_DIR" node "$SCRIPT_DIR/prepare-fixtures.mjs"
elif [[ "$counts" == "3|2" && -f "$RUNTIME_DIR/fixture-manifest.pending.json" ]]; then
  printf 'Reanudando validación del manifiesto pendiente sin recrear fixtures.\n'
else
  fail "La base no está vacía o no corresponde a un manifiesto pendiente controlado"
fi

[[ "$BLACKBOX_ADMIN_EMAIL" =~ ^[a-z0-9._+-]+@example\.test$ ]] || fail "Correo ADMIN sintético inesperado"
[[ "$BLACKBOX_MISSING_RAFFLE_ID" =~ ^[0-9a-f-]{36}$ ]] || fail "UUID ausente inesperado"

admin_role="$(docker exec "$DB_CONTAINER" psql -At -U "$BLACKBOX_DB_USER" -d "$BLACKBOX_DB_NAME" \
  -c "SELECT role FROM users WHERE email='$BLACKBOX_ADMIN_EMAIL'")"
if [[ "$admin_role" == "USER" ]]; then
  updated="$(docker exec "$DB_CONTAINER" psql -At -U "$BLACKBOX_DB_USER" -d "$BLACKBOX_DB_NAME" \
    -c "WITH changed AS (UPDATE users SET role='ADMIN' WHERE email='$BLACKBOX_ADMIN_EMAIL' AND role='USER' RETURNING id) SELECT count(*) FROM changed")"
  [[ "$updated" == "1" ]] || fail "No se pudo establecer exactamente un ADMIN sintético"
elif [[ "$admin_role" != "ADMIN" ]]; then
  fail "La cuenta ADMIN sintética tiene un rol inesperado"
fi

validation="$(docker exec "$DB_CONTAINER" psql -At -U "$BLACKBOX_DB_USER" -d "$BLACKBOX_DB_NAME" \
  -c "SELECT (SELECT count(*) FROM users WHERE role='USER') || chr(124) || (SELECT count(*) FROM users WHERE role='ADMIN') || chr(124) || (SELECT count(*) FROM raffles) || chr(124) || (SELECT count(*) FROM participants WHERE deleted_at IS NULL) || chr(124) || (SELECT count(*) FROM prizes) || chr(124) || (SELECT count(*) FROM executions WHERE status='SUCCESS') || chr(124) || (SELECT count(*) FROM results) || chr(124) || (SELECT count(*) FROM raffles WHERE id='$BLACKBOX_MISSING_RAFFLE_ID'::uuid)")"
[[ "$validation" == "2|1|2|2|2|1|1|0" ]] || fail "Conteos o ausencia del UUID no coinciden con el fixture mínimo"

mv "$RUNTIME_DIR/fixture-manifest.pending.json" "$RUNTIME_DIR/fixture-manifest.private.json"
chmod 600 "$RUNTIME_DIR/fixture-manifest.private.json" "$RUNTIME_DIR/bruno-vars.local.env"
printf '%s\n' \
  'Cuentas: 2 USER + 1 ADMIN' \
  'Sorteos: A propio DRAFT privado + B ajeno FINISHED privado' \
  'Recursos: 2 participantes + 2 premios + 1 ejecución SUCCESS + 1 resultado' \
  'UUID inexistente: verificado ausente en la base blackbox' \
  > "$RUNTIME_DIR/fixture-summary.txt"
chmod 600 "$RUNTIME_DIR/fixture-summary.txt"
printf 'Fixtures blackbox validados y manifiesto privado finalizado.\n'

