# Actores y módulos funcionales

## Actores

| Actor | Capacidades confirmadas |
| --- | --- |
| Invitado | Consulta rutas públicas, planes y resultados públicos; puede registrarse o iniciar login. No crea sorteos temporales. |
| Usuario Free | Gestiona sus sorteos, participantes manuales y premios dentro de límites; ejecuta hasta el límite mensual. |
| Usuario Premium | Capacidades Free más importación CSV/API habilitada y límites definidos por su plan activo. |
| Administrador | Acceso transversal a sorteos, usuarios, KPIs y auditoría; las rutas sensibles requieren OTP reciente. |
| Participante | No tiene una cuenta o portal propio en el código; aparece como dato de un sorteo y en resultados públicos. |
| PayPal | Proveedor externo para creación y captura de órdenes. |
| Resend | Proveedor externo para envío de OTP cuando se habilita correo real. |
| PostgreSQL/Supabase | Persistencia relacional consumida mediante Prisma. |

## Módulos

| Módulo | Responsabilidad |
| --- | --- |
| Auth | Registro, login, OTP, tokens, refresh, logout y sesión actual. |
| Users | Perfil propio y administración de usuarios. |
| Raffles | Ciclo de vida, propiedad, publicación y acceso público. |
| Participants | Alta, listado, importación por lote y eliminación lógica. |
| Prizes | Alta, listado y eliminación física de premios. |
| Executions | Validaciones, estados, motor aleatorio, resultado y consumo del plan. |
| Games | Tres presentaciones visuales que solicitan al backend la misma ejecución: ruleta, selección aleatoria y slots. |
| Results | Consulta privada, consulta pública y verificación de hash persistido. |
| Billing | Planes, suscripciones, pagos PayPal, cuenta y cancelación. |
| Audit | Logs y KPIs administrativos. |
| Health | Disponibilidad del API y conectividad con BD. |

## Modos de juego

| Modo | Tipo requerido | Comportamiento confirmado |
| --- | --- | --- |
| Ruleta | `ROULETTE` | Congela la lista visual durante el giro, espera el resultado backend, rota hasta el ganador y muestra overlay, historial y hash. |
| Selección aleatoria | `RANDOM_PICKER` | Alterna nombres mientras espera, fija el ganador backend y actualiza resultado e historial. |
| Slots | `SLOT` | Anima tres carretes, los fija en tres coronas al terminar y muestra el ganador backend e historial. |

Los tres modos solo son ejecutables cuando el sorteo elegido está `ACTIVE` y tiene participantes. Un `raffleId` cuyo tipo no coincide con la página produce un error de incompatibilidad en la interfaz.
