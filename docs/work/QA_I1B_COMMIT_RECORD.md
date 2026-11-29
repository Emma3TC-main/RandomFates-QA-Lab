# RandomFates — Registro de cierre técnico I1-B

**Fecha real del cierre:** 2026-11-26T21:01:37-05:00  
**Rama:** `qa/lab-server`  
**Commit I1-B:** `e020cd6082a4bcf7d8f57766e15e7b324c860394`  
**Commit padre I1-A:** `063a3ca8f58e3fac4fd2fb0e0b5b7203961c38af`  
**Baseline original de main:** `78cfbd19605493a4607baebc93fba96648ec8eeb`  
**Mensaje:** `test(qa): add I1-B authentication and security unit tests`

## 1. Identidad Git y contenido

El commit local contiene exclusivamente estos cinco archivos nuevos:

1. `jest.unit.i1b.config.cjs`.
2. `tests/i1b/fixtures/security.fixture.ts`.
3. `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts`.
4. `tests/i1b/unit/shared/auth.middleware.spec.ts`.
5. `tests/i1b/unit/shared/admin-security.middleware.spec.ts`.

Resultado de `git show --stat --oneline HEAD`: cinco archivos, 557 inserciones.
El padre registrado por Git coincide exactamente con el commit aprobado de I1-A.
Después del commit, `git status --short` no produjo salida y la rama continuó siendo
`qa/lab-server`. La referencia local `main` permaneció en el baseline original.

No se registraron cambios en `src/`, `package.json`, `package-lock.json`, I1-A,
frontend, Docker, documentación baseline o evidencias de ejecución.

## 2. Resultados QA asociados

La ejecución formal asociada registró:

- 3 suites PASS.
- 24 casos obligatorios PASS.
- 1 caracterización adicional, I1-JWT-003, PASS.
- 25 pruebas PASS.
- 0 pruebas fallidas.
- 0 pruebas omitidas.
- Type-check productivo PASS.
- Type-check de pruebas PASS.

No se repitieron las suites ni los type-checks durante el commit porque el árbol
sellado permaneció idéntico.

## 3. Cobertura I1-B

| Métrica | Cubierto / total | Porcentaje |
|---|---:|---:|
| Statements | 115 / 115 | 100% |
| Branches | 25 / 25 | 100% |
| Functions | 5 / 5 | 100% |
| Lines | 115 / 115 | 100% |

La medición corresponde exclusivamente al universo I1-B:

- `src/infrastructure/security/jwt.service.ts`;
- `src/shared/middlewares/auth.middleware.ts`;
- `src/shared/middlewares/admin-security.middleware.ts`.

No representa cobertura global del backend y no se combina con los porcentajes I1-A.

## 4. Integridad y asociación con la evidencia

**Digest aprobado del árbol de ejecución:**

`ac0cce43e9232a7246001439dc6d51ed3da8586dbde5aeeb94fb5ee6c4cf16ef`

**SHA-256 aprobado del manifiesto de artefactos:**

`b97d03246276529fe84439c7cd905c98e57c3e6c620ccb775eb3bafaddd75032`

Manifiestos:

- `reports/backend/unit/runs/2026-11-26-i1b-01/tree-manifest-before.sha256`;
- `reports/backend/unit/runs/2026-11-26-i1b-01/tree-manifest-after.sha256`;
- `reports/backend/unit/runs/2026-11-26-i1b-01/artifact-manifest.sha256`.

Procedimiento aplicado antes del commit:

1. Desde la raíz backend se comprobó que cada manifiesto del árbol contenía
   exactamente 20 entradas.
2. Se ejecutó `sha256sum -c` sobre ambos manifiestos: 20/20 archivos `OK` en cada uno.
3. Se compararon ambos manifiestos byte a byte: sin diferencias.
4. Se calculó el SHA-256 de cada manifiesto: ambos coincidieron con el digest aprobado.
5. Desde la raíz de la ejecución se comprobó que el manifiesto de artefactos contenía
   exactamente 42 entradas.
6. Se ejecutó `sha256sum -c artifact-manifest.sha256`: 42/42 artefactos `OK`.
7. Se calculó el SHA-256 del manifiesto de artefactos y coincidió con el valor aprobado.

Procedimiento posterior al commit:

- Se ejecutó nuevamente `sha256sum -c` sobre las 20 entradas del manifiesto posterior:
  20/20 `OK`.
- El digest continuó siendo
  `ac0cce43e9232a7246001439dc6d51ed3da8586dbde5aeeb94fb5ee6c4cf16ef`.
- Los cinco blobs preparados se verificaron antes del commit contra sus hashes del
  manifiesto y coincidieron exactamente.

La ejecución formal se realizó cuando HEAD aún era el commit I1-A y los cinco archivos
I1-B estaban sin registrar. El sellado capturó ese árbol completo. La coincidencia de
los blobs preparados, el contenido del commit y la revalidación posterior vinculan la
ejecución aprobada con `e020cd6082a4bcf7d8f57766e15e7b324c860394` sin regenerar evidencias.

## 5. Dictamen

**APROBADO CON OBSERVACIONES.**

Este resultado corresponde a una aprobación técnica independiente. No representa una
ratificación organizacional o académica adicional.

No se localizó un archivo separado con el dictamen completo dentro de `docs/work/`;
por ello se registran los hallazgos comunicados para este cierre, sin atribuir autor,
firma o ubicación documental inexistente:

1. **I1B-AUD-001:** falta validación runtime de claims obligatorios del JWT.
2. **I1B-AUD-002:** el timestamp MFA futuro es aceptado; DEC-I1-10 sigue pendiente.
3. **I1B-AUD-003:** DIS-010, fallbacks de secretos, permanece como riesgo fuera de I1-B.
4. **I1B-AUD-004:** DIS-011, falta revalidación o revocación del estado de cuenta.
5. **I1B-AUD-005:** queda como mejora documental futura la identidad criptográfica de
   infraestructura.

Estas observaciones no están declaradas corregidas, mitigadas ni aceptadas como riesgo.

## 6. Trazabilidad académica

- **DEC-I1B-01:** aplicada; `authenticate()` está cubierto por I1-MID-003.
- **DEC-I1B-02:** aplicada; suite y configuración separadas bajo `tests/i1b/`.
- **DEC-I1B-03:** aplicada; gate de 80% por cada métrica sobre el universo I1-B.
- **DEC-I1-10:** pendiente; no se modificó el tratamiento de timestamps MFA futuros.
- **CR-01:** satisfecho únicamente para el universo medido I1-B.
- **CR-06:** evidencia unitaria parcial; permanecen pendientes pruebas complementarias
  de sesiones, revocación, configuración y seguridad autorizada.

No se declara cumplimiento global de CR-06. Tampoco se declaran solucionados DIS-010,
DIS-011 ni la ausencia de validación runtime de claims.

## 7. Control de operaciones

- Se creó un único commit local.
- No se realizó push, merge, rebase, amend, reset, tag o cambio de rama.
- No se modificó código productivo.
- No se inició I1-C, I2 ni integración.
