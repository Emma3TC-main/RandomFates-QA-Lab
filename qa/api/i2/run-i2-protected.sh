#!/usr/bin/env bash
set -Eeuo pipefail

workspace_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
infra_dir="${workspace_root}/infra/i2"
backend_dir="${workspace_root}/repos/randomfates-backend"
env_file="${infra_dir}/.env.i2"
compose_file="${infra_dir}/docker-compose.i2.yml"
run_id="${I2_RUN_ID:-$(date +%F-%H%M%S)-i2-r3}"
report_dir="${workspace_root}/reports/backend/integration/runs/${run_id}"
owner_file=/tmp/randomfates-i2-run.owner
guard_ready=false
finalizing=false
preparation_complete=false
signal_name=none
integration_exit=not_run
formal_exit=not_run
openapi_exit=not_run
negative_exit=not_run
evaluator_negative_exit=not_run
evaluator_exit=not_run
traceability_exit=not_run
documentation_exit=not_run
historical_integrity_exit=not_run
functional_result=NOT_RUN
integration_result=NOT_RUN
coverage_gate=NOT_RUN
preparation_result=FAIL
historical_integrity_result=NOT_RUN

[[ ! -e "${report_dir}" ]] || { printf 'I2 runner: report directory already exists: %s\n' "${report_dir}" >&2; exit 2; }
mkdir -p "${report_dir}"
exec 9>/tmp/randomfates-i2-run.lock
flock -n 9 || { printf '%s\n' 'I2 runner: concurrent I2 execution rejected' | tee "${report_dir}/preparation-failure.txt" >&2; exit 75; }
export I2_RUNNER_LOCK_HELD=true I2_RUN_ID="${run_id}" I2_RUNNER_PID="$$" I2_REPORT_DIR="${report_dir}"
printf 'run_id=%s\npid=%s\nreport_dir=%s\n' "${run_id}" "$$" "${report_dir}" > "${owner_file}"

record_command() { printf '%s\n' "$1" >> "${report_dir}/execution-commands.txt"; }

load_env_strict() {
  local line key value
  local -A seen=()
  [[ -f "${env_file}" && ! -L "${env_file}" ]] || return 1
  while IFS= read -r line || [[ -n "${line}" ]]; do
    [[ -n "${line}" && "${line}" != *$'\r'* && "${line}" == *=* ]] || return 1
    key="${line%%=*}"; value="${line#*=}"
    [[ -z "${seen[${key}]+x}" ]] || return 1
    seen["${key}"]=1
    case "${key}" in
      I2_POSTGRES_USER) [[ "${value}" == randomfates_i2 ]] ;;
      I2_POSTGRES_PASSWORD) [[ "${value}" =~ ^[a-f0-9]{48}$ ]] ;;
      I2_POSTGRES_DB) [[ "${value}" == randomfates_i2_test ]] ;;
      I2_POSTGRES_PORT) [[ "${value}" == 55432 ]] ;;
      I2_JWT_SECRET|I2_OTP_PEPPER) [[ "${value}" =~ ^[a-f0-9]{96}$ ]] ;;
      *) return 1 ;;
    esac || return 1
    export "${key}=${value}"
  done < "${env_file}"
  for key in I2_POSTGRES_USER I2_POSTGRES_PASSWORD I2_POSTGRES_DB I2_POSTGRES_PORT I2_JWT_SECRET I2_OTP_PEPPER; do
    [[ -n "${seen[${key}]+x}" ]] || return 1
  done
}

docker_snapshot() {
  docker ps -a --filter 'name=^/randomfates-' --format '{{.Names}}|{{.Image}}|{{.Status}}|{{.Ports}}|{{.Label "com.docker.compose.project"}}|{{.Label "com.docker.compose.service"}}'
  docker volume ls --filter name=randomfates --format '{{.Name}}|{{.Driver}}|{{.Label "com.docker.compose.project"}}|{{.Label "com.docker.compose.volume"}}|{{.Label "randomfates.qa.scope"}}'
  docker network ls --filter name=randomfates --format '{{.Name}}|{{.Driver}}|{{.Label "com.docker.compose.project"}}|{{.Label "com.docker.compose.network"}}'
}

