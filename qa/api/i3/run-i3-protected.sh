#!/usr/bin/env bash
set -Eeuo pipefail

workspace_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
infra_dir="${workspace_root}/infra/i3"
backend_dir="${workspace_root}/repos/randomfates-backend"
env_file="${infra_dir}/.env.i3"
compose_file="${infra_dir}/docker-compose.i3.yml"
run_id="${I3_RUN_ID:-$(date +%F-%H%M%S)-i3-f1}"
report_dir="${workspace_root}/reports/backend/integration/runs/${run_id}"
owner_file=/tmp/randomfates-i3-run.owner
jest_exit=not_run
cleanup_exit=not_run
preparation=FAIL

[[ ! -e "${report_dir}" ]] || { printf 'I3 report directory exists: %s\n' "${report_dir}" >&2; exit 2; }
mkdir -p "${report_dir}"
exec 9>/tmp/randomfates-i3-run.lock
flock -n 9 || { printf '%s\n' 'I3 concurrent runner rejected' >&2; exit 75; }
printf 'run_id=%s\npid=%s\nreport_dir=%s\n' "${run_id}" "$$" "${report_dir}" > "${owner_file}"

load_env_strict() {
  local line key value
  local -A seen=()
  [[ -f "${env_file}" && ! -L "${env_file}" && "$(stat -c '%a' "${env_file}")" == 600 ]] || return 1
  while IFS= read -r line || [[ -n "${line}" ]]; do
    [[ -n "${line}" && "${line}" == *=* && "${line}" != *$'\r'* ]] || return 1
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
    export "${key}=${value}"
  done < "${env_file}"
  for key in I3_POSTGRES_USER I3_POSTGRES_PASSWORD I3_POSTGRES_DB I3_POSTGRES_PORT I3_JWT_SECRET I3_OTP_PEPPER; do [[ -n "${seen[${key}]+x}" ]] || return 1; done
}

finalize() {
  local incoming="$1" final_exit=1 functional=FAIL
  trap - EXIT INT TERM HUP
  set +e
  if [[ "${preparation}" == PASS ]]; then
    (cd "${backend_dir}" && node scripts/i3-postgres-state.cjs --cleanup) > "${report_dir}/postgres-final-cleanup.json" 2>&1
    cleanup_exit=$?
    "${infra_dir}/verify-ownership.sh" --require > "${report_dir}/docker-ownership-final.txt" 2>&1 || cleanup_exit=1
  fi
  git -C "${backend_dir}" status --short --branch > "${report_dir}/git-status-after.txt" 2>&1
  [[ "${jest_exit}" != not_run && "${jest_exit}" -eq 0 ]] && functional=PASS
  {
    printf 'run_id=%s\n' "${run_id}"
    printf 'preparation=%s\n' "${preparation}"
    printf 'jest_exit=%s\n' "${jest_exit}"
    printf 'functional_result=%s\n' "${functional}"
    printf 'cleanup_exit=%s\n' "${cleanup_exit}"
    printf 'incoming_exit=%s\n' "${incoming}"
  } > "${report_dir}/execution-summary.txt"
  find "${report_dir}" -type f ! -name artifact-manifest.sha256 ! -name artifact-manifest-digest.sha256 -print0 | sort -z | xargs -0 sha256sum > "${report_dir}/artifact-manifest.sha256"
  sha256sum "${report_dir}/artifact-manifest.sha256" > "${report_dir}/artifact-manifest-digest.sha256"
  if [[ -f "${owner_file}" ]] && grep -qx "run_id=${run_id}" "${owner_file}"; then rm -f "${owner_file}"; fi
  if [[ "${preparation}" == PASS && "${cleanup_exit}" -eq 0 && "${jest_exit}" != not_run ]]; then final_exit="${jest_exit}"; fi
  exit "${final_exit}"
}
trap 'finalize $?' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP

"${infra_dir}/generate-env.sh" > "${report_dir}/environment-validation.txt"
load_env_strict
export NODE_ENV=test API_PREFIX=/v1 ADMIN_API_SEGMENT=/ops CORS_ORIGIN=http://localhost:5173 FRONTEND_BASE_URL=http://localhost:5173
export JWT_SECRET="${I3_JWT_SECRET}" OTP_PEPPER="${I3_OTP_PEPPER}" JWT_EXPIRES_IN=15m REFRESH_TOKEN_DAYS=1 BCRYPT_SALT_ROUNDS=4 OTP_EXPIRES_MINUTES=5 OTP_MAX_ATTEMPTS=5
export RESEND_API_KEY= FORCE_REAL_EMAIL_IN_DEV=false PAYPAL_MODE=sandbox PAYPAL_ENABLE_MOCK=true PAYPAL_CLIENT_ID= PAYPAL_CLIENT_SECRET= PAYPAL_CURRENCY=USD
export DATABASE_URL="postgresql://${I3_POSTGRES_USER}:${I3_POSTGRES_PASSWORD}@127.0.0.1:${I3_POSTGRES_PORT}/${I3_POSTGRES_DB}"
export DIRECT_URL="${DATABASE_URL}" I3_REPORT_DIR="${report_dir}" I3_RUN_ID="${run_id}"

git -C "${backend_dir}" branch --show-current > "${report_dir}/backend-branch.txt"
git -C "${backend_dir}" rev-parse HEAD > "${report_dir}/backend-commit.txt"
git -C "${backend_dir}" status --short --branch > "${report_dir}/git-status-before.txt"
node --version > "${report_dir}/node-version.txt"
docker version --format '{{.Server.Version}}' > "${report_dir}/docker-version.txt"
docker compose version --short > "${report_dir}/docker-compose-version.txt"

"${infra_dir}/verify-ownership.sh" --preflight > "${report_dir}/docker-ownership-preflight.txt"
docker ps -a --filter "publish=${I3_POSTGRES_PORT}" --format '{{.Names}}|{{.Ports}}' > "${report_dir}/docker-port-conflicts.txt"
if grep -v '^randomfates-i3-postgres|' "${report_dir}/docker-port-conflicts.txt" | grep -q .; then printf '%s\n' 'I3 port owned by unexpected container' >&2; exit 1; fi
docker compose --project-name randomfates-i3 --env-file "${env_file}" -f "${compose_file}" config --quiet
"${infra_dir}/verify-ownership.sh" --preflight > "${report_dir}/docker-ownership-pre-compose.txt"
docker compose --project-name randomfates-i3 --env-file "${env_file}" -f "${compose_file}" up -d --wait > "${report_dir}/docker-compose-up.log" 2>&1
"${infra_dir}/verify-ownership.sh" --require > "${report_dir}/docker-ownership.txt"

cd "${backend_dir}"
npx --no-install prisma migrate deploy > "${report_dir}/prisma-migrate-deploy.log" 2>&1
node scripts/i3-postgres-state.cjs --cleanup > "${report_dir}/postgres-initial-cleanup.json"
node scripts/i3-postgres-state.cjs > "${report_dir}/postgres-identity-and-isolation.json"
npx --no-install tsc -p tsconfig.test.json --noEmit > "${report_dir}/typecheck-tests.log" 2>&1
preparation=PASS

set +e
npx --no-install jest --config jest.integration.i3.config.cjs --ci --runInBand 2>&1 | tee "${report_dir}/integration-run.log"
jest_exit=${PIPESTATUS[0]}
set -e
node scripts/i3-postgres-state.cjs > "${report_dir}/postgres-state-after-tests.json"
exit 0
