# Escenario 03 Ejecución resultados y persistencia

## EXE-01 Ejecución completa

- **Objetivo/funcionalidad:** flujo crítico y resultado auditable.
- **Precondiciones:** sorteo propio con participantes/premios, estado no final y capacidad del plan.
- **Datos:** participantes ficticios únicos en cantidad suficiente para cubrir las posiciones de premio configuradas; IDs concretos pendientes del dataset.
- **Procedimiento:** 1) Registre estado y datos iniciales. 2) Ejecute desde la UI o `POST /raffles/:id/executions`. 3) Consulte la ejecución. 4) Consulte el resultado. 5) Verifique sorteo y uso de cuenta.
- **Resultado esperado:** ejecución `SUCCESS`, sorteo `FINISHED`, un ganador del conjunto, resultado uno a uno, hash, `seedHash`, timestamps/duración, eventos y consumo Free incrementado.
- **Aprobación/evidencia:** responses relacionados por IDs y captura del ganador.
- **Resultado obtenido:** Pendiente de ejecución.

## EXE-02 Precondiciones negativas

- **Objetivo/funcionalidad:** evitar ejecuciones inválidas.
- **Precondiciones:** sorteos separados sin participantes, sin premios, cancelado, finalizado y ajeno.
- **Datos:** IDs correspondientes.
- **Procedimiento:** 1) Intente ejecutar cada sorteo. 2) Registre status/body. 3) Liste ejecuciones/resultados. 4) Confirme que no aparece resultado válido.
- **Resultado esperado:** cada intento es rechazado; no existe `SUCCESS` ni resultado huérfano.
- **Aprobación/evidencia:** respuestas y ausencia de resultados.
- **Resultado obtenido:** Pendiente de ejecución.

## EXE-03 Ejecución concurrente

- **Objetivo/funcionalidad:** impedir dos ejecuciones activas.
- **Precondiciones:** ambiente controlado; sorteo válido; mecanismo autorizado para solicitudes cercanas.
- **Datos:** dos requests al mismo sorteo.
- **Procedimiento:** 1) Prepare ambas solicitudes. 2) Envíelas de forma controlada. 3) Registre respuestas. 4) Consulte ejecuciones y resultados.
- **Resultado esperado:** no deben coexistir dos ejecuciones activas ni dos resultados para el mismo intento operativo. Si ambas terminan exitosas por condición de carrera, registre defecto crítico.
- **Aprobación/evidencia:** timeline, responses y registros persistidos.
- **Resultado obtenido:** Pendiente de ejecución.

## RNG-01 Ganador elegible y cantidad

- **Objetivo/funcionalidad:** invariantes del Random Engine.
- **Precondiciones:** sorteo con N participantes y premios cuya suma sea M.
- **Datos:** N mayor que M y luego M mayor que N en un sorteo separado.
- **Procedimiento:** 1) Ejecute cada sorteo. 2) Compare cada winner con el snapshot lógico de participantes. 3) Cuente posiciones/premios. 4) Verifique ausencia de duplicados en una ejecución.
- **Resultado esperado:** ganadores pertenecen al conjunto; cantidad `min(M,N)`; posiciones desde 1; cada participante aparece una vez.
- **Aprobación/evidencia:** lista de IDs previa y resultado sanitizado.
- **Resultado obtenido:** Pendiente de ejecución.

## RNG-02 Evidencia y límites de verificación

- **Objetivo/funcionalidad:** hash público.
- **Precondiciones:** resultado de sorteo público y otro privado.
- **Datos:** hash válido, alterado e inexistente.
- **Procedimiento:** 1) Consulte resultado público válido. 2) Consulte `/verify`. 3) Repita con hash alterado. 4) Pruebe hash de sorteo privado en el endpoint de detalle público. 5) Compare campos de integridad.
- **Resultado esperado:** hash válido devuelve evidencia; alterado/inexistente 404; detalle público exige sorteo público. `verify` informa `valid=true` por correspondencia persistida, no por recomputación con semilla.
- **Aprobación/evidencia:** responses y nota explícita de alcance.
- **Resultado obtenido:** Pendiente de ejecución.

## EXE-04 Fallo y atomicidad

