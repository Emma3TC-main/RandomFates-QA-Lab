# Glosario

| Término | Definición en RandomFates |
| --- | --- |
| Organizador | Usuario autenticado propietario de uno o más sorteos. |
| Participante | Registro asociado a un sorteo, identificado de forma única dentro de ese sorteo. |
| Premio | Beneficio asociado a un sorteo; su cantidad determina posiciones disponibles. |
| Sorteo | Configuración persistente que agrupa participantes, premios y reglas. |
| Ejecución | Intento transaccional de seleccionar ganadores para un sorteo. |
| Resultado | Registro uno a uno con una ejecución, con hash de verificación y ganadores. |
| `seed` | Valor aleatorio secreto usado por el motor para construir la permutación. No se persiste. |
| `seedHash` | SHA-256 de la semilla; se persiste en la ejecución. |
| `verificationHash` | Hash de evidencia calculado sobre semilla hasheada, IDs, participantes ordenados, ganadores, algoritmo y limitaciones. |
| Entitlement | Permiso o límite derivado del plan del usuario. |
| OTP | Código de un solo uso de seis dígitos empleado en el login. |
| MFA reciente | Marca `mfaVerifiedAt` del JWT; para administración no puede superar 15 minutos. |
| Eliminación lógica | Registro conservado con `deletedAt` y excluido de consultas ordinarias. |
| Realtime event | Evento de ejecución persistido en PostgreSQL por `realtimeService.emit`; el nombre del método no implica que exista una transmisión WebSocket. |
