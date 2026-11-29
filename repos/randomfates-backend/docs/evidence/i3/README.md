# Evidencias I3 — concurrencia, atomicidad e integridad

Este directorio preserva dentro del backend la corrida dinámica I3-F1 ejecutada el 2026-11-29. No se repitieron pruebas para realizar este archivado y no se modificaron sus resultados históricos.

## Corrida preservada

- ID: `2026-11-29-135309-i3-f1`.
- Copia versionable: [`runs/2026-11-29-135309-i3-f1/`](runs/2026-11-29-135309-i3-f1/).
- Respaldo externo original: `reports/backend/integration/runs/2026-11-29-135309-i3-f1/` desde la raíz del workspace RandomFates.
- Archivos originales de la corrida preservados: 56.
- Informe académico: [`../../qa/i3/QA_I3_F1_EXECUTION_REPORT.md`](../../qa/i3/QA_I3_F1_EXECUTION_REPORT.md).

La copia contiene JUnit, log de Jest, JSON por caso, timelines NDJSON, estados PostgreSQL, identidad y aislamiento, propiedad Docker, limpieza, resumen y manifiestos SHA-256.

Los manifiestos históricos se conservaron sin reescritura. Sus entradas fueron emitidas contra la ruta de la corrida externa original; el respaldo externo permanece disponible para esa referencia. Este índice documenta la nueva ubicación versionable sin alterar el manifiesto ni regenerar resultados.

## Resultado funcional recibido

| Veredicto | Cantidad |
|---|---:|
| PASS de requisito/invariante | 3 |
| FAIL | 12 |
| CARACTERIZADO | 1 |
| Total ejecutado | 16 |

`I3-ATO-PAY-001` aprobó como procedimiento de caracterización en Jest porque reprodujo de forma controlada el fallo del gateway. **No cumplió la invariante funcional de atomicidad**: quedó una suscripción inactiva sin pago asociado. Por tanto, no forma parte de los tres PASS funcionales.

Los diez hallazgos confirmados son `I3-F-001` a `I3-F-010`:

1. Ejecución y resultado duplicados para un mismo sorteo.
2. Sorteo CANCELLED coexistiendo con ejecución SUCCESS y resultado.
3. Altas y bajas de participantes posteriores al snapshot.
4. Eliminación de premio durante ejecución.
5. Captura concurrente con dos auditorías de aprobación.
6. Evasión concurrente de las tres cuotas evaluadas.
7. Tokens incoherentes en publicación duplicada.
8. Publicación y cancelación con respuestas exitosas contradictorias.
9. FAILED con resultado y sorteo FINISHED tras fallo poscommit.
10. Suscripción huérfana tras fallo al crear la orden.

## Pruebas y tooling versionados

- Casos y helpers: [`../../../tests/i3/`](../../../tests/i3/).
- Configuración Jest real: [`../../../jest.integration.i3.config.cjs`](../../../jest.integration.i3.config.cjs).
- Estado/limpieza PostgreSQL I3: [`../../../scripts/i3-postgres-state.cjs`](../../../scripts/i3-postgres-state.cjs).
- Compose y guardas I3: [`../../../infra/i3/`](../../../infra/i3/).
- Runner I3: [`../../../qa/api/i3/`](../../../qa/api/i3/).

El runner se reubicó dentro del backend y sólo se ajustó su resolución de la raíz del repositorio. La configuración de entorno local `.env.i3` no se archivó.

## Exclusiones y límites

- No se incluyen secretos, credenciales, `.env`, bases de datos, dumps, claves privadas ni temporales de ejecución.
- No se incluye ningún cambio bajo `src/` o `prisma/`.
- La corrida no acredita rendimiento ni CR-07.
- Los casos CAR describen conducta observada; no convierten una inconsistencia en comportamiento aceptado.
- Este archivo preserva evidencia y trazabilidad; no autoriza ni incorpora correcciones productivas.
