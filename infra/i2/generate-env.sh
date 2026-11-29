#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
env_file="${script_dir}/.env.i2"

validate_env_file() {
  local file="$1"
  local key value line_number=0
  local -A seen=()

  [[ -f "${file}" && ! -L "${file}" ]] || {
    printf '%s\n' 'I2 env validation: expected a regular, non-symlink file' >&2
    return 1
  }
  [[ "$(stat -c '%u' "${file}")" == "$(id -u)" ]] || {
    printf '%s\n' 'I2 env validation: unexpected file owner' >&2
    return 1
  }
  [[ "$(stat -c '%a' "${file}")" == "600" ]] || {
    printf '%s\n' 'I2 env validation: permissions must be 600' >&2
    return 1
  }

  while IFS= read -r line || [[ -n "${line}" ]]; do
    line_number=$((line_number + 1))
    [[ -n "${line}" && "${line}" != *$'\r'* && "${line}" == *=* ]] || {
      printf 'I2 env validation: malformed line %d\n' "${line_number}" >&2
      return 1
    }
    key="${line%%=*}"
    value="${line#*=}"
    [[ -z "${seen[${key}]+x}" ]] || {
      printf 'I2 env validation: duplicate key on line %d\n' "${line_number}" >&2
      return 1
    }
    seen["${key}"]=1
    case "${key}" in
      I2_POSTGRES_USER) [[ "${value}" == 'randomfates_i2' ]] ;;
      I2_POSTGRES_PASSWORD) [[ "${value}" =~ ^[a-f0-9]{48}$ ]] ;;
      I2_POSTGRES_DB) [[ "${value}" == 'randomfates_i2_test' ]] ;;
      I2_POSTGRES_PORT) [[ "${value}" == '55432' ]] ;;
      I2_JWT_SECRET|I2_OTP_PEPPER) [[ "${value}" =~ ^[a-f0-9]{96}$ ]] ;;
      *)
        printf 'I2 env validation: unexpected key on line %d\n' "${line_number}" >&2
        return 1
        ;;
    esac || {
      printf 'I2 env validation: invalid value for allowed key on line %d\n' "${line_number}" >&2
      return 1
    }
  done < "${file}"

  for key in I2_POSTGRES_USER I2_POSTGRES_PASSWORD I2_POSTGRES_DB I2_POSTGRES_PORT I2_JWT_SECRET I2_OTP_PEPPER; do
    [[ -n "${seen[${key}]+x}" ]] || {
      printf '%s\n' 'I2 env validation: required key missing' >&2
      return 1
    }
  done
}

if [[ -e "${env_file}" ]]; then
  validate_env_file "${env_file}"
  printf '%s\n' 'I2 synthetic environment validation: PASS'
  exit 0
fi

umask 077
db_password="$(openssl rand -hex 24)"
jwt_secret="$(openssl rand -hex 48)"
otp_pepper="$(openssl rand -hex 48)"

{
  printf '%s\n' 'I2_POSTGRES_USER=randomfates_i2'
  printf '%s\n' "I2_POSTGRES_PASSWORD=${db_password}"
  printf '%s\n' 'I2_POSTGRES_DB=randomfates_i2_test'
  printf '%s\n' 'I2_POSTGRES_PORT=55432'
  printf '%s\n' "I2_JWT_SECRET=${jwt_secret}"
  printf '%s\n' "I2_OTP_PEPPER=${otp_pepper}"
} > "${env_file}"

chmod 600 "${env_file}"
unset db_password jwt_secret otp_pepper
validate_env_file "${env_file}"
printf '%s\n' 'I2 synthetic environment generation: PASS'