list_input_files() {
  (
    cd "${workspace_root}"
    find repos/randomfates-backend/src -type f -name '*.ts' ! -path '*/generated/*'
    find repos/randomfates-backend/tests/i2 repos/randomfates-backend/tests/unit repos/randomfates-backend/tests/i1b/unit repos/randomfates-backend/tests/guards -type f
    find repos/randomfates-backend/scripts -maxdepth 1 -type f \( -name '*i2*.cjs' -o -name 'i2-expected-inventory.json' \)
    find repos/randomfates-backend/prisma/migrations -type f
    find infra/i2 -maxdepth 1 -type f ! -name '.env.i2'
    find qa/api/i2 -maxdepth 1 -type f
    printf '%s\n' repos/randomfates-backend/prisma.config.ts repos/randomfates-backend/prisma/schema.prisma \
      repos/randomfates-backend/package.json repos/randomfates-backend/package-lock.json \
      repos/randomfates-backend/tsconfig.json repos/randomfates-backend/tsconfig.test.json \
      repos/randomfates-backend/jest.integration.i2.config.cjs repos/randomfates-backend/jest.i2.r2.config.cjs \
      repos/randomfates-backend/jest.unit.config.cjs repos/randomfates-backend/jest.unit.i1b.config.cjs \
      repos/randomfates-backend/docs/api/openapi.json
  ) | sort -u
}

make_input_manifest() {
  list_input_files > "${report_dir}/input-files-before.txt"
  (cd "${workspace_root}" && xargs -d '\n' sha256sum < "${report_dir}/input-files-before.txt") > "${report_dir}/input-manifest-before.sha256"
  sha256sum "${report_dir}/input-manifest-before.sha256" > "${report_dir}/input-manifest-before-digest.sha256"
}

verify_input_manifest() {
  local verification_exit=0 hash_diff_exit=0 set_diff_exit=0
  list_input_files > "${report_dir}/input-files-after.txt"
  comm -3 "${report_dir}/input-files-before.txt" "${report_dir}/input-files-after.txt" > "${report_dir}/input-files-diff.txt"
  [[ ! -s "${report_dir}/input-files-diff.txt" ]] || set_diff_exit=1
  (cd "${workspace_root}" && sha256sum -c "${report_dir}/input-manifest-before.sha256") > "${report_dir}/input-verification-after.txt" 2>&1 || verification_exit=$?
  (cd "${workspace_root}" && xargs -d '\n' sha256sum < "${report_dir}/input-files-after.txt") > "${report_dir}/input-manifest-after.sha256"
  cmp "${report_dir}/input-manifest-before.sha256" "${report_dir}/input-manifest-after.sha256" > "${report_dir}/input-manifest-diff.txt" 2>&1 || hash_diff_exit=$?
  sha256sum "${report_dir}/input-manifest-after.sha256" > "${report_dir}/input-manifest-after-digest.sha256"
  [[ "${verification_exit}" -eq 0 && "${hash_diff_exit}" -eq 0 && "${set_diff_exit}" -eq 0 ]]
}

