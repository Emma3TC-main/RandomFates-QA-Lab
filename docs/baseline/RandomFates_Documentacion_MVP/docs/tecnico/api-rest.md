# API REST del MVP

La URL base es `${API_PREFIX}`, con valor predeterminado `/v1`. Salvo indicación contraria, las rutas requieren JWT.

## Salud y autenticación

| Método | Ruta | Autenticación | Función |
| --- | --- | --- | --- |
| GET | `/health` | No | Salud del API |
| GET | `/health/db` | No | Comprobación de BD |
| POST | `/auth/register` | No | Registro |
| POST | `/auth/login` | No | Credenciales e inicio de reto OTP |
| POST | `/auth/otp/verify` | No | Verificación OTP y emisión de tokens |
| POST | `/auth/otp/resend` | No | Reenvío con nuevo challenge |
| POST | `/auth/refresh` | No | Rotación de refresh token |
| POST | `/auth/logout` | Sí | Revocación de sesión(es) |
| GET | `/auth/me` | Sí | Usuario actual |
| PATCH | `/users/me` | Sí | Correo o contraseña |

## Sorteos, participantes, premios y ejecución

| Método | Ruta | Función |
| --- | --- | --- |
| POST/GET | `/raffles` | Crear/listar sorteos |
| GET/PATCH/DELETE | `/raffles/:id` | Consultar/editar/eliminar lógicamente |
| POST | `/raffles/:id/publish` | Publicar |
| POST | `/raffles/:id/cancel` | Cancelar |
| GET | `/public/raffles/:publicToken` | Vista pública |
| POST/GET | `/raffles/:raffleId/participants` | Crear/listar participante |
| POST | `/raffles/:raffleId/participants/bulk` | Importar lote JSON |
| DELETE | `/raffles/:raffleId/participants/:participantId` | Eliminación lógica |
| POST/GET | `/raffles/:raffleId/prizes` | Crear/listar premio |
| DELETE | `/raffles/:raffleId/prizes/:prizeId` | Eliminar premio |
| POST/GET | `/raffles/:raffleId/executions` | Ejecutar/listar ejecuciones |
| GET | `/executions/:id` | Detalle de ejecución |
| GET | `/results/:id` | Resultado privado |
| GET | `/public/results/:verificationHash` | Resultado público |
| GET | `/public/results/:verificationHash/verify` | Metadatos de verificación |

## Facturación y administración

| Método | Ruta | Protección | Función |
| --- | --- | --- | --- |
| GET | `/billing/plans` | Pública | Listar/crear planes predeterminados |
| POST | `/billing/plans` | Admin + MFA reciente | Crear plan |
| POST | `/billing/subscribe` | JWT | Crear suscripción inactiva sin pasarela |
| GET | `/billing/subscription` | JWT | Suscripción activa |
| GET | `/billing/account` | JWT | Cuenta, pagos, límites y uso |
| GET | `/billing/payments` | JWT | Pagos propios; admin ve todos |
| POST | `/billing/paypal/create-order` | JWT | Crear orden |
| POST | `/billing/paypal/capture-order` | JWT | Capturar orden |
| POST | `/billing/subscription/cancel` | JWT | Cancelar suscripción |
| POST | `/billing/payments/mock-approve` | Admin + MFA reciente | Aprobar pago simulado |
| GET | `${ADMIN_API_SEGMENT}/kpis` | Admin + MFA reciente | KPIs globales |
| GET | `${ADMIN_API_SEGMENT}/audit-logs` | Admin + MFA reciente | Auditoría |
| GET | `/users` y `/users/:id` | Admin + MFA reciente | Usuarios |
| PATCH | `/users/:id/status` | Admin + MFA reciente | Estado, rol o suscripción |

## Contrato general

Los controladores usan envoltorios `successResponse` y el middleware de error genera respuestas fallidas uniformes. Los casos deben registrar el HTTP status, el body completo y el `requestId` si aparece. Los códigos exactos de error deben obtenerse durante la ejecución; no se presuponen en esta documentación cuando no están definidos por el caso.

