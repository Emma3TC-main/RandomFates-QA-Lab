#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"

[[ ! -e "$ENV_FILE" ]] || fail "$ENV_FILE ya existe; no se sobrescribe"
umask 077

db_password="$(openssl rand -hex 24)"
jwt_secret="$(openssl rand -hex 32)"
otp_pepper="$(openssl rand -hex 32)"
user_a_password="BbA-$(openssl rand -hex 18)"
user_b_password="BbB-$(openssl rand -hex 18)"
admin_password="BbAdmin-$(openssl rand -hex 18)"
missing_raffle_id="$(cat /proc/sys/kernel/random/uuid)"

{
  printf 'BLACKBOX_DB_NAME=randomfates_blackbox\n'
  printf 'BLACKBOX_DB_USER=randomfates_blackbox\n'
  printf 'BLACKBOX_DB_PASSWORD=%s\n' "$db_password"
  printf 'BLACKBOX_DB_PORT=55434\n'
  printf 'BLACKBOX_API_PORT=3001\n'
  printf 'BLACKBOX_JWT_SECRET=%s\n' "$jwt_secret"
  printf 'BLACKBOX_OTP_PEPPER=%s\n' "$otp_pepper"
  printf 'BLACKBOX_USER_A_EMAIL=bb.user.a@example.test\n'
  printf 'BLACKBOX_USER_A_PASSWORD=%s\n' "$user_a_password"
  printf 'BLACKBOX_USER_B_EMAIL=bb.user.b@example.test\n'
  printf 'BLACKBOX_USER_B_PASSWORD=%s\n' "$user_b_password"
  printf 'BLACKBOX_ADMIN_EMAIL=bb.admin@example.test\n'
  printf 'BLACKBOX_ADMIN_PASSWORD=%s\n' "$admin_password"
  printf 'BLACKBOX_MISSING_RAFFLE_ID=%s\n' "$missing_raffle_id"
} > "$ENV_FILE"
chmod 600 "$ENV_FILE"
printf 'Configuración local privada creada en %s (modo 600).\n' "$ENV_FILE"

