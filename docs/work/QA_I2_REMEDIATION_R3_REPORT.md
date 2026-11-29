# RandomFates — informe de remediación I2-R3

Fecha de ejecución: 2026-11-28. Rama backend: `qa/lab-server`. HEAD inicial y final: `e020cd6082a4bcf7d8f57766e15e7b324c860394`. Corrida canónica: `reports/backend/integration/runs/2026-11-28-i2-remediation-r3-01/`.

## Dictamen

La automatización I2-R3 obtuvo **PASS técnico**: preparación, integración, consolidado, gate CR-01, limpieza PostgreSQL, integridad de inputs, integridad histórica y pipeline terminaron en PASS. La integración ejecutó 38/38 casos y el consolidado 122/122, sin fallos, errores ni omitidos.

Este resultado **no cierra I2**, no acepta el producto ni acredita el cumplimiento global del Plan de Pruebas. CR-04, CR-05 y CR-06 permanecen en FAIL por hallazgos abiertos; CR-07 no fue ejecutado; CR-02, CR-03 y CR-08 permanecen parciales. F-004 y F-006 continúan bloqueando la aceptación funcional y de seguridad. No se creó ningún commit, tag, rama o push.

## Alcance y reconstrucción del estado

R3 se retomó sobre los cambios persistidos de R2/R3, sin reiniciar ni descartar el trabajo anterior. Se revisaron `AGENTS.md`, el Plan académico, los informes I2-R1/R2, los manifiestos históricos, los scripts modificados y el runner protegido.

La verificación inicial y final confirmó:

- rama `qa/lab-server` y HEAD `e020cd6082a4bcf7d8f57766e15e7b324c860394`;
- ningún cambio en `repos/randomfates-backend/src/` ni `prisma/schema.prisma`;
- frontend limpio en `main`, HEAD `bd6e7931b03004384ae14fd6116dabe46f766d80`;
- `docs/baseline/` y las corridas históricas no fueron modificados;
- `git-status-before.txt` y `git-status-after.txt` de la corrida R3 son byte a byte idénticos.

No se ejecutó una corrida diagnóstica nueva: la sintaxis, los type-checks, los checkers, la reproducción temporal de R2-03 y el preflight Docker ya habían pasado. Una diagnóstica adicional habría repetido trabajo sin resolver incertidumbre. La primera invocación directa del runner terminó antes de iniciarlo con exit 126 porque el archivo conserva modo `664`; no creó un directorio de corrida ni tocó Docker/BD. La corrida canónica se invocó explícitamente con `bash qa/api/i2/run-i2-protected.sh` y el ID nuevo indicado arriba.

## Procedimiento ejecutado

1. Se validó sintaxis con `node --check` para los scripts R3, `bash -n` para el runner y parseo JSON para inventario/OpenAPI.
2. Se ejecutaron `git diff --check`, `tsc -p tsconfig.json --noEmit` y `tsc -p tsconfig.test.json --noEmit`; todos terminaron con exit 0.
3. Se ejecutaron nueve escenarios del evaluador: positivo, skip no declarado en raíz, caso omitido, suite omitida, elemento `error`, XML malformado, integración fallida con consolidado aprobado, exit Jest distinto de cero y gate de cobertura fallido. Los nueve detectaron exactamente la condición esperada.
4. Se reprodujeron el evaluador, el catálogo y los documentos R3 sobre una copia temporal mínima de los JUnit y cobertura de R2-03. El resultado fue 7 suites/38 casos de integración, 25 suites/122 casos consolidados y 47 IDs I2 únicos.
5. Se ejecutaron checker OpenAPI positivo y 20 mutaciones negativas; luego se hizo preflight de propiedad Docker I2.
6. El runner canónico verificó lock/propiedad, identidad de BD, migración, OpenAPI, pruebas negativas, type-checks, Jest, cobertura, catálogo, limpieza, integridad antes/después, documentos y sellado SHA-256.

Las órdenes completas están en `execution-commands.txt`; los resultados de los gates están en `execution-summary.txt`.

## Evaluador y resultado del pipeline

El evaluador dejó de confiar en contadores parciales o en el mismo JUnit como fuente de expectativas. `scripts/i2-expected-inventory.json` fija externamente nombres y hashes de casos por suite a partir de R2-03 y de los specs autorizados. `evaluate-i2-results.cjs` valida XML, contenido real de cada `testcase`, contadores de suite/raíz, suites/casos esperados, exits Jest y cobertura. Un caso omitido, renombrado, skipped, con `error`, un JUnit malformado o un exit Jest no cero produce FAIL.