- **Objetivo/funcionalidad:** persistencia e integridad transaccional.
- **Precondiciones:** ambiente aislado y método autorizado para provocar un fallo controlado; no producción.
- **Datos:** condición de fallo aprobada por el equipo.
- **Procedimiento:** 1) Registre estado inicial. 2) Provoque el fallo. 3) Consulte ejecución, sorteo, resultado, winners y eventos. 4) Verifique que no haya resultado parcial.
- **Resultado esperado:** ejecución `FAILED`, timestamp final y evento de fallo; no resultado/winners parciales de la transacción. El estado del sorteo debe evaluarse y cualquier inconsistencia registrarse.
- **Aprobación/evidencia:** registros antes/después y método de inyección autorizado.
- **Resultado obtenido:** Pendiente de ejecución.

## EXE-05 Exclusión de ganadores recientes

- **Objetivo/funcionalidad:** política opcional de fairness.
- **Precondiciones:** configuración con `excludeRecentWinners=true`, ventana 1-10 y posibilidad de más de una ejecución en una versión/flujo que lo permita.
- **Datos:** suficientes participantes no ganadores.
- **Procedimiento:** 1) Ejecute y registre ganador. 2) Prepare una nueva ejecución válida según reglas de estado. 3) Ejecute. 4) Compare ganador y métricas.
- **Resultado esperado:** se excluyen ganadores recientes si quedan suficientes elegibles; si no, el motor vuelve al pool total.
- **Aprobación/evidencia:** resultados y `fairnessPolicy`.
- **Resultado obtenido:** Pendiente de ejecución. Puede quedar bloqueado porque el servicio finaliza el sorteo tras una ejecución.

## RT-01 Eventos persistidos

- **Objetivo/funcionalidad:** validar la parte backend implementada de CAR-12: registro persistente de eventos de ejecución, sin asumir transporte WebSocket.
- **Precondiciones:** ejecución válida.
- **Datos:** ID de ejecución.
- **Procedimiento:** 1) Ejecute sorteo. 2) Consulte el detalle de ejecución. 3) Revise `events`. 4) Ordene por timestamps si es necesario.
- **Resultado esperado:** verificar que se persistan los tipos que el servicio invoca durante el flujo exitoso: `ExecutionStarted`, `ResultGenerated` y `ExecutionFinished`, con `executionId` y payload relacionado. Este resultado no demuestra envío a un navegador.
- **Aprobación/evidencia:** detalle de ejecución con eventos.
- **Resultado obtenido:** Pendiente de ejecución.

## RT-02 WebSocket frontend-backend

- **Objetivo/funcionalidad:** determinar el nivel real de implementación de CAR-12 y registrar si la prueba E2E puede ejecutarse.
- **Precondiciones:** versión recibida.
- **Datos:** ninguno.
- **Procedimiento:** 1) Revise dependencias directas de ambos `package.json`. 2) Inspeccione la inicialización del servidor HTTP y busque inicialización, handshake, namespaces, rooms y listeners WebSocket/Socket.IO. 3) Revise qué realiza `realtime.service.ts` y qué módulos lo importan. 4) Identifique los tipos de evento enviados al método `emit`. 5) Revise `src/api/client.js`, imports y hooks/contextos del frontend para localizar un cliente y suscripciones. 6) Distinga dependencias transitivas de imports de aplicación. 7) No simule recepción. 8) Registre por separado infraestructura preparada, persistencia backend, emisión de red, cliente e integración E2E.
- **Resultado esperado:** verificar estáticamente la siguiente línea base: (a) carpeta/README, modelo `RealtimeEvent` y servicio nominal preparados; (b) `realtimeService.emit` persiste una fila y escribe un log; (c) `execution.service.ts` lo usa para inicio, resultado, fin y fallo; (d) no se identifica dependencia directa ni servidor Socket.IO/WebSocket; (e) no se identifica cliente o listener frontend. En consecuencia, existe persistencia backend parcial, pero no emisión WebSocket real ni integración frontend-backend; la prueba E2E queda **bloqueada** hasta incorporar transporte y cliente.
- **Aprobación/evidencia:** inventario estático de dependencias/imports, `server.ts`, `realtime.service.ts`, `execution.service.ts` y capa de red frontend.
- **Resultado obtenido:** Pendiente de ejecución; escenario E2E bloqueado según la línea base estática, sujeto a revisión si cambia el código.
