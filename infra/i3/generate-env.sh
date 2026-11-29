#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
env_file="${script_dir}/.env.i3"

validate_env_file() {
  local file="$1" key value line_number=0
  local -A seen=()
  [[ -f "${file}" && ! -L "${file}" ]] || return 1
  [[ "$(stat -c '%u' "${file}")" == "$(id -u)" ]] || return 1
  [[ "$(stat -c '%a' "${file}")" == 600 ]] || return 1
  while IFS= read -r line || [[ -n "${line}" ]]; do
    line_number=$((line_number + 1))
    [[ -n "${line}" && "${line}" != *$'\r'* && "${line}" == *=* ]] || return 1
    key="${line%%=*}"; value="${line#*=}"
    [[ -z "${seen[${key}]+x}" ]] || return 1
    seen["${key}"]=1
    case "${key}" in
      I3_POSTGRES_USER) [[ "${value}" == randomfates_i3 ]] ;;
      I3_POSTGRES_PASSWORD) [[ "${value}" =~ ^[a-f0-9]{48}$ ]] ;;
      I3_POSTGRES_DB) [[ "${value}" == randomfates_i3_test ]] ;;
      I3_POSTGRES_PORT) [[ "${value}" == 55433 ]] ;;
      I3_JWT_SECRET|I3_OTP_PEPPER) [[ "${value}" =~ ^[a-f0-9]{96}$ ]] ;;
      *) return 1 ;;
    esac || return 1
  done < "${file}"
  for key in I3_POSTGRES_USER I3_POSTGRES_PASSWORD I3_POSTGRES_DB I3_POSTGRES_PORT I3_JWT_SECRET I3_OTP_PEPPER; do
    [[ -n "${seen[${key}]+x}" ]] || return 1
  done
}

if [[ ! -e "${env_file}" ]]; then
  umask 077
  db_password="$(openssl rand -hex 24)"
  jwt_secret="$(openssl rand -hex 48)"
  otp_pepper="$(openssl rand -hex 48)"
  {
    printf '%s\n' I3_POSTGRES_USER=randomfates_i3
    printf 'I3_POSTGRES_PASSWORD=%s\n' "${db_password}"
    printf '%s\n' I3_POSTGRES_DB=randomfates_i3_test I3_POSTGRES_PORT=55433
    printf 'I3_JWT_SECRET=%s\n' "${jwt_secret}"
    printf 'I3_OTP_PEPPER=%s\n' "${otp_pepper}"
  } > "${env_file}"
  chmod 600 "${env_file}"
  unset db_password jwt_secret otp_pepper
fi

validate_env_file "${env_file}"
printf '%s\n' 'I3 synthetic environment validation: PASS'