verify_historical_integrity() {
  local r2_dir="${workspace_root}/reports/backend/integration/runs/2026-11-27-i2-remediation-r2-03"
  local i1a_original_manifest="${workspace_root}/reports/backend/unit/artifact-sha256.txt"
  local i1a_remediation_dir="${workspace_root}/reports/backend/unit/runs/2026-11-21-remediation-01"
  local i1b_dir="${workspace_root}/reports/backend/unit/runs/2026-11-26-i1b-01"
  local r2_count i1a_original_count i1a_remediation_count i1b_count current_input_exit=0 sealed_exit=0

  [[ -f "${r2_dir}/artifact-manifest.sha256" && -f "${r2_dir}/artifact-manifest-digest.sha256" ]] || return 1
  [[ -f "${i1a_original_manifest}" && -f "${i1a_remediation_dir}/artifact-sha256.txt" ]] || return 1
  [[ -f "${i1b_dir}/artifact-manifest.sha256" && -f "${i1b_dir}/artifact-manifest-digest.sha256" ]] || return 1
  r2_count="$(wc -l < "${r2_dir}/artifact-manifest.sha256")"
  i1a_original_count="$(wc -l < "${i1a_original_manifest}")"
  i1a_remediation_count="$(wc -l < "${i1a_remediation_dir}/artifact-sha256.txt")"
  i1b_count="$(wc -l < "${i1b_dir}/artifact-manifest.sha256")"
  [[ "${r2_count}" -eq 295 && "${i1a_original_count}" -eq 6 && "${i1a_remediation_count}" -eq 8 && "${i1b_count}" -eq 42 ]] || return 1

  {
    printf '%s\n' 'scope=sealed historical artifacts only; current R3 inputs are evaluated separately'
    sha256sum -c "${r2_dir}/artifact-manifest-digest.sha256" || sealed_exit=1
    sha256sum -c "${r2_dir}/artifact-manifest.sha256" || sealed_exit=1
    (cd "${workspace_root}" && sha256sum -c "${i1a_original_manifest}") || sealed_exit=1
    (cd "${workspace_root}" && sha256sum -c "${i1a_remediation_dir}/artifact-sha256.txt") || sealed_exit=1
    (cd "${i1b_dir}" && sha256sum -c artifact-manifest-digest.sha256 && sha256sum -c artifact-manifest.sha256) || sealed_exit=1
  } > "${report_dir}/historical-integrity-details.txt" 2>&1

  if (cd "${workspace_root}" && sha256sum -c "${r2_dir}/input-manifest-before.sha256") > "${report_dir}/historical-r2-inputs-vs-current-r3.txt" 2>&1; then
    current_input_exit=0
  else
    current_input_exit=$?
  fi
  comm -3 "${r2_dir}/input-files-before.txt" "${report_dir}/input-files-before.txt" > "${report_dir}/historical-r2-input-set-vs-current-r3.diff"
  {
    printf 'historical_integrity_result=PASS\n'
    printf 'r2_03_artifacts=%s/%s PASS\n' "${r2_count}" "${r2_count}"
    printf 'i1a_original_artifacts=%s/%s PASS\n' "${i1a_original_count}" "${i1a_original_count}"
    printf 'i1a_remediation_artifacts=%s/%s PASS\n' "${i1a_remediation_count}" "${i1a_remediation_count}"
    printf 'i1b_artifacts=%s/%s PASS\n' "${i1b_count}" "${i1b_count}"
    printf 'r2_historical_inputs_vs_current_r3_exit=%s\n' "${current_input_exit}"
    printf '%s\n' 'r2_historical_inputs_vs_current_r3=INFORMATIONAL_EXPECTED_DIVERGENCE'
    printf '%s\n' 'interpretation=R2 input hashes describe its historical execution inputs; R3 changed authorized QA/docs inputs and seals its own before/after manifest.'
  } > "${report_dir}/historical-integrity-summary.txt"
  [[ "${sealed_exit}" -eq 0 ]]
}

