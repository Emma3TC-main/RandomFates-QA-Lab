# Escenario 06 No funcionales y regresión

Los parámetros cuantitativos no definidos por las fuentes permanecen **Pendientes de confirmación**. Estas pruebas solo deben realizarse en entornos autorizados y controlados.

## PERF-01 Carga controlada de API

- **Objetivo/funcionalidad:** rendimiento y estabilidad de endpoints representativos.
- **Precondiciones:** ambiente aislado, autorización, dataset estable, techo de carga y herramienta aprobados.
- **Datos:** health, lista de sorteos, participantes y consulta de resultados; concurrencia/duración pendientes.
- **Procedimiento:** 1) Mida baseline. 2) Ejecute escalones dentro del techo. 3) Registre throughput, p50/p95/p99, errores y recursos. 4) Detenga ante afectación. 5) Verifique integridad después.
- **Resultado esperado:** sin caída sostenida ni corrupción; umbrales se evalúan contra objetivos aprobados, no inventados.
- **Aprobación/evidencia:** configuración, métricas, logs y revisión post-prueba.
- **Resultado obtenido:** Pendiente de ejecución.

## PERF-02 Ejecución bajo carga

- **Objetivo/funcionalidad:** estabilidad del flujo crítico.
- **Precondiciones:** sorteos independientes por usuario/request; no reutilizar el mismo sorteo salvo caso de concurrencia.
- **Datos:** volumen y concurrencia pendientes.
- **Procedimiento:** 1) Prepare datos aislados. 2) Ejecute el patrón aprobado. 3) Registre duraciones/errores. 4) Verifique que cada éxito tenga resultado/hash y cada fallo esté marcado.
- **Resultado esperado:** no hay resultados parciales ni ejecuciones exitosas sin evidencia.
- **Aprobación/evidencia:** correlación uno a uno de requests, ejecuciones y resultados.
- **Resultado obtenido:** Pendiente de ejecución.

## SEC-01 Autenticación y sesión

- **Objetivo/funcionalidad:** seguridad de aplicación.
- **Precondiciones:** entorno autorizado; cuentas ficticias.
- **Datos:** casos AUTH-04 a AUTH-07.
- **Procedimiento:** 1) Ejecute la matriz de token/OTP/refresh. 2) Compruebe rate limits sin exceder alcance. 3) Verifique que los mensajes no revelan si una cuenta existe más allá del comportamiento documentado. 4) Revise logs/evidencias.
- **Resultado esperado:** controles aplicados y secretos ausentes de respuestas.
- **Aprobación/evidencia:** matriz control-resultado, sin credenciales.
- **Resultado obtenido:** Pendiente de ejecución.

## SEC-02 Autorización y aislamiento

- **Objetivo/funcionalidad:** RBAC, propiedad y exposición de datos.
- **Precondiciones:** usuarios A/B/Admin.
- **Datos:** recursos de A y rutas públicas/privadas.
- **Procedimiento:** 1) Repita operaciones de lectura/escritura como B. 2) Pruebe rutas admin como no admin. 3) Revise respuestas públicas. 4) Confirme que no aparecen passwordHash, tokens, email privado innecesario o payload interno.
- **Resultado esperado:** acceso horizontal/vertical bloqueado y mínima exposición pública.
- **Aprobación/evidencia:** matriz endpoint-rol/status-campos.
- **Resultado obtenido:** Pendiente de ejecución.

## SEC-03 Entrada, CORS y cabeceras

- **Objetivo/funcionalidad:** validación y hardening básico.
- **Precondiciones:** ambiente local autorizado.
- **Datos:** cuerpos malformados/no conformes y orígenes permitidos/no permitidos.
- **Procedimiento:** 1) Envíe variantes seguras de entrada inválida. 2) Verifique límite de payload sin causar indisponibilidad. 3) Pruebe CORS desde orígenes definidos. 4) Revise cabeceras Helmet y errores.
- **Resultado esperado:** entradas rechazadas sin stack trace; CORS solo permite configuración; headers de seguridad presentes.
- **Aprobación/evidencia:** responses/headers sanitizados.
- **Resultado obtenido:** Pendiente de ejecución.

## UX-01 Guion de usabilidad LU-01 a LU-03

