#!/usr/bin/env bash
set -euo pipefail

mode="${1:---require}"
[[ "${mode}" == --preflight || "${mode}" == --require ]] || exit 2
expected_port="${I3_POSTGRES_PORT:-55433}"
container=randomfates-i3-postgres
volume=randomfates_i3_pgdata
network=randomfates-i3_default

container_exists=false; volume_exists=false; network_exists=false
docker container inspect "${container}" >/dev/null 2>&1 && container_exists=true
docker volume inspect "${volume}" >/dev/null 2>&1 && volume_exists=true
docker network inspect "${network}" >/dev/null 2>&1 && network_exists=true

if [[ "${mode}" == --require ]]; then
  [[ "${container_exists}" == true && "${volume_exists}" == true && "${network_exists}" == true ]]
fi

if [[ "${container_exists}" == true ]]; then
  [[ "$(docker inspect --format '{{ index .Config.Labels "com.docker.compose.project" }}' "${container}")" == randomfates-i3 ]]
  [[ "$(docker inspect --format '{{ index .Config.Labels "com.docker.compose.service" }}' "${container}")" == postgres-i3 ]]
  [[ "$(docker inspect --format '{{ index .Config.Labels "randomfates.qa.scope" }}' "${container}")" == i3 ]]
  [[ "$(docker inspect --format '{{ index .Config.Labels "randomfates.qa.disposable" }}' "${container}")" == true ]]
  [[ "$(docker inspect --format '{{.Config.Image}}' "${container}")" == postgres:16-alpine ]]
  [[ "$(docker inspect --format '{{with (index .NetworkSettings.Ports "5432/tcp")}}{{(index . 0).HostIp}}:{{(index . 0).HostPort}}{{end}}' "${container}")" == "127.0.0.1:${expected_port}" ]]
  [[ "$(docker inspect --format '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Type}}|{{.Name}}{{end}}{{end}}' "${container}")" == "volume|${volume}" ]]
  if [[ "${mode}" == --require ]]; then
    [[ "$(docker inspect --format '{{.State.Running}}' "${container}")" == true ]]
    [[ "$(docker inspect --format '{{.State.Health.Status}}' "${container}")" == healthy ]]
  fi
fi

if [[ "${volume_exists}" == true ]]; then
  [[ "$(docker volume inspect --format '{{ index .Labels "randomfates.qa.scope" }}' "${volume}")" == i3 ]]
  [[ "$(docker volume inspect --format '{{ index .Labels "randomfates.qa.disposable" }}' "${volume}")" == true ]]
fi

if [[ "${network_exists}" == true ]]; then
  [[ "$(docker network inspect --format '{{ index .Labels "com.docker.compose.project" }}' "${network}")" == randomfates-i3 ]]
fi

printf 'I3 ownership verification (%s): PASS; container=%s; volume=%s; network=%s\n' "${mode#--}" "${container_exists}" "${volume_exists}" "${network_exists}"
