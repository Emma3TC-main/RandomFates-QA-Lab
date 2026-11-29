# Descripción y alcance del MVP

## Propósito

RandomFates es una aplicación web SaaS para que una persona organizadora cree sorteos digitales, incorpore participantes y premios, ejecute una selección aleatoria y publique un resultado verificable. El problema de negocio identificado por iESJ Technologies es la falta de transparencia y trazabilidad de los sorteos administrados con herramientas manuales o no especializadas.

El backend es la fuente de verdad: autentica, valida propiedad y permisos, aplica límites del plan, persiste sorteos y ejecuta el motor aleatorio. El frontend representa los procesos y consume la API REST.

## Alcance confirmado en código

- Registro de usuario con correo y contraseña.
- Inicio de sesión en dos etapas: credenciales y OTP de seis dígitos.
- JWT de acceso, refresh token rotativo y revocación de sesiones.
- Perfil de usuario y cambio de correo o contraseña.
- Sorteos de tipo `ROULETTE`, `SLOT` y `RANDOM_PICKER`.
- Creación, consulta, edición, publicación, cancelación y eliminación lógica de sorteos.
- Participantes manuales o por lote JSON etiquetado como `CSV`; control de duplicados por identificador dentro del sorteo.
- Premios con nombre, descripción opcional y cantidad.
- Motor de selección con semilla criptográfica, barajado Fisher-Yates determinista y hash SHA-256 de verificación.
- Consulta privada de ejecuciones/resultados y consulta pública por token/hash cuando el sorteo es público.
- Planes, límites Free/Premium, órdenes y captura de pago mediante PayPal Sandbox o mock técnico, y cancelación de suscripción.
- Consola administrativa con dashboard/KPIs, juegos y usuarios; la auditoría se expone mediante API protegida.
- Rate limiting por IP para login, OTP y rutas administrativas.
- Persistencia de eventos de ejecución en la tabla `realtime_events`.
- Tres modos visuales conectados al backend: ruleta (`ROULETTE`), selección aleatoria (`RANDOM_PICKER`) y slots (`SLOT`).

## Fuera del MVP implementado o no confirmado

- Comunicación WebSocket/Socket.IO extremo a extremo. El backend contiene una carpeta nominal, un README, el modelo `RealtimeEvent` y un servicio llamado `emit`, pero este servicio solo persiste eventos y escribe un log. No existe dependencia directa ni inicialización de Socket.IO/WebSocket, y el frontend no implementa conexión o escucha de eventos.
- Creación de sorteos temporales por invitados.
- Recuperación de contraseña completa; el modelo contiene el propósito `PASSWORD_RESET`, pero no hay ruta o servicio correspondiente.
- Importación binaria de archivos CSV/XLSX en el backend. La interfaz parsea texto/filas y envía JSON al endpoint bulk.
- OAuth o publicación automática en redes sociales.
- Redis, background jobs y microservicios.
- Dockerización del backend; no se recibió Dockerfile ni Compose del backend.
- Suite automatizada backend, Supertest, cobertura del 80 %, pipeline backend o migraciones Prisma versionadas.
- Edición de participantes o premios. El código permite alta/listado/eliminación; no expone actualización.
- Pantalla de auditoría dentro de `/ops-console`. El endpoint `/ops/audit-logs` está implementado, pero las rutas administrativas visibles solo incluyen dashboard, juegos y usuarios.

## Estados principales

| Entidad | Estados implementados |
| --- | --- |
| Sorteo | `DRAFT`, `ACTIVE`, `FINISHED`, `CANCELLED` |
| Ejecución | `PENDING`, `VALIDATING`, `IN_PROGRESS`, `EMITTING_RESULT`, `SUCCESS`, `FAILED`, `ABORTED` |
| Suscripción | `ACTIVE`, `EXPIRED`, `CANCELLED` |
| Pago | `PENDING`, `SUCCESS`, `FAILED` |
| Importación | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` |

## Restricciones de documentación

Esta documentación no certifica que un flujo haya sido ejecutado correctamente. Las URL reales, credenciales, IDs, tokens, cuentas sandbox y datos de prueba deben ser provistos por el equipo y registrados en el acta de cada ejecución.
