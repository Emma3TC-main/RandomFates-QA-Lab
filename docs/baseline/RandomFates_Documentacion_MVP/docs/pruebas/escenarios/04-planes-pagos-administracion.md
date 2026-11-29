# Escenario 04 Planes pagos y administración

Los casos PAY validan exclusivamente PayPal Sandbox o, cuando el caso lo indique expresamente, el mock técnico. No deben utilizar credenciales live, cuentas reales ni transferencias monetarias reales.

## ENT-01 Límites Free

- **Objetivo/funcionalidad:** restricciones Free.
- **Precondiciones:** usuario Free sin suscripción activa.
- **Datos:** 4 sorteos, 26 participantes, carga CSV y 6 ejecuciones mensuales en datasets separados.
- **Procedimiento:** 1) Alcance cada límite sin superarlo. 2) Intente una unidad adicional. 3) Registre cuenta/usage. 4) Confirme que la operación excedente no modifica datos.
- **Resultado esperado:** límites 3, 25, sin CSV/API y 5 ejecuciones; exceso recibe 403.
- **Aprobación/evidencia:** responses y conteos.
- **Resultado obtenido:** Pendiente de ejecución.

## ENT-02 Capacidades Premium

- **Objetivo/funcionalidad:** habilitación por plan.
- **Precondiciones:** usuario con suscripción activa a un plan conocido.
- **Datos:** lote CSV dentro del límite, más de 3 sorteos y ejecuciones adicionales.
- **Procedimiento:** 1) Consulte `/billing/account`. 2) Ejecute operaciones Premium. 3) Compare límite con `plan.features`. 4) Intente superar el límite específico si es finito.
- **Resultado esperado:** features activas y límites del plan aplicados, no solo el fallback Premium.
- **Aprobación/evidencia:** account summary y operaciones.
- **Resultado obtenido:** Pendiente de ejecución.

## PAY-01 Catálogo y orden Sandbox

- **Objetivo/funcionalidad:** planes y creación de orden.
- **Precondiciones:** PayPal Sandbox configurado con credenciales de prueba proporcionadas por el responsable y usuario sin suscripción activa. Las credenciales no forman parte del caso ni de la evidencia.
- **Datos:** ID de un plan del catálogo cuyo precio sea mayor que cero y rutas `successPath`/`cancelPath` usadas por el frontend.
- **Procedimiento:** 1) Consulte planes. 2) Seleccione plan de precio mayor a cero. 3) Cree orden. 4) Registre `orderId`, approval URL, suscripción inactiva y pago pendiente. 5) No exponga credenciales.
- **Resultado esperado:** orden sandbox creada; pago `PENDING`; suscripción `isActive=false`.
- **Aprobación/evidencia:** response sanitizado y modo `sandbox` documentado.
- **Resultado obtenido:** Pendiente de ejecución.

## PAY-02 Captura exitosa e idempotencia

- **Objetivo/funcionalidad:** activar Premium tras pago.
- **Precondiciones:** orden Sandbox aprobada por una cuenta compradora de prueba autorizada; nunca una cuenta real.
- **Datos:** `orderId` propio.
- **Procedimiento:** 1) Complete aprobación en PayPal Sandbox. 2) Regrese a `/billing/success`. 3) Capture la orden. 4) Consulte usuario/cuenta/pagos. 5) Capture de nuevo el mismo orderId.
- **Resultado esperado:** pago `SUCCESS`, suscripción activa, rol `PREMIUM`, status `ACTIVE` y auditoría; segunda captura devuelve estado ya capturado sin duplicar beneficio.
- **Aprobación/evidencia:** responses y registros relacionados.
- **Resultado obtenido:** Pendiente de ejecución.

## PAY-03 Pagos rechazados y propiedad

- **Objetivo/funcionalidad:** manejo de fallos y acceso.
- **Precondiciones:** orden Sandbox no completada y dos usuarios ficticios del entorno de prueba.
- **Datos:** `orderId` ajeno, inexistente y, solo si el proveedor/equipo dispone de un escenario documentado, una captura Sandbox cuyo estado no sea `COMPLETED`.
- **Procedimiento:** 1) Como usuario B capture orden de A. 2) Use un ID inexistente. 3) Ejecute el escenario Sandbox no completado únicamente si existe un procedimiento autorizado; de lo contrario márquelo **Pendiente de verificación** sin inventar una respuesta del proveedor. 4) Consulte pago/suscripción/rol.
- **Resultado esperado:** el código deriva 403 para una orden ajena y 404 para una inexistente. Si PayPal devuelve un estado distinto de `COMPLETED`, el servicio actualiza el pago a `FAILED`, lanza conflicto y no activa Premium; la forma de producir ese estado en Sandbox queda pendiente de confirmación.
- **Aprobación/evidencia:** responses y estado final.
- **Resultado obtenido:** Pendiente de ejecución.