| Gate canónico | Resultado |
|---|---|
| Preparación | PASS |
| Jest integración / consolidado | exit 0 / 0 |
| Resultado integración / funcional | PASS / PASS |
| OpenAPI positivo / negativo | exit 0 / 0 |
| Pruebas negativas del evaluador | exit 0; 9/9 PASS |
| Catálogo/trazabilidad | exit 0; PASS |
| Limpieza / inputs / historia | PASS / PASS / PASS |
| Pipeline | **PASS** |

Evidencia: `execution-summary.txt`, `evaluated-results.json`, `result-evaluation.txt`, `evaluator-negative-tests.log` y `traceability-generation.log`.

## JUnit, cobertura y CR-01

| Universo ejecutado | Suites | Casos | Fallos | Errores | Omitidos |
|---|---:|---:|---:|---:|---:|
| Integración I2 | 7 | 38 | 0 | 0 | 0 |
| Consolidado único | 25 | 122 | 0 | 0 | 0 |

El consolidado instrumentó 59 de 61 fuentes TypeScript productivas no generadas. Solo excluye `src/server.ts` (bootstrap de proceso) y `src/types/**/*.d.ts`; `src/generated/**` es código Prisma generado y no forma parte de las 61 fuentes. No se fusionaron coberturas de corridas distintas.

| Métrica | Cubierto / total | Resultado | Gate >=80% |
|---|---:|---:|---:|
| Statements | 1169 / 1210 | 96.61% | PASS |
| Branches | 399 / 492 | 81.09% | PASS |
| Functions | 185 / 189 | 97.88% | PASS |
| Lines | 1129 / 1149 | 98.25% | PASS |

**CR-01 queda en PASS únicamente para el universo consolidado medido por este pipeline.** No equivale a aceptación funcional, a cobertura de frontend ni a cierre global del Plan. Evidencia: `junit-integration.xml`, `junit.xml`, `coverage/coverage-summary.json`, `coverage/lcov.info` y `coverage/lcov-report/`.

## Catálogo de 47 casos I2

El catálogo canónico contiene **47 IDs I2 únicos**: 38 de integración y 9 unitarios complementarios R2. Los 38 casos de integración reaparecen en el JUnit consolidado como una segunda observación de los mismos casos; no se cuentan dos veces. Los otros 75 casos del total consolidado pertenecen a suites unitarias aplicables I1/I2 y no se reetiquetan como casos I2 nuevos.

Para cada ID se registra objetivo, tipo, spec de origen, suite, resultado real, referencia exacta al JUnit, requisito/hallazgo y evidencia SHA-256. El generador falla ante IDs duplicados, faltantes, inesperados o cardinalidad distinta de 38/47.

Evidencia: `i2-case-inventory.json` y `traceability-catalog.md` de la corrida canónica.

## Matriz normativa CR-01…CR-09

La matriz R3 usa como autoridad `docs/work/referencias/PLAN_RF_001_v0.2.md`, secciones 5 y 7. Se separa el PASS técnico I2 del estado global del Plan.

| Criterio | Estado global R3 | Fundamento resumido |
|---|---|---|
| CR-01 | PASS medido | Las cuatro métricas superan 80% en el universo declarado. |
| CR-02 | PARCIAL | 38/38 I2 y 122/122 consolidado; no se ha demostrado agotamiento del catálogo P0/P1 global. |
| CR-03 | PARCIAL | 100% de lo ejecutado aprobó, pero no está cerrado el universo global planificado. |
| CR-04 | FAIL | F-004 y F-006 siguen abiertos y bloqueantes. |
| CR-05 | FAIL | Hay persistencia positiva, pero F-006 impide acreditar verificación criptográfica fuerte. |
| CR-06 | FAIL | F-004, claims JWT obligatorios y MFA futuro siguen sin mitigación/aceptación; no hubo ZAP. |
| CR-07 | NO EJECUTADO | Carga/estrés quedó fuera del alcance autorizado de I2. |
| CR-08 | PARCIAL | 122/122 aprobó, pero siete casos JWT históricos no integran este consolidado y persisten defectos altos. |
| CR-09 | PASS para R3 | Catálogo, JUnit, identidad, limpieza y manifiestos están trazados y sellados. |

El detalle de condiciones de aceptación/fallo, evidencia, justificación, trabajo pendiente y responsable está en `requirements-traceability.md` de la corrida.

