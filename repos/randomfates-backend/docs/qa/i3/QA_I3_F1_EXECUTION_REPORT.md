# RandomFates — I3-F1: ejecución dinámica de concurrencia e integridad

**Fecha:** 2026-11-29  
**Rama:** `qa/lab-server`  
**HEAD de producto evaluado:** `a51f36d6718da7ac949394b77fa0d83b8ee2233d`  
**Corrida:** `2026-11-29-135309-i3-f1`  
**Evidencia:** `reports/backend/integration/runs/2026-11-29-135309-i3-f1/`  
**Resultado funcional:** **FAIL**

## Alcance y método

Se ejecutaron los escenarios ya definidos en I3-F0 mediante HTTP real con Supertest, Prisma y PostgreSQL 16 reales. Los spies y barreras se limitaron al código de prueba y retuvieron consultas o efectos reales para garantizar intercalaciones deterministas; no simularon respuestas HTTP ni resultados de negocio.

No se modificó código productivo, no se reutilizaron las bases I2 o blackbox y no se ejecutaron pruebas de carga. La corrida usó:

- Proyecto Docker: `randomfates-i3`.
- Contenedor: `randomfates-i3-postgres`.
- Volumen: `randomfates_i3_pgdata`.
- Base/usuario: `randomfates_i3_test` / `randomfates_i3`.
- Puerto local: `127.0.0.1:55433`.
- Aislamiento efectivo PostgreSQL: `read committed`.
- Ejecución Jest: `runInBand`; la concurrencia ocurrió dentro de cada caso.

La preparación y las guardas de propiedad fueron PASS. La limpieza final fue PASS y dejó cero residuos en las 16 tablas controladas. La infraestructura I3 queda aislada y disponible; no se destruyeron el contenedor ni el volumen.

## Resultado consolidado

| Clasificación funcional | Cantidad |
|---|---:|
| PASS de requisito/invariante | 3 |
| FAIL | 12 |
| CARACTERIZADO, sin declarar PASS | 1 |
| Total | 16 |

Jest registró 4 procedimientos aprobados y 12 fallidos. El cuarto procedimiento aprobado es `I3-ATO-PAY-001`: la prueba reprodujo correctamente el huérfano esperado por el caso CAR, pero la invariante de atomicidad no se cumple y no se contabiliza como PASS del producto.

## Matriz de ejecución

| Caso | Tipo | Estímulo/respuestas reales | Estado final e invariantes | Veredicto |
|---|---|---|---|---|
| I3-CON-EXE-001 | AP, P0 | Dos `POST /executions`; ambos HTTP 201 | Dos ejecuciones SUCCESS y dos resultados para el mismo sorteo | **FAIL** |
| I3-CON-RAF-001A | CAR, P1 | Dos publicaciones; ambos HTTP 200 | Los tokens devueltos no fueron todos coherentes con el único token persistido; sorteo ACTIVE | **FAIL** |
| I3-CON-RAF-001C | AP/CAR, P1 | Publicación y cancelación desde DRAFT; ambos HTTP 200 | Estado final ACTIVE; la respuesta exitosa de cancelación quedó contradicha por el estado persistido | **FAIL** |
| I3-CON-EXE-002 | AP, P0 | Ejecución HTTP 201; cancelación retenida HTTP 200 | Ejecución SUCCESS con resultado y sorteo finalmente CANCELLED | **FAIL** |
| I3-CON-PAR-001-ADD | AP, P0 | Alta liberada después del snapshot HTTP 201; ejecución HTTP 201 | Ejecución SUCCESS; 4 participantes activos frente al snapshot de 3 | **FAIL** |
| I3-CON-PAR-001-DELETE | AP, P0 | Baja liberada después del snapshot HTTP 200; ejecución HTTP 201 | Ejecución SUCCESS; 2 participantes activos frente al snapshot de 3 | **FAIL** |
| I3-CON-PRI-001 | CAR, P0/P1 | Eliminación de premio HTTP 200; ejecución HTTP 500 | Ejecución FAILED sin resultado parcial; sorteo ACTIVE y cero premios. La mutación no fue bloqueada | **FAIL** |
| I3-CON-PAY-001 | AP, P0 | Dos capturas concurrentes; ambos HTTP 200 | Un pago y una suscripción activa, pero dos auditorías `PaymentApproved`; ninguna respuesta indicó `alreadyCaptured` | **FAIL** |
| I3-CON-LIM-001 | AP, P1 | Dos creaciones de sorteo desde conteo 2; ambos HTTP 201 | Cuatro sorteos activos para límite Free de 3 | **FAIL** |
| I3-CON-LIM-002 | AP, P1 | Dos altas desde conteo 24; ambos HTTP 201 | 26 participantes activos para límite Free de 25 | **FAIL** |
| I3-CON-LIM-003 | AP, P1 | Dos ejecuciones desde uso 4/5; ambos HTTP 201 | Uso final 6 en una fila de métrica | **FAIL** |
| I3-ATO-EXE-001 | AP, P0 | Fallo controlado dentro de la transacción; HTTP 500 | Ejecución FAILED registrada; cero resultados/winners; sorteo DRAFT | **PASS** |
| I3-ATO-EXE-002 | AP/CAR, P0 | Fallo controlado en `ResultGenerated`, después del commit; HTTP 500 | Ejecución FAILED coexistiendo con resultado y sorteo FINISHED | **FAIL** |
| I3-ATO-PAR-001 | AP, P1 | Dos lotes con el mismo identificador; HTTP 201 y 500 | Un participante y un ImportJob; la transacción perdedora no dejó residuo parcial | **PASS** |
| I3-ATO-PAY-001 | CAR, P1 | Fallo controlado del gateway después de crear suscripción; HTTP 500 | Una suscripción inactiva sin pago asociado | **CARACTERIZADO: HUÉRFANO** |
| I3-INT-RES-001 | AP, P0 | Ejecución sana HTTP 201 | SUCCESS, resultado, sorteo FINISHED, tres eventos, ganadores únicos y posiciones contiguas | **PASS** |

