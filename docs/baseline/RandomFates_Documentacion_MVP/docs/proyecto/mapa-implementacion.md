# Mapa de implementación del MVP

| Capacidad funcional | Definición funcional | Evidencia en código | Estado |
| --- | --- | --- | --- |
| Registro | Crear cuenta Free | `POST /auth/register`; rol `USER`, suscripción `EXPIRED` | Implementada |
| Login con OTP | Credenciales más segundo factor por correo | login crea `AuthOtpChallenge`; verify emite tokens | Implementada |
| Recuperación de acceso | Recuperar contraseña de forma segura | Enum `PASSWORD_RESET`, sin endpoint ni servicio | No implementada |
| Sorteos | CRUD y ciclo de vida | Rutas create/list/get/patch/publish/cancel/delete | Implementada con eliminación lógica |
| Participantes | Manual y CSV/XLSX Premium | Manual y bulk JSON; frontend transforma filas CSV a JSON | Parcial frente al documento |
| Premios | CRUD | Crear, listar y eliminar; no actualizar | Parcial |
| Ejecución | Validación, selección y resultado auditable | Transacción, `random-engine.ts`, resultado y ganadores | Implementada |
| Modos de juego | Ruleta, selección aleatoria y slots | Rutas `/games/roulette`, `/games/random-selection`, `/games/slots`; hooks y componentes específicos | Implementados como presentaciones del mismo motor backend |
| Snapshot inmutable | Congelar conjunto usado en la ejecución | IDs de participantes se incorporan al hash; no hay entidad snapshot separada | Parcial/implícita |
| Evidencia pública | Verificar resultado por hash | `/public/results/:hash` y `/verify` | Implementada para sorteos públicos |
| Tiempo real | Eventos de ejecución y sincronización frontend-backend | Infraestructura preparada: carpeta/README, modelo `RealtimeEvent` y `realtimeService`. Backend parcial: `emit` persiste una fila y escribe un log; lo usan las ejecuciones para inicio, resultado, fin y fallo. No hay dependencia directa, inicialización de servidor Socket.IO/WebSocket ni cliente frontend suscrito | Persistencia backend implementada; transporte, cliente e integración E2E ausentes/bloqueados |
| Plan Free | Límites de uso | 3 sorteos, 25 participantes/sorteo, 5 ejecuciones/mes, sin CSV/API | Implementada |
| Premium | Importaciones y límites superiores | Features de plan y entitlements | Implementada, según plan activo |
| PayPal | Orden/captura y activación | Gateway sandbox/live y transacción de activación | Implementada a nivel de código |
| Administración | KPIs, usuarios, sorteos y auditoría | UI `/ops-console` para dashboard/juegos/usuarios; API `/ops/kpis`, `/ops/audit-logs` y `/users` | Implementada con RBAC y MFA reciente; auditoría sin pantalla propia |
| Auditoría completa | Registrar toda acción relevante | Logs explícitos visibles en pagos; eventos de ejecución en tabla separada | Parcial |
| CI/CD | Lint, tests y build | Solo workflow frontend; un `App.test.js`; sin CI backend recibido | Parcial |
| Docker | Contenerizar frontend y backend | Dockerfile y nginx solo en frontend | Parcial |

## Interpretación

- **Implementada** significa que existe una ruta o flujo conectable en el código recibido; no significa que haya sido ejecutado en este análisis.
- **Parcial** significa que parte del comportamiento existe, pero no con todo el alcance descrito por los documentos.
- **No implementada** significa que solo existe como intención, modelo incompleto o backlog.
