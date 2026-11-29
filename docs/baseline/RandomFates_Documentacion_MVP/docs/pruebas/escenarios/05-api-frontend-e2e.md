# Escenario 05 API frontend y E2E

## API-01 Health y disponibilidad

- **Objetivo/funcionalidad:** comprobar API y BD antes de la suite.
- **Precondiciones:** backend iniciado.
- **Datos:** URLs de health.
- **Procedimiento:** 1) Llame `/health`. 2) Llame `/health/db`. 3) Registre status/body/latencia básica. 4) Si DB falla, suspenda casos dependientes.
- **Resultado esperado:** respuestas exitosas y conectividad confirmada.
- **Aprobación/evidencia:** responses y timestamp.
- **Resultado obtenido:** Pendiente de ejecución.

## API-02 Contrato de éxito y error

- **Objetivo/funcionalidad:** consistencia del API REST.
- **Precondiciones:** un endpoint público y uno protegido.
- **Datos:** request válido, entrada Zod inválida, recurso inexistente y operación en conflicto.
- **Procedimiento:** 1) Ejecute cada request. 2) Registre status, headers relevantes y body. 3) Compare estructura `success/data/message/error`. 4) Compruebe ausencia de stack trace/secretos.
- **Resultado esperado:** contratos coherentes y códigos 2xx/4xx apropiados; ninguna respuesta expone detalles internos sensibles.
- **Aprobación/evidencia:** tabla request-status-schema.
- **Resultado obtenido:** Pendiente de ejecución.

## API-03 Paginación y límites

- **Objetivo/funcionalidad:** parámetros de listas.
- **Precondiciones:** más de una página de datos en un módulo autorizado.
- **Datos:** page 1/2, limit válido, 0, negativo y superior al máximo.
- **Procedimiento:** 1) Consulte con valores válidos. 2) Repita con inválidos. 3) Compare `pagination` y elementos. 4) Pruebe búsqueda/filtro disponible.
- **Resultado esperado:** valores válidos producen páginas coherentes; inválidos son rechazados o normalizados por el frontend antes de enviarse, según capa.
- **Aprobación/evidencia:** responses y parámetros efectivos.
- **Resultado obtenido:** Pendiente de ejecución.

## FE-01 Navegación y protección de rutas

- **Objetivo/funcionalidad:** interfaz y guardas.
- **Precondiciones:** navegador limpio, usuario normal y Admin.
- **Datos:** rutas `/dashboard`, `/account`, `/raffles`, `/games`, `/ops-console`.
- **Procedimiento:** 1) Visite rutas protegidas sin sesión. 2) Inicie sesión normal y repita. 3) Intente consola admin. 4) Inicie Admin/OTP. 5) Use una ruta inexistente.
- **Resultado esperado:** invitado redirigido; usuario accede a rutas normales pero no admin; Admin accede; ruta inexistente muestra 404.
- **Aprobación/evidencia:** capturas por rol.
- **Resultado obtenido:** Pendiente de ejecución.

## FE-02 Formularios estados y errores

- **Objetivo/funcionalidad:** validación visual, loading y feedback.
- **Precondiciones:** API disponible y luego una falla controlada.
- **Datos:** formularios login, registro, sorteo, participante, premio y perfil.
- **Procedimiento:** 1) Envíe vacíos/invalidos. 2) Observe mensajes. 3) Envíe válido y observe loading/botón. 4) Provoque error API autorizado. 5) Confirme que la vista conserva contexto y permite reintento.
- **Resultado esperado:** mensajes comprensibles, no doble envío, error sin datos sensibles y recuperación posible.
- **Aprobación/evidencia:** capturas y response asociado.
- **Resultado obtenido:** Pendiente de ejecución.

## FE-03 Refresh automático

- **Objetivo/funcionalidad:** integración frontend-sesión.
- **Precondiciones:** access token expirado y refresh válido preparado de forma controlada.
- **Datos:** request protegida.
- **Procedimiento:** 1) Inicie la request. 2) Observe 401 inicial y `/auth/refresh`. 3) Confirme reintento único. 4) Repita con refresh inválido.
- **Resultado esperado:** con refresh válido la operación continúa; con inválido se limpia sesión; no hay bucle de reintentos.
- **Aprobación/evidencia:** waterfall de red sanitizado.
- **Resultado obtenido:** Pendiente de ejecución.

## E2E-01 Flujo crítico de sorteo

- **Objetivo/funcionalidad:** autenticación, sorteo, participantes, ejecución y resultado.
- **Precondiciones:** entorno local limpio, correo habilitado o consola controlada y cuenta con capacidad.
- **Datos:** usuario ficticio, sorteo público, premio y participantes únicos suficientes para la configuración; valores concretos pendientes del dataset.
- **Procedimiento:** 1) Registre o inicie sesión/OTP. 2) Cree sorteo. 3) Cree premio. 4) Incorpore participantes. 5) Publique. 6) Ejecute desde la pantalla correspondiente. 7) Observe ganador. 8) Abra verificación pública en ventana sin sesión. 9) Consulte historial/cuenta.
- **Resultado esperado:** cada etapa avanza sin contradicción; ganador coincide con backend; hash público consultable; datos persisten al recargar.
- **Aprobación/evidencia:** video/capturas por hito y IDs/URL sanitizados.
- **Resultado obtenido:** Pendiente de ejecución.

## E2E-02 Flujo Premium Sandbox

- **Objetivo/funcionalidad:** plan, pago, privilegio e importación.
- **Precondiciones:** PayPal Sandbox y usuario Free.
- **Datos:** plan de pago, cuenta Sandbox y CSV ficticio.
- **Procedimiento:** 1) Consulte cuenta/límites. 2) Elija plan. 3) Apruebe Sandbox. 4) Capture al volver. 5) Confirme Premium. 6) Importe CSV. 7) Cancele suscripción. 8) Compruebe límites posteriores.
- **Resultado esperado:** privilegios se activan solo tras captura y se retiran al cancelar.
- **Aprobación/evidencia:** capturas de estados y referencias sandbox sanitizadas.
- **Resultado obtenido:** Pendiente de ejecución.

## FE-04 Responsive y compatibilidad básica

- **Objetivo/funcionalidad:** interfaz web.
- **Precondiciones:** navegadores/dispositivos definidos por el equipo.
- **Datos:** resoluciones de escritorio y móvil por confirmar.
- **Procedimiento:** 1) Abra login, dashboard, sorteo, juego, cuenta y admin. 2) Cambie viewport. 3) Navegue con teclado. 4) Revise desbordes, solapamientos y controles inaccesibles.
- **Resultado esperado:** tareas críticas utilizables sin contenido cortado ni controles ocultos.
- **Aprobación/evidencia:** matriz navegador-resolución y capturas.
- **Resultado obtenido:** Pendiente de ejecución.

## FE-05 Ruta temporal de desarrollo

- **Objetivo/funcionalidad:** controlar exposición de `/dev/backend-flow`.
- **Precondiciones:** build local y, si existe, build de despliegue.
- **Datos:** ruta `/dev/backend-flow`.
- **Procedimiento:** 1) Abra sin sesión. 2) Revise si permite ejecutar el flujo o trae datos demo. 3) Compruebe presencia en build objetivo. 4) Registre decisión de retirada/protección.
- **Resultado esperado:** al ser una ruta temporal no protegida, debe registrarse como riesgo y no exponerse en producción sin decisión explícita.
- **Aprobación/evidencia:** captura e incidencia de hardening.
- **Resultado obtenido:** Pendiente de ejecución.