## Matriz de tareas TP-01…TP-15

| Tarea | Estado global R3 |
|---|---|
| TP-01 | PASS |
| TP-02 | PARCIAL |
| TP-03 | PARCIAL |
| TP-04 | PASS |
| TP-05 | PARCIAL |
| TP-06 | PARCIAL; existe pipeline local protegido, no GitHub Actions ejecutado |
| TP-07 | PASS para backend I2 |
| TP-08 | NO EJECUTADO |
| TP-09 | NO EJECUTADO |
| TP-10 | NO EJECUTADO |
| TP-11 | PARCIAL |
| TP-12 | NO EJECUTADO |
| TP-13 | PARCIAL |
| TP-14 | BLOQUEADO por autorización/decisiones productivas |
| TP-15 | PARCIAL; este expediente I2 no es el informe final del curso |

Las descripciones y responsables reproducen el Plan; la condición de finalización se usa solo para evaluar la tarea, no para alterar la norma académica.

## OpenAPI y DTO complejos

El contrato actual contiene 46 operaciones y 57 schemas. El checker observó 46 operaciones implementadas, 46 documentadas y cero errores semánticos. Conservó tres revisiones manuales explícitas: query local de auditoría; proyecciones Execution/Result; y proyecciones condicionales Payment/PayPal.

La reconciliación compleja comprobó:

- `Execution.result` como `ResultWithWinners` nullable y `Execution.events` como `RealtimeEvent[]`;
- `Result.execution` como `ExecutionWithRaffle`, evitando el ciclo recursivo `Execution` ↔ `Result`;
- listado de ejecuciones como `ExecutionListItem` con `ResultSummary`;
- `Payment.subscription` como proyección opcional `SubscriptionSummary`;
- `subscription.user` solo en la rama observada de captura PayPal, documentada mediante `PersistenceUser` sin afirmar redacción de `passwordHash`;
- `PayPalCapture.alreadyCaptured` con `const: true` y no requerido, porque solo aparece en la rama idempotente.

Las 20 mutaciones negativas comprobaron rutas/path params, body, status, seguridad, `$ref`, prefijos, required/unknown keys Zod, queries, DTO públicos, error 401, cuotas/ventanas rate-limit y las siete relaciones DTO complejas anteriores. Todas produjeron exit distinto de cero y el diagnóstico esperado. Evidencia: `openapi-check.log` y `openapi-negative-tests.log`.

## Integridad SHA-256 e historia

R3 distingue tres categorías:

1. Los **inputs históricos R2-03** describen lo que R2 ejecutó. Compararlos con el workspace R3 actual produce divergencia informativa, no corrupción.
2. Los **artefactos sellados R2-03** deben verificar contra su manifiesto y digest.
3. Los **artefactos I1-A/I1-B** deben conservar su propia integridad, sin exigir que el código de entrada actual sea idéntico al de esas ejecuciones.

| Expediente | Verificación observada |
|---|---|
| R2-03 digest del manifiesto | 1/1 PASS |
| R2-03 artefactos sellados | 295/295 PASS |
| I1-A artefactos originales | 6/6 PASS |
| I1-A remediación | 8/8 PASS |
| I1-B digest + artefactos | 1/1 + 42/42 PASS |
| R3 inputs antes/después | 124 entradas; conjuntos y hashes idénticos; diffs vacíos |
| R3 artefactos | 303/303 PASS |

La comparación informativa de R2 contra R3 encontró 114 hashes todavía iguales y seis entradas legítimamente modificadas: runner, OpenAPI, checker positivo/negativo, evaluador y reconciliador. El conjunto R3 añadió cuatro archivos: inventario, pruebas negativas del evaluador y dos generadores documentales. Estos cambios están cubiertos por el manifiesto propio R3.

Digest del manifiesto de inputs R3: `23ca3e760cdc993f65c2cb430419500e45c71df58f270efc4721895dce5347db`. Digest del manifiesto de artefactos R3: `c54e8048f1d0a8456a566fe97047ad28b9a2c92f86a9040808a5c671acefc136`.

Evidencia: `historical-integrity-summary.txt`, `historical-integrity-details.txt`, `historical-r2-inputs-vs-current-r3.txt`, `historical-r2-input-set-vs-current-r3.diff`, `input-manifest-before.sha256`, `input-manifest-after.sha256`, `artifact-manifest.sha256` y sus digests.

## PostgreSQL, Docker y limpieza