- **Objetivo/funcionalidad:** comprensión de los flujos críticos.
- **Precondiciones:** guion, consentimiento, moderador, observador y participantes por confirmar.
- **Datos:** tareas: registro/login, crear sorteo, participantes, ejecutar/ver resultado y consultar plan/historial.
- **Procedimiento:** 1) Revisión interna LU-01. 2) Piloto LU-02. 3) Ajuste del guion. 4) Sesiones LU-03 sin ayudar salvo regla definida. 5) Registre éxito, dudas, errores y tiempo aproximado sin PII.
- **Resultado esperado:** evidencia suficiente para identificar obstáculos y priorizar mejoras; no se inventa tamaño de muestra.
- **Aprobación/evidencia:** guion versionado y observaciones anonimizadas.
- **Resultado obtenido:** Pendiente de ejecución.

## A11Y-01 Revisión básica LU-04

- **Objetivo/funcionalidad:** accesibilidad de pantallas críticas.
- **Precondiciones:** alcance/pantallas definidos.
- **Datos:** login, OTP, dashboard, sorteo, juego, cuenta y admin.
- **Procedimiento:** 1) Navegue solo con teclado. 2) Revise orden/foco. 3) Compruebe etiquetas, mensajes y nombres accesibles. 4) Revise contraste con herramienta aprobada. 5) Pruebe zoom/responsive. 6) Registre hallazgos.
- **Resultado esperado:** tareas críticas completables; defectos clasificados y trazables.
- **Aprobación/evidencia:** checklist por pantalla y capturas.
- **Resultado obtenido:** Pendiente de ejecución.

## UX-02 Análisis LU-05

- **Objetivo/funcionalidad:** consolidar hallazgos.
- **Precondiciones:** resultados LU-03/LU-04.
- **Datos:** hallazgos anonimizados.
- **Procedimiento:** 1) Agrupe duplicados. 2) Asigne severidad/impacto. 3) Vincule pantalla/tarea/evidencia. 4) Cree tickets. 5) Decida alcance de regresión.
- **Resultado esperado:** backlog priorizado y trazable, sin atribuir comentarios inventados.
- **Aprobación/evidencia:** matriz de hallazgos y tickets.
- **Resultado obtenido:** Pendiente de ejecución.

## REG-01 Suite crítica

- **Objetivo/funcionalidad:** regresión P0/P1.
- **Precondiciones:** build identificada y defectos corregidos.
- **Datos:** AUTH-03/05/07, RAF-03, PAR-03/04, EXE-01/02, RNG-02, PAY-02 y E2E-01.
- **Procedimiento:** 1) Prepare dataset limpio. 2) Ejecute en orden. 3) Registre cada resultado/evidencia. 4) Reteste defectos. 5) Compare con baseline.
- **Resultado esperado:** 100 % de regresión crítica aprobada según CR-08; un fallo bloquea cierre.
- **Aprobación/evidencia:** reporte y matriz actualizados.
- **Resultado obtenido:** Pendiente de ejecución.

## CI-01 Pipeline frontend

- **Objetivo/funcionalidad:** CI/CD recibido.
- **Precondiciones:** ejecución autorizada en repositorio; no fue ejecutada en este análisis.
- **Datos:** workflow `Frontend CI`.
- **Procedimiento:** 1) Abra PR controlado. 2) Observe install, lint, test y build. 3) Revise artefacto. 4) Registre resultado por job.
- **Resultado esperado:** todos los pasos concluyen exitosamente. Actualmente solo existe `App.test.js`, por lo que éxito no equivale a cobertura funcional amplia.
- **Aprobación/evidencia:** URL/run ID y logs sin secretos.
- **Resultado obtenido:** Pendiente de ejecución.

## CI-02 Backend y cobertura

- **Objetivo/funcionalidad:** comprobar aplicabilidad de meta Jest/Supertest/80 %.
- **Precondiciones:** código recibido.
- **Datos:** `package.json`, workflows y archivos test backend.
- **Procedimiento:** 1) Revise scripts/dependencias. 2) Revise workflows. 3) Revise archivos test. 4) No ejecute ni invente cobertura. 5) Registre la brecha.
- **Resultado esperado:** **No aplicable en la línea base recibida**: no hay script/dependencias/suite/CI backend. CR-01 queda pendiente de implementación.
- **Aprobación/evidencia:** inventario estático y ticket de brecha.
- **Resultado obtenido:** Pendiente de ejecución; estado previsto N/A salvo cambio de versión.

