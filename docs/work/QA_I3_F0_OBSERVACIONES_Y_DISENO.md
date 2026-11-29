# RandomFates — Registro controlado I3-F0: observaciones y diseño

**Estado:** ANÁLISIS ESTÁTICO / DISEÑO, SIN EJECUCIÓN I3.  
**Fecha del análisis:** 28 de noviembre de 2026.  
**Backend de referencia:** `qa/lab-server` @ `e4cf4232cfe43493da54a7775bed79f3a6a7e9ae`.  
**Alcance:** concurrencia, atomicidad, integridad, cuotas y capturas de pago.  
**Origen:** informe de Codex I3-F0 y registro de revisión estática aportados por el usuario.

## Reglas de interpretación y conservación

- Los riesgos P0/P1 aquí descritos son **hipótesis sustentadas por inspección estática**, no nuevos defectos dinámicamente confirmados.
- Los hallazgos previos **F-001…F-006 e I2-F-010** mantienen su identidad y estado original; no se duplican como nuevos hallazgos I3.
- Los casos **AP** expresan comprobaciones de requisitos; los **CAR** caracterizan conducta implementada. Un CAR que reproduzca una inconsistencia no acredita aceptación del comportamiento.
- Las **nueve decisiones** del apartado de riesgos requieren tratamiento explícito antes de autorizar implementación, y no se presumen aprobadas por la existencia de este documento.
- El estado de **CR-01** permanece circunscrito al universo de cobertura consolidada I2; **CR-07 no queda acreditado** por pruebas I3 de concurrencia.
- Este documento es una **síntesis documental posterior a I2**, no un archivo de entrada de la corrida histórica I2-R3. No altera las evidencias ni los manifests sellados.
- La implementación y ejecución I3 requieren autorización separada; I3 debe usar infraestructura aislada de I2.

## Ruta recomendada de conservación en el laboratorio

`docs/work/QA_I3_F0_OBSERVACIONES_Y_DISENO.md`

Conservar el registro crudo de inspección como `docs/work/QA_I3_F0_BITACORA_AUDITORIA.txt` o en un directorio documental equivalente, sin divulgar credenciales.

---

## Informe íntegro de I3-F0 (contenido del reporte original)

# Informe I3-F0 — Diseño de pruebas de concurrencia, atomicidad e integridad

## Estado de la revisión

El diseño de I3 está justificado y puede pasar a preparación técnica cuando exista autorización. El análisis estático identifica riesgos P0/P1 reales, principalmente en ejecución concurrente, efectos posteriores al commit, cambios concurrentes del sorteo y captura duplicada de pagos.

Se verificó:

- Backend: rama qa/lab-server.
- HEAD: e4cf4232cfe43493da54a7775bed79f3a6a7e9ae.
- Backend limpio.
- Frontend: main, HEAD baseline bd6e7931b03004384ae14fd6116dabe46f766d80, limpio.
- No se modificó ningún archivo.
- No se ejecutaron Jest, Docker, Prisma, PostgreSQL ni migraciones.

Las conclusiones son estáticas: los riesgos inferidos no deben registrarse como defectos confirmados hasta ejecutar los casos correspondientes.

## 1. Diagnóstico del código transaccional

### 1.1 Ejecución del sorteo

La ejecución no constituye una única unidad transaccional:

1. La capacidad del plan, el sorteo, participantes y premios se consultan antes de la transacción.
2. La inexistencia de otra ejecución activa se comprueba mediante findFirst.
3. La ejecución PENDING, su transición a VALIDATING y el evento inicial se persisten fuera de la transacción.
4. Sólo la transición a IN_PROGRESS, el resultado, los ganadores, el estado FINISHED y las métricas están dentro de una transacción Prisma.
5. El evento ResultGenerated, el cambio a SUCCESS, el evento final y el incremento de uso ocurren después del commit.

Referencias: execution.service.ts, escenario EXE-03/04.

Consecuencias:

- Existe una ventana TOCTOU entre comprobar la ejecución activa y crear PENDING.
- Dos solicitudes pueden observar simultáneamente que no hay ejecución activa.
- No se especifica aislamiento serializable ni bloqueo explícito.
- Un fallo tras el commit puede entrar al catch, marcar la ejecución FAILED y dejar resultado, ganadores y sorteo FINISHED.
- Incluso un fallo después de marcar SUCCESS puede intentar degradar la ejecución a FAILED.
- El incremento de consumo mensual no forma parte del commit del resultado.
- El error original puede quedar oculto si también falla la actualización o el evento del bloque catch.