## PAY-04 Cancelación y plan Free

- **Objetivo/funcionalidad:** cancelar suscripción y prohibir pago Free.
- **Precondiciones:** usuario Premium activo y plan Free disponible.
- **Datos:** usuario/plan de prueba.
- **Procedimiento:** 1) Cancele suscripción. 2) Consulte usuario y cuenta. 3) Intente crear orden para Free. 4) Intente cancelar nuevamente.
- **Resultado esperado:** suscripción inactiva, usuario `USER`, status `CANCELLED`; Free no crea orden; segunda cancelación 404.
- **Aprobación/evidencia:** account before/after y responses.
- **Resultado obtenido:** Pendiente de ejecución.

## ADM-01 Acceso a consola y KPIs

- **Objetivo/funcionalidad:** panel administrativo.
- **Precondiciones:** Admin con MFA reciente y dataset conocido.
- **Datos:** cuentas/sorteos/ejecuciones/resultados/participantes de prueba.
- **Procedimiento:** 1) Abra `/ops-console`. 2) Inicie sesión/OTP. 3) Consulte dashboard. 4) Compare KPIs con consultas/listas autorizadas. 5) Registre diferencias.
- **Resultado esperado:** solo Admin accede; KPIs cuentan registros activos según filtros del servicio.
- **Aprobación/evidencia:** capturas y comparación.
- **Resultado obtenido:** Pendiente de ejecución.

## ADM-02 Usuarios y estado

- **Objetivo/funcionalidad:** gestión de usuarios.
- **Precondiciones:** Admin MFA reciente y usuario objetivo no crítico.
- **Datos:** `isActive`, rol y subscriptionStatus permitidos.
- **Procedimiento:** 1) Liste/busque usuarios. 2) Consulte detalle. 3) Cambie un campo por vez. 4) Verifique listado/detalle. 5) Pruebe valor inválido.
- **Resultado esperado:** cambios válidos persisten; entrada inválida se rechaza; no se expone passwordHash.
- **Aprobación/evidencia:** responses y captura sanitizada.
- **Resultado obtenido:** Pendiente de ejecución.

## ADM-03 Auditoría

- **Objetivo/funcionalidad:** registros administrativos y trazabilidad.
- **Precondiciones:** Admin MFA reciente y acciones previas de ejecución/pago.
- **Datos:** filtro `entityType` si aplica.
- **Procedimiento:** 1) Consulte audit logs. 2) Busque eventos esperados. 3) Compare user/entity/action/timestamp. 4) Compare con eventos realtime de ejecución. 5) Documente acciones sin audit log.
- **Resultado esperado:** logs disponibles, pero la cobertura puede ser parcial; pagos tienen logs y ejecución usa tabla de eventos separada.
- **Aprobación/evidencia:** tabla de acciones cubiertas/no cubiertas.
- **Resultado obtenido:** Pendiente de ejecución.

## ADM-04 Usuarios sin permisos en consola y API

- **Objetivo/funcionalidad:** validar de forma específica la protección de `/ops-console`, `/ops` y usuarios administrativos.
- **Precondiciones:** navegador sin sesión; usuario autenticado no Admin; usuario Admin con token sin `mfaVerifiedAt` reciente; usuario Admin con MFA reciente. Los datos concretos de las cuentas son datos de prueba requeridos.
- **Datos:** rutas UI `/ops-console/dashboard`, `/ops-console/games` y `/ops-console/users`; rutas API `/ops/kpis`, `/ops/audit-logs`, `/users` y `/users/:id` con un ID de prueba autorizado.
- **Procedimiento:** 1) Visite cada ruta UI sin sesión y registre la redirección. 2) Repita con usuario no Admin. 3) Llame las rutas API sin bearer token. 4) Repita con JWT de usuario no Admin. 5) Repita con Admin cuya verificación OTP no sea reciente. 6) Complete login y OTP de Admin y repita. 7) Compare que ninguna respuesta rechazada entregue KPIs, logs o datos de otros usuarios.
- **Resultado esperado:** la UI no renderiza las vistas protegidas para invitado o usuario no Admin y conduce al login administrativo; la API rechaza ausencia de token, rol distinto de `ADMIN` y MFA no reciente. Solo el Admin con MFA reciente puede consultar los recursos. Los status esperados se derivan del middleware: 401 sin autenticación y 403 para rol/MFA insuficiente.
- **Aprobación/evidencia:** tabla actor-ruta-resultado, capturas de redirección y responses sanitizados; no incluir JWT, OTP ni datos personales.
- **Resultado obtenido:** Pendiente de ejecución.