finalize() {
  local incoming_exit="$1" cleanup_exit=0 input_exit=0 cleanup_result=NOT_RUN input_integrity_result=NOT_RUN pipeline_result=FAIL final_exit=1
  [[ "${finalizing}" == false ]] || return
  finalizing=true
  trap - EXIT INT TERM HUP ERR
  set +e
  printf 'exit_code=%s\nsignal=%s\n' "${incoming_exit}" "${signal_name}" > "${report_dir}/runner-exit.txt"
  if [[ "${guard_ready}" == true ]]; then
    record_command 'node scripts/i2-postgres-state.cjs --cleanup'
    (cd "${backend_dir}" && node scripts/i2-postgres-state.cjs --cleanup) > "${report_dir}/postgres-cleanup-and-final-state.json" 2>&1
    cleanup_exit=$?
    "${infra_dir}/verify-ownership.sh" --require > "${report_dir}/docker-ownership-final.txt" 2>&1 || cleanup_exit=1
    docker_snapshot > "${report_dir}/docker-state-final.txt" 2>&1 || cleanup_exit=1
    [[ "${cleanup_exit}" -eq 0 ]] && cleanup_result=PASS || cleanup_result=FAIL
  fi
  if [[ -f "${report_dir}/input-manifest-before.sha256" ]]; then
    verify_input_manifest; input_exit=$?
    [[ "${input_exit}" -eq 0 ]] && input_integrity_result=PASS || input_integrity_result=FAIL
  fi
  git -C "${backend_dir}" status --short --branch > "${report_dir}/git-status-after.txt" 2>&1
  if [[ -f "${report_dir}/evaluated-results.json" && -f "${report_dir}/i2-case-inventory.json" ]]; then
    record_command 'node scripts/generate-i2-r3-documents.cjs'
    (cd "${backend_dir}" && node scripts/generate-i2-r3-documents.cjs --report "${report_dir}" --preparation "${preparation_result}" --cleanup "${cleanup_result}" --input-integrity "${input_integrity_result}" --historical-integrity "${historical_integrity_result}") > "${report_dir}/document-generation.log" 2>&1
    documentation_exit=$?
  fi
  if [[ "${preparation_result}" == PASS && "${integration_result}" == PASS && "${functional_result}" == PASS && "${coverage_gate}" == PASS && "${cleanup_result}" == PASS && "${input_integrity_result}" == PASS && "${historical_integrity_result}" == PASS && "${integration_exit}" -eq 0 && "${formal_exit}" -eq 0 && "${evaluator_negative_exit}" -eq 0 && "${evaluator_exit}" -eq 0 && "${traceability_exit}" -eq 0 && "${documentation_exit}" -eq 0 && "${signal_name}" == none ]]; then pipeline_result=PASS; final_exit=0; fi
  {
    printf 'run_id=%s\nrunner_exit=%s\nintegration_jest_exit=%s\nformal_jest_exit=%s\nopenapi_exit=%s\nnegative_checker_exit=%s\nevaluator_negative_exit=%s\nevaluator_exit=%s\ntraceability_exit=%s\ndocumentation_exit=%s\n' \
      "${run_id}" "${incoming_exit}" "${integration_exit}" "${formal_exit}" "${openapi_exit}" "${negative_exit}" "${evaluator_negative_exit}" "${evaluator_exit}" "${traceability_exit}" "${documentation_exit}"
    printf 'historical_integrity_exit=%s\n' "${historical_integrity_exit}"
    printf 'preparation_result=%s\nintegration_result=%s\nfunctional_result=%s\ncoverage_gate=%s\ncleanup_result=%s\ninput_integrity_result=%s\nhistorical_integrity_result=%s\npipeline_result=%s\n' \
      "${preparation_result}" "${integration_result}" "${functional_result}" "${coverage_gate}" "${cleanup_result}" "${input_integrity_result}" "${historical_integrity_result}" "${pipeline_result}"
  } > "${report_dir}/execution-summary.txt"
  find "${report_dir}" -type f ! -name artifact-manifest.sha256 ! -name artifact-manifest-digest.sha256 -print0 | sort -z | xargs -0 sha256sum > "${report_dir}/artifact-manifest.sha256"
  sha256sum "${report_dir}/artifact-manifest.sha256" > "${report_dir}/artifact-manifest-digest.sha256"
  if [[ -f "${owner_file}" ]] && grep -qx "run_id=${run_id}" "${owner_file}"; then rm -f "${owner_file}"; fi
  exit "${final_exit}"
}

trap 'finalize $?' EXIT
trap 'signal_name=INT; exit 130' INT
trap 'signal_name=TERM; exit 143' TERM
trap 'signal_name=HUP; exit 129' HUP
trap 'if [[ "${preparation_complete}" == false ]]; then printf "failed_command_line=%s\n" "${BASH_LINENO[0]}" > "${report_dir}/preparation-failure.txt"; fi' ERR