Esto coincide con riesgos ya documentados en la línea base; no es todavía un hallazgo nuevo confirmado: discrepancias baseline.

### 1.2 Sorteos

update, publish, cancel y softDelete aplican el patrón “leer-validar-escribir” sin actualización condicional por estado ni bloqueo:

- publish cuenta participantes y premios mediante consultas separadas.
- La actualización final no exige que el estado siga siendo el observado.
- cancel sólo rechaza FINISHED, pero su escritura tampoco condiciona el estado.
- Publicación y cancelación concurrentes pueden responder ambas correctamente y dejar el estado elegido por la última escritura.
- Dos publicaciones pueden generar tokens diferentes; una respuesta podría devolver un token que ya no coincide con el persistido.

Referencia: raffle.service.ts.

### 1.3 Participantes y premios

Para participantes se comprueba la ausencia de ejecución activa, pero esa comprobación y la escritura no son atómicas. Una operación puede superar la guarda y ejecutarse después de que comience el sorteo.

Referencia: participant.service.ts.

La importación por lote sí agrupa ImportJob, createMany y finalización del trabajo en una transacción, pero las guardas de estado, cuotas y duplicados se ejecutan antes. Dos lotes pueden superar simultáneamente esas guardas.

Los premios presentan un riesgo mayor: sólo se comprueba el estado del sorteo; no se busca una ejecución activa. Una eliminación después de que la ejecución tomó su snapshot puede provocar:

- Fallo por clave foránea al persistir un ganador.
- Ejecución basada en un premio que ya no existe.
- Divergencia entre métricas, snapshot lógico y estado final.

Referencia: prize.service.ts.

### 1.4 Pagos

La captura es idempotente únicamente cuando las solicitudes son secuenciales:

- El estado SUCCESS se consulta antes de llamar al gateway.
- Dos solicitudes pueden leer PENDING.
- Ambas pueden invocar el gateway y entrar a la activación transaccional.
- La transacción protege cada activación individual, pero no reserva el pago ni condiciona la actualización a PENDING.
- No existe restricción que impida dos auditorías PaymentApproved para el mismo pago.

Referencia: billing.service.ts.

Además, createPaypalOrder crea primero la suscripción, luego llama al gateway y finalmente crea el pago. Un fallo intermedio puede dejar una suscripción inactiva huérfana. En modo mock, MOCK-${Date.now()} también puede colisionar bajo creación simultánea.

### 1.5 Cuotas

Las cuotas usan “contar-comprobar-escribir”:

- Máximo de sorteos.
- Máximo de participantes.
- Máximo de ejecuciones mensuales.

No hay reserva ni transacción común con la operación protegida. Para uso mensual, findFirst y update/create también están separados.

Referencia: entitlements.service.ts.

### 1.6 Garantías físicas de Prisma/PostgreSQL

El esquema protege:

- Email.
- Referencia de pago.
- Token público.
- Identificador de participante por sorteo.
- Un resultado por ejecución.
- Posición y participante únicos dentro del resultado.

No protege físicamente:

- Una sola ejecución activa por sorteo.
- Una sola suscripción activa por usuario.
- Una sola métrica por usuario/tipo/periodo.
- Unicidad del hash de verificación.
- Correspondencia lógica entre el sorteo del resultado, participante y premio.
- Transiciones legales de estado.
- Límites de cuota.

Referencia: schema.prisma.

## 2. Mapa de riesgos

| Riesgo | Impacto | Probabilidad estática | Estado |
|---|---:|---:|---|
| Dos ejecuciones y resultados para el mismo sorteo | P0 | Alta | Riesgo baseline; pendiente de EXE-03 |
| FAILED coexistiendo con resultado y sorteo FINISHED | P0 | Alta si falla un efecto poscommit | Riesgo baseline; pendiente de EXE-04 |
| Ejecución SUCCESS con sorteo finalmente CANCELLED | P0 | Media | Riesgo I3 pendiente de validación |
| Participante agregado/eliminado durante el snapshot | P0 | Media-alta | Riesgo I3 pendiente de validación |
| Premio eliminado durante la ejecución | P0/P1 | Media-alta | Riesgo baseline pendiente |
| Captura concurrente con auditoría/beneficio duplicado | P0 | Alta en mock controlado | Riesgo I3 pendiente |
| Publicación/cancelación con última escritura ganadora | P1 | Alta | Riesgo I3 pendiente |
| Token devuelto por publicación distinto del persistido | P1 | Media | Riesgo I3 pendiente |
| Evasión concurrente de cuotas | P1 | Alta | Riesgo I3 pendiente |
| Suscripción huérfana por fallo al crear orden | P1 | Media | Riesgo de atomicidad pendiente |
| Lote concurrente: error no controlado aunque haya rollback | P1 | Media | Pendiente de caracterización |
| Lectura paginada con items y total de instantes distintos | P2 | Media | Fuera del mínimo I3 |

