# Discrepancias supuestos y pendientes

## Discrepancias confirmadas

| Tema | Documentos | Código recibido | Tratamiento |
| --- | --- | --- | --- |
| Frontend | React + Vite | React 19 + Create React App/react-scripts 5 | Documentar CRA como actual |
| Tiempo real (CAR-12) | Socket.IO/WebSockets dentro del flujo; complementario lo ubica en backlog | Hay carpeta/README, modelo `RealtimeEvent` y `realtimeService.emit`; el servicio solo inserta en BD y escribe log. `execution.service.ts` registra inicio, resultado, fin y fallo. No hay dependencia directa, inicialización de servidor, handshake, cliente ni listeners frontend | Infraestructura preparada y persistencia backend parcial; emisión WebSocket real ausente; integración E2E bloqueada. Probar persistencia con RT-01 y registrar el bloqueo con RT-02 |
| Estados de sorteo | CREADO/CONFIGURADO/LISTO/EN_EJECUCION/... | DRAFT/ACTIVE/FINISHED/CANCELLED | Usar enums del código |
| Invitado | Crea sorteos temporales, 3 ejecuciones/día | No hay endpoint o sesión invitada | Fuera del MVP recibido |
| Recuperación | Incluida en plan/enum | Sin endpoint/servicio/UI completa | N/A y pendiente |
| Participantes | CSV/XLSX con limpieza | Endpoint recibe JSON; UI transforma filas; no parser XLSX backend | Documentar “lote JSON etiquetado CSV” |
| Premios/participantes | “CRUD completo” | Sin update | Parcial |
| Snapshot | Copia inmutable explícita | Se cargan participantes antes de transacción y sus IDs entran al hash; sin tabla snapshot | Parcial/implícito |
| Hash | Incluye seed/lista/ganador/timestamp | Incluye `seedHash`, raffle/execution, IDs, winners, algoritmo y limitaciones; no timestamp directo | Usar alcance real |
| Verificación | Detectaría alteración por recomputación | Endpoint comprueba existencia y expone metadatos; semilla original no se conserva | No afirmar recomputación independiente |
| Docker | Frontend y backend preparados | Solo frontend Dockerfile/Nginx | Backend pendiente |
| Pruebas | Jest, Supertest, 80 %, pirámide | Backend sin scripts/deps/tests/workflow; frontend con un test y workflow | Meta del plan, no estado actual |
| Persistencia | Migraciones/DevOps | No hay `prisma/migrations` | Definir estrategia antes de configurar |
| Arquitectura | Controller-Service-Repository-Prisma | No existe capa Repository separada | Documentar cadena real |
| Vistas admin | Auditoría/pagos/gestión | `/ops-console` incluye dashboard/games/users; `/ops/audit-logs` existe como API, sin pantalla dedicada | Distinguir API de UI y probar acceso no autorizado |
| Botones de importación en juegos | La interfaz sugiere importación en cada modo | Los tres botones “Importar participantes” no tienen handler; la importación funcional está en el panel de sorteos | Documentar limitación y caso GAME-06 |
| Rate limiting | Complementario lo marca futuro | Middleware por IP ya existe para auth/OTP/admin | Implementado parcialmente, no por usuario |

## Riesgos técnicos observables estáticamente

- `auth/register` emite tokens sin OTP; confirmar si es decisión aceptada.
- Refresh token nuevo no conserva `mfaVerifiedAt`; un Admin debe reloguearse para rutas con MFA reciente.
- En el frontend, tokens se guardan en `localStorage`; evaluar riesgo XSS.
- `/dev/backend-flow` es una ruta temporal sin guard explícito.
- `demoSeedService` tiene email/password vacíos y el flujo de login no resuelve OTP; no debe considerarse seed confiable sin ajuste.
- La documentación anterior muestra URLs/ejemplos de conexión que no deben copiarse como secretos reales.
- El manejo de excepción de alta manual transforma cualquier error Prisma en “identificador duplicado”; puede ocultar otras causas.
- La ejecución marca el sorteo `FINISHED` en la transacción antes de marcar la ejecución `SUCCESS` fuera de ella. Un fallo posterior puede dejar sorteo finalizado con ejecución `FAILED`; requiere prueba EXE-04.
- El servicio de premios no bloquea expresamente cambios durante una ejecución activa, a diferencia de participantes.
- El control “una ejecución activa” es una consulta previa sin restricción única aparente; requiere EXE-03.
- Los tres modos visuales usan `Math.random()` solo para la animación temporal cuando existe backend; el ganador definitivo se obtiene del endpoint de ejecución. La documentación no debe atribuir la decisión final al frontend.

## Pendientes de confirmación

1. Versión oficial de Node.js para backend.
2. Estrategia oficial de esquema: migraciones versionadas o `prisma db push` solo para desarrollo.
3. Dataset, cuentas y responsable de secretos de prueba.
4. Si `PAYPAL_ENABLE_MOCK` está permitido y en qué casos; distinguirlo de Sandbox.
5. Herramienta, carga, duración y umbrales de rendimiento.
6. Herramienta E2E estándar: Playwright o Cypress.
7. Navegadores, resoluciones y número de participantes de usabilidad.
8. Decisión de producto sobre completar CAR-12: seleccionar biblioteca/protocolo, inicializar el servidor, definir contrato de eventos y agregar cliente frontend; hasta entonces la integración E2E permanece bloqueada.
9. Reglas de renovación/expiración automática de suscripciones; no se observó un job que cambie usuarios al vencer.
10. Si el endpoint administrativo de aprobación simulada debe estar disponible fuera de pruebas.
11. Contrato exacto de códigos HTTP/error que se adoptará como baseline si OpenAPI difiere del código.
12. Responsables y fechas reales para resultados obtenidos, evidencias y defectos.

No se adoptó ningún supuesto para completar estos puntos; cada uno debe cerrarse mediante una decisión del equipo y actualizarse en la matriz y los casos afectados.

## Desglose estático de CAR-12

| Capa | Confirmado por código | Estado |
| --- | --- | --- |
| Infraestructura preparada | Directorio y README `infrastructure/websocket`, modelo Prisma `RealtimeEvent` y servicio `realtimeService` | Presente |
| Persistencia backend | `emit` crea un `RealtimeEvent`, registra `console.info` y devuelve la fila | Implementada |
| Uso del servicio | `execution.service.ts` llama al servicio para inicio, resultado, fin y fallo | Implementado |
| Emisión Socket.IO/WebSocket | No hay dependencia directa, instancia de servidor, conexión al servidor HTTP, rooms, namespaces ni `socket.emit` | No identificada |
| Cliente frontend | La capa de red usa `fetch`; no se identificó `socket.io-client`, `WebSocket`, contexto, hook o listener equivalente | No identificado |
| Integración frontend-backend | No existe ruta de conexión ni consumo de eventos que permita sincronización en vivo | Ausente; prueba E2E bloqueada |
| Confirmación por ejecución | No se levantó el sistema ni se inspeccionó tráfico, de acuerdo con la restricción del análisis | Pendiente de verificación si cambia la línea base |
