#!/usr/bin/env bash
set -euo pipefail

expected_project="randomfates-i2"
expected_container="randomfates-i2-postgres"
expected_volume="randomfates_i2_pgdata"
expected_network="randomfates-i2_default"
expected_service="postgres-i2"
expected_image="postgres:16-alpine"
expected_port="${I2_POSTGRES_PORT:-55432}"
mode="${1:---require}"

[[ "${mode}" == '--preflight' || "${mode}" == '--require' ]] || {
  printf '%s\n' 'Usage: verify-ownership.sh [--preflight|--require]' >&2
  exit 2
}

container_exists=false
volume_exists=false
network_exists=false
docker container inspect "${expected_container}" >/dev/null 2>&1 && container_exists=true
docker volume inspect "${expected_volume}" >/dev/null 2>&1 && volume_exists=true
docker network inspect "${expected_network}" >/dev/null 2>&1 && network_exists=true

if [[ "${mode}" == '--require' ]]; then
  [[ "${container_exists}" == true && "${volume_exists}" == true && "${network_exists}" == true ]] || {
    printf '%s\n' 'I2 ownership verification: required resources are missing' >&2
    exit 1
  }
fi

if [[ "${container_exists}" == true ]]; then
  container_name="$(docker inspect --format '{{.Name}}' "${expected_container}")"
  container_project="$(docker inspect --format '{{ index .Config.Labels "com.docker.compose.project" }}' "${expected_container}")"
  container_service="$(docker inspect --format '{{ index .Config.Labels "com.docker.compose.service" }}' "${expected_container}")"
  container_scope="$(docker inspect --format '{{ index .Config.Labels "randomfates.qa.scope" }}' "${expected_container}")"
  container_disposable="$(docker inspect --format '{{ index .Config.Labels "randomfates.qa.disposable" }}' "${expected_container}")"
  container_image="$(docker inspect --format '{{.Config.Image}}' "${expected_container}")"
  container_image_id="$(docker inspect --format '{{.Image}}' "${expected_container}")"
  expected_image_id="$(docker image inspect --format '{{.Id}}' "${expected_image}")"
  port_binding="$(docker inspect --format '{{with (index .NetworkSettings.Ports "5432/tcp")}}{{(index . 0).HostIp}}:{{(index . 0).HostPort}}{{end}}' "${expected_container}")"
  mount_identity="$(docker inspect --format '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Type}}|{{.Name}}|{{.Destination}}{{end}}{{end}}' "${expected_container}")"
  container_running="$(docker inspect --format '{{.State.Running}}' "${expected_container}")"
  container_health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{end}}' "${expected_container}")"

  [[ "${container_name}" == "/${expected_container}" ]]
  [[ "${container_project}" == "${expected_project}" ]]
  [[ "${container_service}" == "${expected_service}" ]]
  [[ "${container_scope}" == 'i2' ]]
  [[ "${container_disposable}" == 'true' ]]
  [[ "${container_image}" == "${expected_image}" ]]
  [[ "${container_image_id}" == "${expected_image_id}" ]]
  [[ "${port_binding}" == "127.0.0.1:${expected_port}" ]]
  [[ "${mount_identity}" == "volume|${expected_volume}|/var/lib/postgresql/data" ]]
  if [[ "${mode}" == '--require' ]]; then
    [[ "${container_running}" == 'true' ]]
    [[ "${container_health}" == 'healthy' ]]
  fi
fi

if [[ "${network_exists}" == true ]]; then
  network_name="$(docker network inspect --format '{{.Name}}' "${expected_network}")"
  network_driver="$(docker network inspect --format '{{.Driver}}' "${expected_network}")"
  network_project="$(docker network inspect --format '{{ index .Labels "com.docker.compose.project" }}' "${expected_network}")"
  network_compose_name="$(docker network inspect --format '{{ index .Labels "com.docker.compose.network" }}' "${expected_network}")"
  [[ "${network_name}" == "${expected_network}" ]]
  [[ "${network_driver}" == 'bridge' ]]
  [[ "${network_project}" == "${expected_project}" ]]
  [[ "${network_compose_name}" == 'default' ]]
fi

if [[ "${volume_exists}" == true ]]; then
  volume_name="$(docker volume inspect --format '{{.Name}}' "${expected_volume}")"
  volume_driver="$(docker volume inspect --format '{{.Driver}}' "${expected_volume}")"
  volume_project="$(docker volume inspect --format '{{ index .Labels "com.docker.compose.project" }}' "${expected_volume}")"
  volume_compose_name="$(docker volume inspect --format '{{ index .Labels "com.docker.compose.volume" }}' "${expected_volume}")"
  volume_scope="$(docker volume inspect --format '{{ index .Labels "randomfates.qa.scope" }}' "${expected_volume}")"
  volume_disposable="$(docker volume inspect --format '{{ index .Labels "randomfates.qa.disposable" }}' "${expected_volume}")"

  [[ "${volume_name}" == "${expected_volume}" ]]
  [[ "${volume_driver}" == 'local' ]]
  [[ "${volume_project}" == "${expected_project}" ]]
  [[ "${volume_compose_name}" == "${expected_volume}" ]]
  [[ "${volume_scope}" == 'i2' ]]
  [[ "${volume_disposable}" == 'true' ]]
fi

if [[ "${container_exists}" == true && "${volume_exists}" != true ]]; then
  printf '%s\n' 'I2 ownership verification: container exists without expected volume' >&2
  exit 1
fi

printf 'I2 ownership verification (%s): PASS; container=%s; volume=%s; network=%s\n' "${mode#--}" "${container_exists}" "${volume_exists}" "${network_exists}"