F-001…F-006 e I2-F-010 siguen siendo hallazgos previos. I3 no debe renumerarlos ni presentarlos como consecuencias de concurrencia.

## 3. Matriz propuesta de pruebas I3

AP significa que el caso puede acreditar un requisito si pasa. CAR significa caracterización del comportamiento actual; un resultado defectuoso no se convierte en requisito aceptado.

### 3.1 Estímulo, datos y concurrencia

| ID | Tipo | Objetivo y riesgo | Precondiciones y datos sintéticos | Intercalación |
|---|---|---|---|---|
| I3-CON-EXE-001 | AP, P0 | Impedir dos ejecuciones del mismo sorteo | Sorteo publicado, 3 participantes, 2 premios, propietario Premium | Dos POST /executions; barrera después de que ambas consultas de ejecución activa devuelvan vacío |
| I3-CON-RAF-001A | CAR, P1 | Publicación duplicada coherente | Sorteo DRAFT válido sin token | Dos publicaciones liberadas desde el mismo snapshot |
| I3-CON-RAF-001B | CAR, P1 | Cancelación duplicada coherente | Sorteo ACTIVE | Dos cancelaciones desde el mismo estado |
| I3-CON-RAF-001C | AP/CAR, P1 | Resolver publicación contra cancelación | Sorteo DRAFT válido | Ambas leen DRAFT; liberar escrituras simultáneamente |
| I3-CON-EXE-002 | AP, P0 | Evitar resultado exitoso posteriormente cancelado | Sorteo ACTIVE válido | Cancelación supera validación pero se retiene; ejecutar y liberar cancelación después del commit |
| I3-CON-PAR-001 | AP, P0 | Bloquear alta/baja durante ejecución | Sorteo con participantes identificables; subcasos alta y soft-delete | Retener mutación después de la guarda; hacer que ejecución capture snapshot; liberar mutación |
| I3-CON-PRI-001 | CAR, P0/P1 | Caracterizar cambio de premios durante ejecución | Premio único y candidato elegible | Ejecución captura premio; eliminarlo antes de persistir ganadores |
| I3-CON-PAY-001 | AP, P0 | Idempotencia concurrente de captura mock | Pago PENDING, una orden mock propia | Dos capturas leen PENDING; barrera dentro del gateway; ambas reciben COMPLETED |
| I3-CON-LIM-001 | AP, P1 | Respetar máximo de sorteos Free | Usuario Free con 2 de 3 sorteos | Dos creaciones liberadas tras observar conteo 2 |
| I3-CON-LIM-002 | AP, P1 | Respetar máximo de participantes | Sorteo Free con 24 de 25 | Dos altas con identificadores diferentes tras observar conteo 24 |
| I3-CON-LIM-003 | AP, P1 | Respetar máximo mensual de ejecuciones | Usuario Free con uso 4/5 y dos sorteos válidos | Dos ejecuciones distintas leen uso 4 y continúan |
| I3-ATO-EXE-001 | AP, P0 | Rollback del bloque principal | Sorteo válido | Fallo inyectado dentro de la transacción, después de crear resultado y antes de finalizar sorteo |
| I3-ATO-EXE-002 | AP/CAR, P0 | Consistencia ante fallo poscommit | Sorteo válido | Primer evento real; fallo controlado al persistir ResultGenerated o efecto posterior |
| I3-ATO-PAR-001 | AP, P1 | Atomicidad de lote concurrente | Premium; dos lotes con el mismo identificador | Ambos superan búsqueda previa; transacciones compiten por la unicidad |
| I3-ATO-PAY-001 | CAR, P1 | Caracterizar fallo al crear orden | Usuario sin suscripción; plan de pago | Gateway falla después de crear la suscripción |
| I3-INT-RES-001 | AP, P0 | Auditar invariantes consolidadas | Estado resultante de cada caso y un sorteo multipremio sano | Consulta consistente posterior a Promise.allSettled |

