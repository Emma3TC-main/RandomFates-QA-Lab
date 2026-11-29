# Arquitectura técnica actual

## Vista general

RandomFates es un monolito modular con dos aplicaciones separadas:

- SPA React 19 construida con Create React App y `react-scripts` 5.
- API REST Express 5 con TypeScript, Prisma 7 y PostgreSQL.

La comunicación de red implementada por la aplicación es HTTP/JSON. CAR-12 tiene artefactos de infraestructura preparada en el backend: carpeta y README `infrastructure/websocket`, modelo Prisma `RealtimeEvent` y `realtimeService.emit`. Sin embargo, `emit` no invoca Socket.IO ni un protocolo WebSocket; crea una fila en PostgreSQL, escribe un `console.info` y devuelve el registro. `execution.service.ts` lo llama con `ExecutionStarted`, `ResultGenerated`, `ExecutionFinished` y la cadena `ExecutionFailed`.

La auditoría estática no encontró dependencia directa de Socket.IO o `ws` en el backend, inicialización asociada al servidor HTTP, handshake, namespaces, rooms ni listeners. En el frontend, `client.js` usa `fetch`, no se encontró `socket.io-client`, API WebSocket nativa, contexto/hook equivalente ni suscripción a eventos. Las bibliotecas `sockjs`/`ws` del lockfile frontend son dependencias transitivas de herramientas de desarrollo y no están importadas por la aplicación. Por tanto, la persistencia de eventos backend está implementada, pero la emisión WebSocket real, el cliente y la integración E2E están ausentes; la prueba E2E queda bloqueada.

## Backend

La cadena real es `Router -> Controller -> Service -> Prisma -> PostgreSQL`. Aunque el README menciona Repository, no existe una capa repository separada.

Los módulos son `health`, `auth`, `users`, `raffles`, `participants`, `prizes`, `executions`, `results`, `billing` y `audit`. Middleware compartido aplica contexto de solicitud, JWT, RBAC, MFA reciente, rate limits y errores uniformes.

## Frontend

React Router expone rutas públicas, protegidas, juegos y consola administrativa. Los servicios de `src/services` consumen un cliente `fetch` común que:

- agrega el bearer token;
- intenta una renovación automática ante HTTP 401;
- reintenta una sola vez;
- transforma respuestas fallidas en `ApiError`;
- conserva tokens y usuario en `localStorage`.

Los modos `ROULETTE`, `RANDOM_PICKER` y `SLOT` tienen páginas, hooks, componentes y animaciones propios. Todos delegan el ganador al mismo servicio REST de ejecución; no implementan motores de negocio separados.

La consola `/ops-console` tiene rutas de login, OTP, dashboard, juegos y usuarios. Su guard exige usuario Admin y MFA reciente. La API administrativa usa el segmento configurable cuyo valor predeterminado es `/ops`; auditoría y KPIs existen como API, aunque el router de consola no expone una pantalla de logs.

## Persistencia

Prisma usa el adaptador PostgreSQL y modelos para usuarios, sesiones, OTP, planes, suscripciones, pagos, métricas, sorteos, participantes, importaciones, premios, ejecuciones, resultados, ganadores, eventos realtime y auditoría.

No se recibió un directorio `prisma/migrations`. El esquema actual está en `prisma/schema.prisma`; cualquier creación o sincronización de esquema debe realizarla el equipo sobre una base aislada y con el comando aprobado para su entorno.

## Despliegue contenido en el código

- Frontend: Docker multi-stage con Node 20 Alpine y Nginx; expone puerto 80 y soporta fallback SPA.
- Backend: no contiene Dockerfile ni Compose.
- CI: existe un workflow solo en frontend con Node 20, lint, test y build.

## Límites arquitectónicos

- No hay colas, Redis ni trabajos asíncronos persistentes.
- El cleanup de OTP corre en el proceso backend cada hora.
- El proceso Express mantiene su propio rate limit por IP; no se confirma coordinación distribuida.
- El hash de verificación se consulta, pero el endpoint `verify` confirma existencia e informa alcance; no recalcula el hash desde una semilla persistida porque la semilla original no se guarda.
