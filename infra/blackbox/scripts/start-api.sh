#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
load_blackbox_env
"$SCRIPT_DIR/assert-isolation.sh" running

mkdir -p "$RUNTIME_DIR"
chmod 700 "$RUNTIME_DIR"
pid_file="$RUNTIME_DIR/api.pid"
log_file="$RUNTIME_DIR/api.private.log"

if [[ -f "$pid_file" ]] && kill -0 "$(cat "$pid_file")" 2>/dev/null; then
  fail "La API blackbox ya está activa"
fi
! ss -ltnH "sport = :$BLACKBOX_API_PORT" | grep -q . || fail "El puerto API ya está ocupado"

url="$(database_url)"
umask 077
(
  cd "$BACKEND_DIR"
  nohup setsid env \
    NODE_ENV=development \
    NODE_OPTIONS="--require=$SCRIPT_DIR/bind-loopback.cjs" \
    PORT="$BLACKBOX_API_PORT" \
    API_PREFIX=/v1 \
    ADMIN_API_SEGMENT=/ops \
    DATABASE_URL="$url" \
    DIRECT_URL="$url" \
    CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173 \
    FRONTEND_BASE_URL=http://localhost:5173 \
    JWT_SECRET="$BLACKBOX_JWT_SECRET" \
    JWT_EXPIRES_IN=30m \
    REFRESH_TOKEN_DAYS=1 \
    BCRYPT_SALT_ROUNDS=10 \
    OTP_EXPIRES_MINUTES=5 \
    OTP_MAX_ATTEMPTS=5 \
    OTP_PEPPER="$BLACKBOX_OTP_PEPPER" \
    RESEND_API_KEY= \
    MAIL_FROM=blackbox@example.test \
    FORCE_REAL_EMAIL_IN_DEV=false \
    PAYPAL_MODE=sandbox \
    PAYPAL_CLIENT_ID= \
    PAYPAL_CLIENT_SECRET= \
    PAYPAL_ENABLE_MOCK=false \
    npm run dev > "$log_file" 2>&1 &
  printf '%s\n' "$!" > "$pid_file"
)
chmod 600 "$pid_file" "$log_file"

for _ in $(seq 1 30); do
  if curl --silent --fail "http://127.0.0.1:$BLACKBOX_API_PORT/v1/health" >/dev/null; then
    printf 'API blackbox activa en http://127.0.0.1:%s/v1.\n' "$BLACKBOX_API_PORT"
    exit 0
  fi
  sleep 1
done
fail "La API no respondió; revise el log privado"

