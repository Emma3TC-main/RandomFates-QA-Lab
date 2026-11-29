# RandomFates — Registro de commits y cierre documental I2

Fecha de cierre: 2026-11-28. Este documento es una **síntesis posterior** a la
corrida canónica `2026-11-28-i2-remediation-r3-01`; no es un artefacto de esa
ejecución y no modifica ni vuelve a sellar expedientes I1, R2 o R3.

## Alcance del cierre

Se registra el cierre del trabajo de automatización QA I2 sobre la rama backend
`qa/lab-server`. El HEAD previo fue
`e020cd6082a4bcf7d8f57766e15e7b324c860394` y el HEAD final es
`e4cf4232cfe43493da54a7775bed79f3a6a7e9ae`.

Este cierre no equivale a cumplimiento global del Plan de Pruebas ni a
aceptación funcional, normativa o de seguridad del producto.

## Commits locales

### 1. `dd25140582153eef578061e44035262a99191fc8`

`test(qa): add isolated I2 integration harness`

- `jest.i2.r2.config.cjs`
- `jest.integration.i2.config.cjs`
- `package-lock.json`
- `package.json`
- `prisma/migrations/20261126_i2_initial/migration.sql`
- `prisma/migrations/migration_lock.toml`
- `scripts/i2-db-guard.cjs`
- `scripts/i2-jest-global-setup.cjs`
- `scripts/i2-jest-global-teardown.cjs`
- `scripts/i2-postgres-state.cjs`
- `scripts/i2-run-ownership.cjs`
- `tests/i2/setup/isolate-environment.cjs`

### 2. `36545cd7b853fab4e75eb9015c1cb1c0d49bb588`

`test(qa): add I2 integration and complementary unit suites`

- `tests/i2/helpers/database.ts`
- `tests/i2/integration/auth-profile-cleanup.integration.spec.ts`
- `tests/i2/integration/billing-admin.integration.spec.ts`
- `tests/i2/integration/billing-audit-remediation.integration.spec.ts`
- `tests/i2/integration/health-auth.integration.spec.ts`
- `tests/i2/integration/r2-functional-gaps.integration.spec.ts`
- `tests/i2/integration/raffle-execution.integration.spec.ts`
- `tests/i2/integration/resource-lifecycle.integration.spec.ts`
- `tests/i2/unit/config-gateways.r2.unit.spec.ts`

### 3. `201b7ee0370a1175113b31c300090e6e07c38c61`

`test(qa): harden I2 result evaluation and traceability`

- `scripts/evaluate-i2-results.cjs`
- `scripts/generate-i2-r3-documents.cjs`
- `scripts/generate-i2-traceability.cjs`
- `scripts/i2-expected-inventory.json`
- `scripts/test-evaluate-i2-results.cjs`

### 4. `e4cf4232cfe43493da54a7775bed79f3a6a7e9ae`

`docs(api): reconcile the 46-operation API contract`

- `MANIFEST.md`
- `docs/api/endpoints.md`
- `docs/api/openapi.json`
- `docs/architecture/backend-structure.md`
- `docs/examples/full-flow.http`
- `scripts/check-openapi-i2-negative.cjs`
- `scripts/check-openapi-i2.cjs`
- `scripts/reconcile-openapi-i2.cjs`

Total versionado: 34 archivos, cada uno asignado a un único commit.

## Verificaciones de control de versiones

- Cada commit se preparó con `git add --` y rutas explícitas; no se usó
  `git add .` ni `git add -A`.
- Antes de cada commit se comprobó el inventario cacheado, `git diff
  --cached --check`, el diff, secretos de alta confianza y ausencia de rutas
  productivas.
- La cadena de padres es lineal desde el HEAD previo y termina en el HEAD final
  indicado.
- El backend quedó limpio en `qa/lab-server`.
- No se modificaron `src/`, `prisma/schema.prisma`, el frontend ni las suites
  históricas I1-A/I1-B.
- No se realizó push, merge, rebase, reset, clean, tag, Docker, PostgreSQL,
  migración ni nueva ejecución de pruebas.

## Integridad del expediente

- R3: 303/303 artefactos y 124/124 inputs antes/después, PASS.
- R2-03: 295/295 artefactos, PASS.
- I1-A: 6/6 originales y 8/8 de remediación, PASS.
- I1-B: 42/42 artefactos, PASS.
- PostgreSQL R3: evidencia sellada de 16 tablas de dominio sin residuos.
- Ninguna corrida histórica fue modificada o vuelta a sellar.

## Respaldos de cierre

- Estado Git recuperable:
  `backups/randomfates-backend-qa-lab-server-i2-2026-11-28.bundle`.
- Checksum del bundle:
  `backups/randomfates-backend-qa-lab-server-i2-2026-11-28.bundle.sha256`.
- Expediente externo:
  `backups/randomfates-i2-closure-2026-11-28.tar.gz`.
- Inventario y manifiesto del expediente:
  `backups/randomfates-i2-closure-2026-11-28.files.txt` y
  `backups/randomfates-i2-closure-2026-11-28.manifest.sha256`.
- Checksum y registro de verificación:
  `backups/randomfates-i2-closure-2026-11-28.tar.gz.sha256` y
  `backups/randomfates-i2-closure-2026-11-28.verification.txt`.

El bundle contiene la historia completa alcanzable de `qa/lab-server`, fue
validado con `git bundle verify` y referencia el HEAD final. Antes de crearlo se
revisaron nombres sensibles históricos y patrones de secretos de alta confianza,
sin coincidencias. El paquete externo preserva rutas relativas, excluye
`infra/i2/.env.i2`, respaldos recursivos y enlaces simbólicos, y se valida contra
su manifiesto SHA-256 después de una extracción temporal controlada.

## Hallazgo posterior I2-F-010

`docs/work/QA_I2_FINDINGS.md` registra como P1 preliminar la exposición
estáticamente confirmada de `passwordHash` en la respuesta idempotente de
`POST /billing/paypal/capture-order`. La validación dinámica y la remediación
permanecen pendientes; no se aceptó el riesgo ni se cambió producción.

## Estado normativo preservado

- CR-01: PASS solo para el universo consolidado medido por R3.
- CR-02, CR-03 y CR-08: PARCIAL.
- CR-04, CR-05 y CR-06: FAIL.
- CR-07: NO EJECUTADO/no acreditado en este expediente.
- F-001…F-006 y F-010 permanecen abiertos; también los claims JWT obligatorios
  y la política de MFA futuro.
- Siete casos JWT históricos siguen fuera del consolidado R3.

I2 queda cerrado únicamente como incremento de automatización QA y expediente
documental. El Plan de Pruebas global y la aceptación del producto permanecen
abiertos. I3 requiere una autorización separada y no se inicia en este cierre.
