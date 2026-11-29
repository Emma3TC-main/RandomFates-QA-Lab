# RandomFates — I2: trazabilidad de requisitos

## Criterios CR

| Criterio | Evidencia I2 | Dictamen acotado |
|---|---|---|
| CR-01 | Cobertura I2: 65.88% statements, 44.02% branches, 65.73% functions, 68.26% lines | No satisfecho para universo I2 instrumentado; no es medición global ni se mezcla con I1 |
| CR-02 | 18 casos I2 ejecutados; catálogo P0/P1 global no agotado | Parcial; concurrencia/fallos inducidos y casos restantes pendientes |
| CR-03 | 18/18 PASS, 0 FAIL/SKIP en corrida formal | Satisfecho solo para la corrida I2 formal |
| CR-04 | Caracterizaciones abiertas I2-F-001..005; severidad/aceptación pendientes | No evaluable como cierre de versión |
| CR-05 | I2-EXE-001 valida grafo persistente completo | Contribución parcial; no cubre concurrencia ni fallo postransacción |
| CR-06 | Auth, RBAC, MFA y propiedad cubiertos funcionalmente | Parcial; no es auditoría de seguridad global |
| CR-07 | No autorizado en I2 | No evaluado |
| CR-08 | Suite I2 reproducible; no es regresión global | Parcial |
| CR-09 | JUnit, logs, hashes, identidad y trazabilidad por caso | Satisfecho para corrida I2 formal |

## Tareas TP

| Tarea | Aporte I2 |
|---|---|
| TP-01/02/03 | Conciliación código-documentación, inventario y diseño |
| TP-04 | Compose/BD/migración/guardas I2 reproducibles |
| TP-05 | I1 preservado; no se inició I1-C |
| TP-06 | No se creó workflow ni push; scripts locales disponibles |
| TP-07 | 18 integraciones HTTP/Prisma/PostgreSQL ejecutadas |
| TP-08..12 | Fuera del incremento |
| TP-13 | Base para futura regresión, no consolidada globalmente |
| TP-14 | No hubo corrección productiva ni retest de defecto |
| TP-15 | Métricas y evidencia I2 consolidadas, no informe final del proyecto |

## Caso → prueba → evidencia

| Caso | Tipo | Requisito/riesgo | Spec/JUnit |
|---|---|---|---|
| I2-HEALTH-001 | PA | ambiente/TP-04 | `health-auth.integration.spec.ts` |
| I2-API-001 | PA | API-02/CR-09 | mismo spec |
| I2-AUTH-001..005 | PA | AUTH-01..07/CR-06 | mismo spec |
| I2-RAF-001 | PA | RAF/propiedad/estado | `raffle-execution.integration.spec.ts` |
| I2-PAR-001 | PA | PAR/ENT | mismo spec |
| I2-EXE-001 | PA | CR-05/EXE/RNG-02A/RT-01 | mismo spec |
| I2-PC-RAF-005 | PC | DIS-007, DIS-004, EXE-06 | mismo spec |
| I2-PC-API-002 | PC | API-02/SEC-03 | mismo spec |
| I2-BILL-001..002 | PA | PAY/ENT/BILL | `billing-admin.integration.spec.ts` |
| I2-ADM-001..002 | PA | ADM/RBAC/MFA | mismo spec |
| I2-PC-SEC-005 | PC | DIS-011 | mismo spec |
| I2-PC-BILL-005 | PC | DIS-009 | mismo spec |

PA significa aceptación del contrato actual aprobado; PC es caracterización y su PASS no aprueba la conducta como requisito.

## Delta I2-R1

| Criterio | Evidencia R1 | Dictamen |
|---|---|---|
| CR-01 | 59 archivos; S 90.90%, B 63.61%, F 96.29%, L 93.64% | **No satisfecho** por branches; gate FAIL |
| CR-02/03 | 30 casos; 30 PASS, 0 FAIL/ERROR/SKIP | Ampliado, pero no agota todas las variantes P0/P1 |
| CR-05/06 | Lifecycle, ejecución, resultados, billing, RBAC/MFA ampliados | Parcial; F-004/F-006 bloquean cierre |
| CR-09 | inputs before/after, 163 artefactos, JUnit, cleanup 16 tablas | Satisfecho para trazabilidad de R1-03 |

Casos añadidos: `I2-AUTH-006/007`, `I2-USER-001`, `I2-RAF-002`, `I2-PAR-002`, `I2-PRI-001`, `I2-EXE-002`, `I2-RES-001`, `I2-BILL-003/004`, `I2-ADM-003` e `I2-OTP-CLEANUP-001`. El catálogo exacto se genera en `traceability-catalog.md` del run.

## Delta I2-R2

| Criterio/tarea | Estado R2 | Evidencia |
|---|---|---|
| CR-01 | PASS | Consolidado único: 96.61/81.09/97.88/98.25. |
| CR-02/CR-03 | PASS técnico | 38 casos de integración y 122 consolidados, todos PASS; F-004/F-006 siguen abiertos. |
| CR-04/CR-05 | PASS | Sin Live; DB/volumen I2 aislados y limpieza completa. |
| CR-06/CR-07 | PASS | 0 skips; JUnit + logs + cobertura + estados separados. |
| CR-08/CR-09 | PASS documental | Matriz 46 operaciones, 49 schemas, decisiones y evidencia actualizadas. |
| TP-04/05/06 | completado R2 | 17 casos nuevos y datos sintéticos controlados. |
| TP-07/08/09 | completado R2 | runner, ejecución formal y medición consolidada. |
| TP-11/12/14/15 | completado R2 | contrato/checker, trazabilidad, hallazgos e informe. |

La trazabilidad caso → fichero → JUnit se materializa en `traceability-catalog.md`, `requirements-traceability.md` y ambos JUnit de `r2-03`. El PASS de CR-01 no decide F-004 ni F-006.
