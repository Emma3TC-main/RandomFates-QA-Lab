# RandomFates — I2: índice de evidencias

## Corrida formal

Raíz canónica: `reports/backend/integration/runs/2026-11-26-i2-formal-02/`

| Artefacto | Propósito |
|---|---|
| `junit.xml` | resultado machine-readable 18 casos |
| `formal-run.log` | salida saneada de Jest/cobertura |
| `coverage/coverage-summary.json` | métricas exactas |
| `coverage/coverage-final.json`, `lcov.info`, `lcov-report/` | detalle de cobertura |
| `db-identity-guard.txt` | guard URL/entorno |
| `docker-ownership.txt`, `docker-identity.txt` | propiedad e imagen del recurso I2 |
| `postgres-identity.txt` | BD/usuario/versión observados |
| `prisma-validate.log`, `prisma-generate.log`, `prisma-migrate-deploy.log` | provisionamiento |
| `typecheck-product.log`, `typecheck-tests.log` | compilación estática |
| `git-status-before.txt`, `git-status-after.txt` | alcance de cambios |
| `artifact-manifest.sha256` | hashes por artefacto |
| `artifact-manifest-digest.sha256` | digest del manifiesto |

Digest final del manifiesto: `0cd60efa38df97ed0d296eff523e31c5a8318fd35d82d02d0002d7649c85ba5a` (79 entradas, `sha256sum -c` PASS).

## Diagnóstica preservada

`reports/backend/integration/runs/2026-11-26-i2-diagnostic-01/` conserva el fallo de fixture original. `2026-11-26-i2-formal-01/` conserva la formal preliminar anterior a la depuración del lock. Ninguna fue sobrescrita.

## Fuentes ejecutables

- `infra/i2/docker-compose.i2.yml`, `generate-env.sh`, `verify-ownership.sh`.
- `qa/api/i2/run-i2.sh`.
- `prisma/migrations/20261126_i2_initial/migration.sql`.
- `jest.integration.i2.config.cjs` y `tests/i2/`.
- `scripts/i2-db-guard.cjs`, `check-openapi-i2.cjs`, `reconcile-openapi-i2.cjs`.

## Verificación documental

- OpenAPI JSON parseable con 46 operaciones.
- Comparador: `implemented=46`, `documented=46`, `missing=0`, `extra=0`.
- Documentos de `docs/work/QA_I2_*.md` constituyen el paquete de auditoría.

Ningún artefacto contiene passwords, OTP, JWT, refresh tokens ni valores de `.env.i2`.

## Remediación R1

Raíz formal final: `reports/backend/integration/runs/2026-11-27-i2-remediation-r1-03/`.

- `junit.xml`: 30 casos, 0 fallos/errores.
- `coverage/`: denominadores del universo de 59 archivos y gate branches fallido.
- `openapi-check.log` / `openapi-negative-tests.log`: 46/46 y seis mutaciones.
- `docker-ownership-preflight.txt`, `db-identity-guard.txt`, estados Docker/PostgreSQL: identidad preventiva y efectiva.
- `fixture-cleanup-observations.ndjson`: 30 pares antes/después sobre 16 tablas; cero residuo.
- `input-manifest-before/after.sha256`: 93 entradas idénticas, digest `0598733c192b1e63d0a21d1cc468d65669d05ec0cd9f55365145e537c8788df5`.
- `artifact-manifest.sha256`: 163 entradas, digest `13483f75e9b6e8502ac5f5d5683b53e57fd5724d1d005b85881f2a141907a461`.

R1 diagnóstica, R1-01 y R1-02 se conservan como ejecuciones previas; R1-03 es la referencia final de esta remediación y su pipeline es FAIL por CR-01.

## Preservación histórica verificada

- I1-A: 8/8 entradas de `artifact-sha256.txt` verificaron `OK`.
- I1-B: 42/42 entradas de `artifact-manifest.sha256` verificaron `OK`.
- Frontend permaneció limpio en `bd6e7931b03004384ae14fd6116dabe46f766d80`.
## Remediación R2

Raíz canónica: `reports/backend/integration/runs/2026-11-27-i2-remediation-r2-03/`.

- Estado: `execution-summary.txt`, `evaluated-results.json`, `runner-exit.txt`.
- Contrato: `openapi-check.log`, `openapi-negative-tests.log`.
- Pruebas: `junit-integration.xml`, `junit.xml`, `integration-run.log`, `formal-run.log`.
- Cobertura: `coverage-integration/` y `coverage/` (`coverage-final.json`, `coverage-summary.json`, LCOV y HTML).
- PostgreSQL: `db-identity-guard.txt`, estados inicial/posmigración, limpieza Jest y `postgres-cleanup-and-final-state.json`.
- Docker: preflight inicial/pre-Compose, propiedad posterior/final, snapshots y conflictos de puerto.
- Integridad: listas antes/después, diff de rutas, manifiestos before/after, verificaciones y manifiesto de artefactos.
- Git/herramientas: branch, commit, estados antes/después y versiones.
- Trazabilidad: `traceability-catalog.md`, matriz contractual R2 e informe R2.

Digests: inputs `8c299d856452a51ad6b8952b30820bda9a47b873af34929df2f1c579a9389707`; artefactos `6c421cc63e44ec80ac9830a7c26a30b613317d142f1128d358c83d190b4a49f6`.