### 3.2 Resultado, invariantes y evidencia

| ID | Esperado por requisito | Inferencia actual | Procedimiento e invariantes | Evidencia y dependencias |
|---|---|---|---|---|
| I3-CON-EXE-001 | Una ejecución admitida; la otra rechazada; un resultado | Es plausible que ambas terminen 201/SUCCESS | Contar ejecuciones, resultados, winners, eventos y uso; comprobar estado final | Timeline, dos responses, snapshot DB. Depende de barrera Prisma |
| I3-CON-RAF-001A | Respuestas coherentes con el único estado/token final | Ambas podrían devolver 200 con tokens diferentes | Todo token devuelto con 200 debe coincidir con el persistido | Responses y fila de raffle |
| I3-CON-RAF-001B | Resultado idempotente o un rechazo documentado; sin efectos duplicados | Probablemente dos 200/CANCELLED | Estado único y respuestas compatibles con el estado final | Timeline y fila antes/después |
| I3-CON-RAF-001C | Una serialización legal; no dos respuestas contradictorias | Ambas pueden responder 200; última escritura decide | Transición válida y respuesta coherente con el estado finalmente persistido | Responses ordenadas y estado final |
| I3-CON-EXE-002 | No SUCCESS + resultado + CANCELLED | La cancelación retenida puede sobrescribir FINISHED | Relacionar raffle, execution, result y eventos | Timeline y grafo persistido |
| I3-CON-PAR-001 | Mutación rechazada durante ejecución, o serializada claramente antes de ella | Puede superar la guarda y completar después del snapshot | Ganadores sólo del snapshot; métricas y participantes activos consistentes | Snapshot lógico firmado, responses y filas |
| I3-CON-PRI-001 | No ejecutar con inventario de premios mutable sin control | Puede fallar por FK o producir divergencia | Resultado sin premio inexistente; fallo sin residuo parcial | Error HTTP, FK, execution/result/raffle |
| I3-CON-PAY-001 | Una aprobación lógica; segunda captura ya capturada; sin beneficio duplicado | Ambas pueden 200 y crear dos auditorías | Un pago, una suscripción activa, una auditoría de aprobación, usuario Premium coherente | Responses, payment/subscription/user/audit |
| I3-CON-LIM-001 | Total máximo 3 | Es probable total 4 | Contar sorteos no eliminados | Responses y conteo |
| I3-CON-LIM-002 | Total máximo 25 | Es probable total 26 | Contar participantes activos | Responses y conteo |
| I3-CON-LIM-003 | Sólo una ejecución adicional; uso final 5 | Ambas pueden ejecutarse; uso final 6 | Correlacionar éxitos con métrica única del periodo | Dos grafos y usage_metrics |
| I3-ATO-EXE-001 | FAILED, timestamp/evento; sin resultado/winners; raffle no finalizado por el intento | La transacción debería revertir su contenido | Comparación exacta antes/después | Registro de inyección, error y snapshot DB |
| I3-ATO-EXE-002 | Estado final semánticamente consistente; ningún parcial/huérfano | Probable FAILED con resultado y raffle FINISHED | Prohibir FAILED con resultado final; revisar eventos | Timeline de calls y grafo DB |
| I3-ATO-PAR-001 | Un lote exitoso; el fallido sin filas ni ImportJob parcial | Rollback probable; error posiblemente 500 | Asociar filas y jobs por request | Responses, jobs, participantes |
| I3-ATO-PAY-001 | Política explícita de compensación o estado fallido trazable | Queda suscripción inactiva sin pago | Contar suscripciones/pagos antes/después | Error gateway sintético y snapshot DB |
| I3-INT-RES-001 | Cumplimiento de todas las invariantes CR-05/RNG-01 | No determinable sin ejecución | Ejecutar consultas de invariantes tras cada caso | JSON de invariantes y salida SQL sanitizada |

## 4. Invariantes de integridad

### Ejecución y sorteo

- Máximo una ejecución activa por sorteo.
- En EXE-03, máximo una ejecución exitosa y un resultado para el intento operativo concurrente.
- SUCCESS implica:
  - finishedAt, durationMs y seedHash.
  - Resultado exactamente uno a uno.
  - Al menos un ganador cuando el fixture lo permite.
  - Sorteo FINISHED.
  - Eventos ExecutionStarted, ResultGenerated y ExecutionFinished.