Cada fila tiene JSON de caso y timeline NDJSON propios bajo `cases/` y `timelines/` en el directorio de la corrida. Las respuestas archivadas están saneadas y no incluyen encabezados de autorización.

## Hallazgos dinámicamente confirmados

Los siguientes IDs son propios de I3 y no sustituyen ni renumeran F-001…F-006 o I2-F-010.

| ID | Prioridad | Evidencia dinámica confirmada |
|---|---|---|
| I3-F-001 | P0 | Dos ejecuciones concurrentes del mismo sorteo fueron admitidas y produjeron dos resultados. |
| I3-F-002 | P0 | Una cancelación validada antes de ejecutar pudo persistirse después y dejó SUCCESS + resultado + raffle CANCELLED. |
| I3-F-003 | P0 | Altas y bajas de participantes que ya habían superado la guarda se persistieron después del snapshot de ejecución. |
| I3-F-004 | P0/P1 | Un premio pudo eliminarse después del snapshot; la ejecución falló por la inconsistencia, aunque el bloque transaccional no dejó resultado parcial. |
| I3-F-005 | P0 | Dos capturas del mismo pago fueron aprobadas y generaron dos auditorías lógicas de aprobación. |
| I3-F-006 | P1 | Las cuotas concurrentes de sorteos, participantes y ejecuciones mensuales fueron excedidas: 4/3, 26/25 y 6/5. |
| I3-F-007 | P1 | Dos publicaciones exitosas devolvieron tokens no totalmente coherentes con el token final persistido. |
| I3-F-008 | P1 | Publicación y cancelación concurrentes respondieron ambas 200; el estado final contradijo una de las respuestas. |
| I3-F-009 | P0 | Un fallo posterior al commit degradó la ejecución a FAILED conservando resultado y sorteo FINISHED. |
| I3-F-010 | P1 | Un fallo del gateway al crear orden dejó una suscripción inactiva sin pago ni compensación persistida. |

No se propone ni implementa corrección productiva en esta fase.

## Evidencias preservadas

La corrida conserva, sin sobrescritura:

- `junit-i3.xml`: resultado JUnit de los 16 procedimientos.
- `integration-run.log`: salida completa de Jest.
- `cases/*.json`: estado inicial, solicitudes/respuestas, estado final, invariantes y veredicto por caso.
- `timelines/*.ndjson`: timestamps monotónicos, fases y barreras.
- `postgres-identity-and-isolation.json`: identidad y aislamiento efectivos.
- `postgres-final-cleanup.json`: limpieza final y cero residuos.
- `docker-ownership*.txt`: preflight y propiedad final.
- `execution-summary.txt`: preparación, salida Jest, resultado funcional y limpieza.
- `artifact-manifest.sha256` y su digest: sello de los artefactos de la corrida.

## Dictamen

I3-F1 ejecutó realmente la batería autorizada y confirmó múltiples fallos P0/P1 de concurrencia y atomicidad. El producto conserva correctamente el rollback del bloque transaccional principal, la atomicidad del lote perdedor y las invariantes de una ejecución sana aislada; esas garantías no compensan las carreras confirmadas.

La corrida no acredita CR-07 ni rendimiento. Tampoco autoriza correcciones del producto. Cualquier remediación requiere un incremento separado y una nueva autorización.