El preflight verificó contenedor, volumen y red propios de I2 antes de la corrida. La base efectiva fue `randomfates_i2_test`, usuario `randomfates_i2`, PostgreSQL 16.15, con la migración `20261126_i2_initial`, 16/16 tablas de dominio y `_prisma_migrations` presente.

Se registraron 76 observaciones before/after de fixtures; ninguna observación terminó con filas residuales. La limpieza final volvió a comprobar cero filas en las 16 tablas: `audit_logs`, `auth_otp_challenges`, `executions`, `import_jobs`, `participants`, `payments`, `plans`, `prizes`, `raffles`, `realtime_events`, `result_winners`, `results`, `sessions`, `subscriptions`, `usage_metrics` y `users`.

Evidencia: `docker-ownership-preflight.txt`, `docker-ownership-pre-compose.txt`, `docker-ownership.txt`, `docker-ownership-final.txt`, `db-identity-guard.txt`, `fixture-cleanup-observations.ndjson` y `postgres-cleanup-and-final-state.json`.

## Hallazgos y decisiones pendientes

R3 no modificó producción ni cerró hallazgos mediante pruebas de caracterización:

| Hallazgo | Estado preservado |
|---|---|
| F-001 | UUID inválido puede llegar a 500; corrección técnica pendiente en producción. |
| F-002 | Un DRAFT puede ejecutarse y terminar FINISHED; máquina de estados pendiente de decisión. |
| F-003 | `/verify` responde para resultados privados; política de privacidad pendiente. |
| F-004 | Access token previo sigue funcionando tras desactivar cuenta; bloqueo de seguridad pendiente. |
| F-005 | Rol PREMIUM puede otorgar entitlements aunque la suscripción esté expirada; fuente de verdad pendiente. |
| F-006 | `/verify` devuelve `valid:true` por existencia sin recomputar el hash; bloqueo P0 de verificabilidad/CR-05. |

También siguen pendientes la validación runtime de claims JWT obligatorios y enums, la política de `mfaVerifiedAt` futuro/clock skew, concurrencia y fault injection reservados para I3, recuperación de contraseña/WebSocket no implementados, E2E, seguridad ofensiva y rendimiento. F-007 queda técnicamente resuelto solo para el universo CR-01 medido; F-009 queda corregido documentalmente. Un PASS de caracterización reproduce la conducta actual, no la aprueba.

## Limitación de regresión JWT

El consolidado excluye deliberadamente `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts`, que contiene siete casos y usa el mapper/secreto sintético sellado de I1-B. Mezclarlo con el secreto del runner I2 produjo en R2 una incompatibilidad de fixture, no un defecto funcional demostrado. La suite histórica no fue alterada y sus 42 artefactos continúan íntegros.

I2-R2-UNIT-009 replica bajo el entorno controlado I2 la caracterización de un JWT válido sin claims obligatorios, pero no sustituye los siete casos históricos. Por ello no se afirma regresión JWT completa y CR-08 permanece parcial. La revisión futura debe ejecutar la suite I1-B con su configuración aislada o construir una estrategia de configuración compatible aprobada, sin debilitar secretos ni cambiar la evidencia sellada.

## Conclusión y recomendación de auditoría

R3 corrige la confiabilidad del evaluador, acredita el catálogo de 47 casos, alinea CR/TP con el Plan, valida DTO complejos OpenAPI, amplía las pruebas negativas, preserva la historia y produce una corrida canónica reproducible con limpieza e integridad PASS. El resultado permite considerar **completa la remediación técnica R3 solicitada**, pero **no autoriza declarar cerrado I2**.

Se recomienda una auditoría independiente breve y acotada:

1. recalcular el digest y las 303 entradas de `artifact-manifest.sha256`;
2. confirmar en `evaluated-results.json` los contadores 38/122 y exits Jest 0/0;
3. muestrear los 47 IDs contra ambos JUnit y los specs fuente;
4. revisar las tres proyecciones OpenAPI marcadas como manuales y las 20 mutaciones negativas;
5. confirmar cero filas finales y propiedad exclusiva de Docker/BD I2;
6. verificar que la divergencia de inputs R2 se trató como histórica/informativa y que 295/295, 6/6, 8/8 y 42/42 artefactos sellados continúan válidos;
7. confirmar que F-004/F-006, claims JWT y MFA futuro siguen abiertos y que no existe aceptación de riesgo implícita.

Antes de cualquier corrección en `src/`, cambio de schema, implementación I3 o creación de commits se requiere una autorización nueva y explícita.
