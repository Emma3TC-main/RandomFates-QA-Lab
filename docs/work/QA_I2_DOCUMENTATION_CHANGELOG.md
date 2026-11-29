# RandomFates — I2: changelog de conciliación documental

| Documento | Antes | Código/ejecución | Corrección I2 | Verificación |
|---|---|---|---|---|
| `docs/api/openapi.json` | 35 operaciones; `/admin` | 46; `/ops` | 11 operaciones añadidas y segmento corregido | checker 46/46/0/0 + `jq empty` |
| `docs/api/endpoints.md` | billing incompleto; `/admin` | billing 10 ops; `/ops` | inventario y controles admin corregidos | comparación con routers |
| `docs/api/endpoints.md` | afirmaba snapshot persistido | no existe entidad snapshot | limitación explicitada | schema + result service |
| `docs/architecture/backend-structure.md` | incluía Repository | servicios llaman Prisma | cadena real y 10 módulos | imports de servicios/app |
| `MANIFEST.md` | `src/index.ts`, `dist/index.js`, build solo `tsc` | `server.ts`, `dist/server.js`, `prisma generate && tsc` | scripts corregidos; I2 agregado | `package.json` |
| `docs/examples/full-flow.http` | contraseña literal y bulk CSV implícito en Free | login requiere OTP; CSV es Premium | placeholders sintéticos, OTP y participantes manuales | validators + entitlements |

## Preservación

- `docs/baseline/`, guía Windows, handoff e informes I1 no fueron modificados.
- El script `scripts/reconcile-openapi-i2.cjs` deja reproducible la transformación documental.
- OpenAPI quedó como documentación; no se alteró código productivo para ajustarlo.

## Remediación I2-R1 — 2026-11-27

| Documento/artefacto | Deficiencia auditada | Cambio R1 | Verificación |
|---|---|---|---|
| `repos/randomfates-backend/docs/api/openapi.json` | Paridad de 46 operaciones sin semántica suficiente | 35 schemas; parámetros path/query; 19 cuerpos; 9 éxitos 201; respuestas tipadas; JWT/roles/MFA/rate limit; prefijos configurables; restricciones y hallazgos F-001…F-006 | checker dinámico: 46/46, 0 errores semánticos |
| `scripts/check-openapi-i2.cjs` | Inventario contra inventario, sin validar contratos | Descubrimiento estático de routers, middlewares y controladores; valida parámetros, cuerpos, códigos, seguridad, schemas y prefijos | seis mutaciones negativas detectadas |
| `docs/work/QA_I2_SECURITY_AND_BUSINESS_DECISIONS.md` | Decisiones de seguridad/negocio implícitas | alternativas, impacto, pruebas y política propuesta sin aceptar riesgo | revisión manual pendiente |
| `QA_I2_TEST_DESIGN.md` | 18 casos y universo de 26 archivos | 30 casos; aislamiento por caso; universo de 59 archivos ejecutables | diagnóstica R1 30/30 PASS; gate de branches FAIL |

El OpenAPI documenta como implementados —no como aceptados— los defectos conocidos mediante `x-known-findings`. No se modificó `src/` ni `prisma/schema.prisma`.
## Remediación I2-R2 — 2026-11-27

- OpenAPI actualizado de 35 a 49 schemas y reconciliado para 46 operaciones.
- Creada `QA_I2_OPENAPI_CONTRACT_MATRIX_R2.md`.
- Actualizados diseño, ejecución, evidencia, trazabilidad, hallazgos y decisiones.
- Creado `QA_I2_REMEDIATION_R2_REPORT.md`.
- Registradas las corridas diagnósticas/intermedias y `2026-11-27-i2-remediation-r2-03` como canónica.
- No se modificó baseline documental ni se reescribieron evidencias históricas.