- FAILED por un fallo interno previo al commit no debe conservar resultado ni winners.
- No puede coexistir SUCCESS con sorteo CANCELLED.
- Al terminar una solicitud no deben quedar ejecuciones en estado activo.
- Las métricas deben corresponder al snapshot lógico utilizado.

### Ganadores y evidencia

- Cada ganador pertenece al conjunto elegible registrado antes de liberar la ejecución.
- Cada premio pertenece al mismo sorteo.
- No se repite participante ni posición.
- Las posiciones son contiguas desde 1.
- Cantidad de winners: min(participantes elegibles, suma de cantidades de premios).
- verificationHash y seedHash cumplen formato y permanecen relacionados con la ejecución.
- No se afirmará recomputación criptográfica independiente: el endpoint actual sólo localiza evidencia persistida.

### Participantes, premios y lotes

- Ninguna mutación puede quedar “entre” el snapshot y la ejecución sin una serialización definida.
- Un lote fallido no deja participantes ni ImportJob parcial.
- La eliminación lógica de un participante ganador no debe hacer que el resultado deje de ser auditable.
- No debe existir ganador asociado lógicamente a participante o premio de otro sorteo.

### Pagos y cuotas

- Una referencia de pago identifica un único pago.
- Máximo una aprobación y un beneficio lógico por captura.
- Máximo una suscripción activa por usuario.
- Rol, subscriptionStatus y suscripción activa deben concordar.
- Una métrica por usuario/tipo/periodo.
- El uso no puede superar el máximo por dos solicitudes concurrentes.
- Las cuotas de sorteos y participantes deben conservarse bajo concurrencia.

## 5. Estrategia de aislamiento

I3 no debe reutilizar destructivamente randomfates-i2, su volumen ni sus reportes.

Propuesta:

- Compose project: randomfates-i3.
- Contenedor: randomfates-i3-postgres.
- Volumen: randomfates_i3_pgdata.
- Usuario/BD: randomfates_i3 / randomfates_i3_test.
- Puerto candidato: 55433, sujeto a preflight; no debe asumirse libre.
- Etiquetas randomfates.qa.scope=i3 y disposable=true.
- Lock independiente: /tmp/randomfates-i3-run.lock.
- Owner file independiente y rechazando enlaces simbólicos.
- Directorio de pruebas: tests/i3/.
- Configuración Jest y reportes separados.
- Reportes: reports/backend/integration/runs/<run-id-i3>/.
- Variables locales I3 en archivo ignorado, modo 0600, con parser de lista permitida; nunca incluir .env en manifiestos.

El runner futuro debe:

1. Rechazar ejecución concurrente del propio I3.
2. Verificar dos veces propiedad Docker antes de compose up.
3. Validar URL, usuario, BD, puerto, versión y volumen.
4. Registrar el aislamiento efectivo de la transacción.
5. Limpiar sólo las 16 tablas del entorno I3 y verificar cero residuos.
6. Usar runInBand; la concurrencia ocurre dentro de cada caso, no entre suites.
7. Esperar todas las promesas con Promise.allSettled antes de consultar o limpiar.
8. Sellar inputs antes/después y verificar los manifiestos históricos de I1/I2 sin modificarlos.

## 6. Herramientas y evidencias

No se justifica incorporar dependencias nuevas. Son suficientes:

- Jest.
- Supertest.
- Prisma.
- pg.
- Promesas y barreras escritas en TypeScript.
- jest.spyOn para coordinación y fallos controlados.
- Consultas SQL de sólo verificación dentro del entorno I3.

La barrera debe coordinar puntos reales sin simular el resultado de negocio. Por ejemplo, dos consultas reales pueden completar y permanecer retenidas hasta que ambas hayan observado el mismo estado.

No deben usarse sleep como mecanismo de sincronización ni repetición probabilística hasta “hacer aparecer” la carrera.

Evidencia requerida:

- JUnit con IDs I3 únicos.
- Respuestas HTTP sanitizadas por request.
- Timeline NDJSON con request ID, fase, timestamp monotónico y punto de barrera.
- Estado de BD antes/después.
- Informe JSON de invariantes.
- Log de la inyección de fallo.
- Nivel efectivo de aislamiento.
- Git branch/HEAD antes y después.
- Inventario y manifiestos SHA-256 de inputs y artefactos.
- Resumen del runner con códigos de salida obligatorios.
- Verificación independiente de cardinalidad, errores y skips.
- Trazabilidad caso → JUnit → timeline → snapshot → hallazgo.

