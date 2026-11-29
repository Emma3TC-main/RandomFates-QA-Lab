# Modelo de datos y consistencia

## Agregados principales

| Entidad | Relaciones y restricciones relevantes |
| --- | --- |
| User | Email único; sesiones, suscripciones, métricas, sorteos, auditoría y retos OTP. |
| Session | Refresh token hasheado, vencimiento y revocación. |
| Plan | Nombre, precio y features JSON. |
| Subscription | Usuario-plan, periodo e indicador `isActive`. |
| Payment | Referencia de transacción única, estado, importe, moneda y respuesta del gateway. |
| Raffle | Propietario, tipo, estado, configuración/metrics JSON, visibilidad y token público. |
| Participant | Identificador único por sorteo; eliminación lógica. |
| ImportJob | Archivo lógico, conteos, estado y errores JSON. |
| Prize | Sorteo, nombre y cantidad. |
| Execution | Sorteo, estado, `seedHash`, duración y timestamps. |
| Result | Relación única con ejecución y `verificationHash` único. |
| ResultWinner | Resultado, participante, premio opcional y posición única por resultado. |
| RealtimeEvent | Evento persistido y payload JSON. |
| AuditLog | Actor opcional, entidad, acción, IP, user agent y payload. |

## Operaciones transaccionales confirmadas

- Importación por lote: job, participantes y finalización del job.
- Ejecución: estado en progreso, resultado, ganadores, estado del sorteo y métricas.
- Captura PayPal: pago, suscripción, rol/estado del usuario y log de auditoría.
- Cancelación: suscripción y rol/estado del usuario.

## Consideraciones para pruebas

- La ejecución se crea antes de la transacción principal. Si falla, se intenta marcar `FAILED` y persistir un evento de fallo.
- `Result` es uno a uno con `Execution`; `verificationHash` y referencia de pago son únicos.
- El borrado de sorteo y participante es lógico; el premio se elimina físicamente.
- No existe script de seed de base de datos en el backend. Los scripts `seed-admins.mjs` y `seed-demo-api.mjs` están en el frontend y requieren revisión del equipo antes de usarse.

