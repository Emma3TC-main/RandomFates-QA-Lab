# RandomFates — I2: inventario de endpoints

**Resultado R1:** 46 operaciones implementadas y 46 documentadas; 0 faltantes, 0 extras y 0 errores semánticos automáticos según `scripts/check-openapi-i2.cjs`.

El verificador descubre routers y bloques de controladores. Comprueba parámetros de ruta, presencia de query/body cuando el controlador usa Zod, status de éxito real, JWT público/privado, ADMIN/MFA/rate-limit, referencias de schemas y `API_PREFIX`/`ADMIN_API_SEGMENT`. Las ramas 403/404/409 originadas dentro de servicios quedan declaradas como revisión manual y se contrastan con integración; no se presentan como inferencia estática completa.

| Grupo | Operaciones |
|---|---:|
| Health | 2 |
| Auth | 7 |
| Users | 4 |
| Raffles | 8 |
| Participants | 4 |
| Prizes | 3 |
| Executions | 3 |
| Results | 3 |
| Billing | 10 |
| Audit | 2 |
| **Total** | **46** |

## Lista canónica

```text
GET /health
GET /health/db
POST /auth/register
POST /auth/login
POST /auth/otp/verify
POST /auth/otp/resend
POST /auth/refresh
POST /auth/logout
GET /auth/me
PATCH /users/me
GET /users
GET /users/:id
PATCH /users/:id/status
GET /public/raffles/:publicToken
POST /raffles
GET /raffles
GET /raffles/:id
PATCH /raffles/:id
POST /raffles/:id/publish
POST /raffles/:id/cancel
DELETE /raffles/:id
POST /raffles/:raffleId/participants
GET /raffles/:raffleId/participants
POST /raffles/:raffleId/participants/bulk
DELETE /raffles/:raffleId/participants/:participantId
POST /raffles/:raffleId/prizes
GET /raffles/:raffleId/prizes
DELETE /raffles/:raffleId/prizes/:prizeId
POST /raffles/:raffleId/executions
GET /raffles/:raffleId/executions
GET /executions/:id
GET /results/:id
GET /public/results/:verificationHash
GET /public/results/:verificationHash/verify
GET /billing/plans
POST /billing/plans
POST /billing/subscribe
GET /billing/subscription
GET /billing/account
GET /billing/payments
POST /billing/paypal/create-order
POST /billing/paypal/capture-order
POST /billing/subscription/cancel
POST /billing/payments/mock-approve
GET /ops/audit-logs
GET /ops/kpis
```

Todas las rutas se prefijan con `API_PREFIX`. `/ops` es configurable. Las rutas admin requieren `authenticate`, `adminRateLimit`, rol ADMIN y MFA reciente. El detalle de contratos está en `repos/randomfates-backend/docs/api/openapi.json` y `docs/api/endpoints.md`.

