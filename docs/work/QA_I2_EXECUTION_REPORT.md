# RandomFates — I2: reporte de ejecución

## Corridas

| Run | Propósito | Resultado |
|---|---|---|
| `2026-11-26-i2-diagnostic-01` | diagnóstico de harness | 17 PASS, 1 FAIL por fixture Free que alcanzó tres sorteos; no se atribuyó al SUT |
| `2026-11-26-i2-formal-01` | formal preliminar con primer lock Supertest | 3 suites, 18 PASS, 0 FAIL, 0 SKIP |
| `2026-11-26-i2-formal-02` | corrida canónica después de preservar lock y validar `npm ci` | 3 suites, 18 PASS, 0 FAIL, 0 SKIP |

La diagnóstica se conserva y no se reetiqueta. La formal no aplicó retries.

## Validaciones previas formales

- guard URL I2: PASS;
- Compose config/health: PASS;
- etiquetas contenedor/volumen: PASS;
- `prisma validate`: PASS;
- `prisma generate`: PASS;
- `prisma migrate deploy`: PASS;
- type-check productivo: PASS;
- type-check tests: PASS.

## Resultado formal

| Métrica | Valor |
|---|---:|
| Suites | 3/3 PASS |
| Casos | 18/18 PASS |
| Fallos/errores/omitidos | 0/0/0 |
| Tiempo JUnit | 12.026 s |
| Statements | 564/856 — 65.88% |
| Branches | 162/368 — 44.02% |
| Functions | 94/143 — 65.73% |
| Lines | 555/813 — 68.26% |

La cobertura corresponde al universo I2 declarado en `jest.integration.i2.config.cjs`. CR-01 no se declara satisfecho para I2 ni para el backend global.

## Integridad y limpieza

- JUnit: `tests=18`, `failures=0`, `errors=0`.
- Manifiesto canónico final: 79 entradas verificadas; SHA-256 del manifiesto `0cd60efa38df97ed0d296eff523e31c5a8318fd35d82d02d0002d7649c85ba5a`.
- PostgreSQL final: migración presente, 16 tablas de dominio, `users=0`.
- Docker histórico permaneció healthy y bajo proyecto `infra`.

## Dictamen técnico

**I2 preparado para auditoría independiente con observaciones.** La automatización, migración y evidencia son reproducibles, pero I2 no está cerrado organizacionalmente: quedan hallazgos PC/PD, CR-01 por debajo del 80% en este universo y casos de concurrencia/atomicidad reservados para I3.

## Remediación R1 — corrida formal final

| Run | Resultado funcional | Resultado pipeline |
|---|---|---|
| `2026-11-27-i2-remediation-r1-03` | 6 suites, 30 PASS, 0 FAIL/ERROR/SKIP | **FAIL**: gate branches 63.61% < 80% |

Cobertura del mismo run y universo de 59 archivos: statements 1100/1210 (90.90%), branches 313/492 (63.61%), functions 182/189 (96.29%), lines 1076/1149 (93.64%). OpenAPI, type-checks, identidad, cleanup e integridad de inputs pasaron. El resultado no sustituye ni reetiqueta las corridas 2026-11-26.

## Remediación R2 — corrida canónica

Corrida: `reports/backend/integration/runs/2026-11-27-i2-remediation-r2-03/`. Preparación, checker OpenAPI, 13 mutaciones negativas, type-check, integración, consolidado, limpieza, integridad y pipeline: PASS.

- Integración: 7 suites, 38/38 PASS, 0 fail/error/skip.
- Consolidado: 25 suites, 122/122 PASS, 0 fail/error/skip.
- Cobertura: statements 1169/1210 (96.61%), branches 399/492 (81.09%), functions 185/189 (97.88%), lines 1129/1149 (98.25%).
- PostgreSQL: 16/16 tablas, migración aplicada, residuos finales 0.
- Manifiestos: 120 inputs y 295 artefactos, ambos recalculados con exit 0.

Las corridas `diagnostic-01`, `diagnostic-02`, `r2-01` y `r2-02` se preservaron. `r2-03` es canónica porque incorpora además trazabilidad CR/TP e informe de ejecución generados automáticamente.