Estos casos no son una prueba de carga y no acreditan CR-07 ni TP-10.

## 7. Riesgos y decisiones pendientes

Antes de implementar deben quedar registradas estas decisiones:

1. Autorizar sincronización exclusivamente de prueba mediante spies/proxy sobre Prisma y servicios, sin hooks productivos.
2. Definir el contrato de respuestas para publicación y cancelación duplicadas. Hasta entonces son casos de caracterización.
3. Definir el punto de serialización del snapshot de participantes y premios.
4. Definir el tratamiento de fallos posteriores al commit: rollback integral, resultado exitoso con efecto reintentable u outbox. I3 sólo debe detectar la inconsistencia, no elegir arquitectura.
5. Definir la cardinalidad esperada de auditoría para captura idempotente.
6. Confirmar que las cuotas deben ser límites estrictos bajo concurrencia.
7. Autorizar los puntos concretos de fallo inyectado.
8. Definir la política ante suscripción creada pero orden/pago no creado.
9. Separar cualquier defecto confirmado como I3-F-xxx; no mezclarlo con F-001…F-006 o I2-F-010.

Hasta ejecutar I3:

- CR-01 permanece aprobado sólo para el universo consolidado I2.
- CR-02, CR-03 y CR-08 continúan parciales.
- CR-04, CR-05 y CR-06 continúan fallidos según el expediente vigente.
- CR-07 sigue no acreditado.
- Claims JWT, MFA futuro y hallazgos productivos permanecen abiertos.

## 8. Fases concretas de implementación

1. I3-F1 — Infraestructura aislada: configuración I3, guardas, propiedad, lock, limpieza y manifiestos.
2. I3-F2 — Harness determinista: barreras, timeline, identificadores y fault injection; pruebas negativas del propio harness.
3. I3-F3 — Casos P0: ejecución concurrente, ejecución/cancelación, mutación de participantes, captura duplicada y dos fallos de atomicidad.
4. I3-F4 — Casos P1: publicación/cancelación, premios, cuotas, lotes y creación de orden.
5. I3-F5 — Integridad consolidada: consultas de invariantes, JUnit, evaluación de cardinalidad y trazabilidad.
6. I3-F6 — Corrida formal: una ejecución reproducible sobre entorno I3; no sobrescribir corridas fallidas.
7. I3-F7 — Expediente: diseño, matriz, procedimiento, resultados observados, hallazgos, CR/TP, informe académico y auditoría independiente.

Cualquier corrección productiva debe quedar fuera del incremento de caracterización inicial y requerir autorización separada.

## 9. Alcance mínimo suficiente recomendado

Para el curso, el mínimo suficiente es:

- I3-CON-EXE-001.
- I3-CON-RAF-001A/001C.
- I3-CON-EXE-002.
- I3-CON-PAR-001 con alta y baja.
- I3-CON-PRI-001.
- I3-CON-PAY-001.
- I3-CON-LIM-003.
- I3-ATO-EXE-001.
- I3-ATO-EXE-002.
- I3-ATO-PAR-001.
- I3-INT-RES-001 aplicado transversalmente.

Esto cubre EXE-03, EXE-04, PAR-03/04, PAY-02, límites de plan e integridad CR-05 sin convertir I3 en una prueba de carga ni ampliar innecesariamente la suite.

Dictamen I3-F0: diseño preparado para revisión y autorización de implementación. No demuestra todavía que el producto sea concurrentemente seguro, no acredita cumplimiento normativo global y no implica aceptación del producto.

---

## Control de procedencia del expediente

- Fuente 1, reporte I3-F0: `Texto pegado(20261128-224549).txt`. SHA-256: `907ab619d596a90ff05c015cd84ee18bcc30ff940818534b40d329b16748e202`.
- Fuente 2, registro de inspección: `Texto pegado (2)(3).txt`. SHA-256: `a08acebcf847c779e5df25a1665ece03d96ee86e08adb6608c010e2b2c8fc77b`.
- El segundo archivo contiene una transcripción más extensa del procedimiento y reproduce el informe final. No constituye una segunda auditoría independiente.
- El informe reproduce el contenido sustantivo suministrado; el bloque inicial añade únicamente reglas explícitas de conservación y clasificación.