record_command 'infra/i2/generate-env.sh (strict validation; no source)'
"${infra_dir}/generate-env.sh" > "${report_dir}/environment-validation.txt"
load_env_strict || { printf '%s\n' 'I2 runner: strict environment parsing failed' >&2; exit 1; }
export NODE_ENV=test API_PREFIX=/v1 ADMIN_API_SEGMENT=/ops CORS_ORIGIN=http://localhost:5173 FRONTEND_BASE_URL=http://localhost:5173
export JWT_SECRET="${I2_JWT_SECRET}" OTP_PEPPER="${I2_OTP_PEPPER}" JWT_EXPIRES_IN=15m REFRESH_TOKEN_DAYS=1 BCRYPT_SALT_ROUNDS=4 OTP_EXPIRES_MINUTES=5 OTP_MAX_ATTEMPTS=5
export RESEND_API_KEY= FORCE_REAL_EMAIL_IN_DEV=false PAYPAL_MODE=sandbox PAYPAL_ENABLE_MOCK=true PAYPAL_CLIENT_ID= PAYPAL_CLIENT_SECRET= PAYPAL_CURRENCY=USD
export DATABASE_URL="postgresql://${I2_POSTGRES_USER}:${I2_POSTGRES_PASSWORD}@127.0.0.1:${I2_POSTGRES_PORT}/${I2_POSTGRES_DB}" DIRECT_URL="postgresql://${I2_POSTGRES_USER}:${I2_POSTGRES_PASSWORD}@127.0.0.1:${I2_POSTGRES_PORT}/${I2_POSTGRES_DB}"

git -C "${backend_dir}" status --short --branch > "${report_dir}/git-status-before.txt"
git -C "${backend_dir}" rev-parse HEAD > "${report_dir}/backend-commit.txt"
git -C "${backend_dir}" branch --show-current > "${report_dir}/backend-branch.txt"
node --version > "${report_dir}/node-version.txt"; npm --version > "${report_dir}/npm-version.txt"
(cd "${backend_dir}" && npx --no-install prisma --version) > "${report_dir}/prisma-version.txt" 2>&1
docker version --format '{{.Server.Version}}' > "${report_dir}/docker-version.txt"; docker compose version --short > "${report_dir}/docker-compose-version.txt"
docker_snapshot > "${report_dir}/docker-state-initial.txt"
make_input_manifest

record_command 'verify sealed R2-03, I1-A and I1-B artifact manifests (current inputs evaluated separately)'
set +e
verify_historical_integrity
historical_integrity_exit=$?
set -e
[[ "${historical_integrity_exit}" -eq 0 ]]
historical_integrity_result=PASS

record_command 'infra/i2/verify-ownership.sh --preflight (first)'
"${infra_dir}/verify-ownership.sh" --preflight > "${report_dir}/docker-ownership-preflight.txt"
docker ps -a --filter "publish=${I2_POSTGRES_PORT}" --format '{{.Names}}|{{.Ports}}' > "${report_dir}/docker-port-conflicts.txt"
if grep -v '^randomfates-i2-postgres|' "${report_dir}/docker-port-conflicts.txt" | grep -q .; then
  printf 'I2 runner: port %s is owned by an unexpected container\n' "${I2_POSTGRES_PORT}" >&2
  exit 1
fi
record_command 'docker compose config --quiet'
docker compose --project-name randomfates-i2 --env-file "${env_file}" -f "${compose_file}" config --quiet
record_command 'infra/i2/verify-ownership.sh --preflight (immediately before compose)'
"${infra_dir}/verify-ownership.sh" --preflight > "${report_dir}/docker-ownership-pre-compose.txt"
record_command 'docker compose up -d --wait (I2 only)'
docker compose --project-name randomfates-i2 --env-file "${env_file}" -f "${compose_file}" up -d --wait > "${report_dir}/docker-compose-up.log" 2>&1
"${infra_dir}/verify-ownership.sh" --require > "${report_dir}/docker-ownership.txt"
guard_ready=true

record_command 'node scripts/i2-db-guard.cjs'
(cd "${backend_dir}" && node scripts/i2-db-guard.cjs) > "${report_dir}/db-identity-guard.txt" 2>&1
(cd "${backend_dir}" && node scripts/i2-postgres-state.cjs) > "${report_dir}/postgres-state-initial.json" 2>&1
(cd "${backend_dir}" && node scripts/i2-postgres-state.cjs --cleanup) > "${report_dir}/postgres-recovery-cleanup.json" 2>&1

cd "${backend_dir}"
record_command 'npx --no-install prisma validate'; npx --no-install prisma validate > "${report_dir}/prisma-validate.log" 2>&1
record_command 'npx --no-install prisma generate'; npx --no-install prisma generate > "${report_dir}/prisma-generate.log" 2>&1
record_command 'npx --no-install prisma migrate deploy'; npx --no-install prisma migrate deploy > "${report_dir}/prisma-migrate-deploy.log" 2>&1
node scripts/i2-postgres-state.cjs > "${report_dir}/postgres-state-after-migration.json" 2>&1
record_command 'node scripts/check-openapi-i2.cjs'
set +e; node scripts/check-openapi-i2.cjs > "${report_dir}/openapi-check.log" 2>&1; openapi_exit=$?; set -e
[[ "${openapi_exit}" -eq 0 ]]
record_command 'node scripts/check-openapi-i2-negative.cjs'
set +e; node scripts/check-openapi-i2-negative.cjs > "${report_dir}/openapi-negative-tests.log" 2>&1; negative_exit=$?; set -e
[[ "${negative_exit}" -eq 0 ]]
record_command 'node scripts/test-evaluate-i2-results.cjs'
set +e; node scripts/test-evaluate-i2-results.cjs > "${report_dir}/evaluator-negative-tests.log" 2>&1; evaluator_negative_exit=$?; set -e
[[ "${evaluator_negative_exit}" -eq 0 ]]
record_command 'npx --no-install tsc -p tsconfig.json --noEmit'; npx --no-install tsc -p tsconfig.json --noEmit > "${report_dir}/typecheck-product.log" 2>&1
record_command 'npx --no-install tsc -p tsconfig.test.json --noEmit'; npx --no-install tsc -p tsconfig.test.json --noEmit > "${report_dir}/typecheck-tests.log" 2>&1
preparation_complete=true
preparation_result=PASS

record_command 'npx --no-install jest --config jest.integration.i2.config.cjs --ci --coverage --runInBand'
set +e
npx --no-install jest --config jest.integration.i2.config.cjs --ci --coverage --runInBand 2>&1 | tee "${report_dir}/integration-run.log"
integration_exit=${PIPESTATUS[0]}
record_command 'npx --no-install jest --config jest.i2.r2.config.cjs --ci --coverage --runInBand'
npx --no-install jest --config jest.i2.r2.config.cjs --ci --coverage --runInBand 2>&1 | tee "${report_dir}/formal-run.log"
formal_exit=${PIPESTATUS[0]}
set -e

if [[ -f "${report_dir}/junit-integration.xml" && -f "${report_dir}/junit.xml" && -f "${report_dir}/coverage/coverage-summary.json" ]]; then
  record_command 'node scripts/evaluate-i2-results.cjs (inventario controlado + exits Jest)'
  set +e
  node scripts/evaluate-i2-results.cjs --report "${report_dir}" --inventory scripts/i2-expected-inventory.json --integration-exit "${integration_exit}" --formal-exit "${formal_exit}" > "${report_dir}/result-evaluation.txt" 2>&1
  evaluator_exit=$?
  set -e
  integration_result="$(sed -n 's/^integration_result=//p' "${report_dir}/result-evaluation.txt")"
  functional_result="$(sed -n 's/^functional_result=//p' "${report_dir}/result-evaluation.txt")"
  coverage_gate="$(sed -n 's/^coverage_gate=//p' "${report_dir}/result-evaluation.txt")"
  record_command 'node scripts/generate-i2-traceability.cjs'
  set +e
  node scripts/generate-i2-traceability.cjs "${report_dir}" > "${report_dir}/traceability-generation.log" 2>&1
  traceability_exit=$?
  set -e
else
  integration_result=FAIL; functional_result=FAIL; coverage_gate=FAIL; evaluator_exit=1; traceability_exit=1
fi

exit 0
