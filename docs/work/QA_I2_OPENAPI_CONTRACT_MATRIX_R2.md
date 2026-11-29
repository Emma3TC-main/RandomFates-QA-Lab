# RandomFates — matriz contractual OpenAPI I2-R2

## Método

La matriz reconcilia las 46 operaciones observadas en routers, controllers, validadores y servicios. `A` indica verificación automática por `scripts/check-openapi-i2.cjs`; `M` indica revisión manual respaldada por código y casos de integración. Todas las rutas parten de `API_PREFIX` (`/v1`) y las administrativas incorporan `ADMIN_API_SEGMENT` (`/ops` por defecto).

Abreviaturas: `JWT` autenticación bearer; `ADM15` rol ADMIN, MFA ≤15 minutos y `adminRateLimit` (30 solicitudes/60 s por IP); `AUTH` 10/15 min por IP; `OTP` 5/10 min por IP. Los códigos listados incluyen éxito y errores documentados.

| Operación | Router → controller | Zod / parámetros | DTO de éxito | HTTP | Seguridad | Evidencia |
|---|---|---|---|---|---|---|
| GET `/health` | health.routes → handler inline | — | HealthStatus | 200 | pública | A |
| GET `/health/db` | health.routes → healthController.db | — | DatabaseHealth | 200,500 | pública | A/M |
| POST `/auth/register` | auth.routes → authController.register | registerSchema | AuthTokensResult | 201,400,409 | pública | A/M |
| POST `/auth/login` | auth.routes → authController.login | loginSchema | OtpChallenge + User | 200,400,401,429 | pública, AUTH | A/M |
| POST `/auth/otp/verify` | auth.routes → authController.verifyOtp | verifyOtpSchema | AuthTokensResult | 200,400,401,429 | pública, OTP | A/M |
| POST `/auth/otp/resend` | auth.routes → authController.resendOtp | resendOtpSchema | OtpChallenge | 200,400,401,429 | pública, OTP | A/M |
| POST `/auth/refresh` | auth.routes → authController.refresh | refreshSchema | AuthTokensResult | 200,400,401 | pública | A/M |
| POST `/auth/logout` | auth.routes → authController.logout | logoutSchema | LogoutResult | 200,400,401 | JWT | A/M |
| GET `/auth/me` | auth.routes → authController.me | — | User o null | 200,401 | JWT | A/M; F-004 |
| PATCH `/users/me` | user.routes → userController.updateMe | updateProfileSchema | User | 200,400,401,404,409 | JWT | A/M |
| GET `/users` | user.routes → userController.list | listUsersQuerySchema: page,limit,search | User[] + Pagination | 200,400,401,403,429 | ADM15 | A/M |
| GET `/users/{id}` | user.routes → userController.getById | id UUID | User | 200,400,401,403,404,429 | ADM15 | A/M |
| PATCH `/users/{id}/status` | user.routes → userController.updateStatus | id UUID; updateUserStatusSchema | User | 200,400,401,403,404,429 | ADM15 | A/M |
| POST `/raffles` | raffle.routes → raffleController.create | createRaffleSchema | Raffle | 201,400,401,403 | JWT | A/M |
| GET `/raffles` | raffle.routes → raffleController.list | listRafflesQuerySchema: page,limit,state | Raffle[] + Pagination | 200,400,401 | JWT | A/M |
| GET `/raffles/{id}` | raffle.routes → raffleController.getById | id UUID | Raffle | 200,401,403,404,500 | JWT | A/M; F-001 |
| PATCH `/raffles/{id}` | raffle.routes → raffleController.update | id UUID; updateRaffleSchema | Raffle | 200,400,401,403,404,409,500 | JWT | A/M |
| DELETE `/raffles/{id}` | raffle.routes → raffleController.remove | id UUID | Raffle | 200,401,403,404,409,500 | JWT | A/M |
| POST `/raffles/{id}/publish` | raffle.routes → raffleController.publish | id UUID | Raffle | 200,401,403,404,409,500 | JWT | A/M |
| POST `/raffles/{id}/cancel` | raffle.routes → raffleController.cancel | id UUID | Raffle | 200,401,403,404,409,500 | JWT | A/M |
| GET `/public/raffles/{publicToken}` | raffle.routes → raffleController.getPublic | publicToken string | PublicRaffle | 200,404 | pública | A/M |
| POST `/raffles/{raffleId}/participants` | participant.routes → participantController.create | raffleId UUID; createParticipantSchema | Participant | 201,400,401,403,404,409,500 | JWT | A/M |
| GET `/raffles/{raffleId}/participants` | participant.routes → participantController.list | raffleId UUID; page,limit,search | Participant[] + Pagination | 200,400,401,403,404,500 | JWT | A/M |
| POST `/raffles/{raffleId}/participants/bulk` | participant.routes → participantController.bulk | raffleId UUID; bulkParticipantsSchema | ImportJob | 201,400,401,403,404,409,500 | JWT | A/M |
| DELETE `/raffles/{raffleId}/participants/{participantId}` | participant.routes → participantController.remove | dos UUID | Participant | 200,401,403,404,409,500 | JWT | A/M |
| POST `/raffles/{raffleId}/prizes` | prize.routes → prizeController.create | raffleId UUID; createPrizeSchema | Prize | 201,400,401,403,404,409,500 | JWT | A/M |
| GET `/raffles/{raffleId}/prizes` | prize.routes → prizeController.list | raffleId UUID; page,limit | Prize[] + Pagination | 200,400,401,403,404,500 | JWT | A/M |
| DELETE `/raffles/{raffleId}/prizes/{prizeId}` | prize.routes → prizeController.remove | dos UUID | Prize | 200,401,403,404,409,500 | JWT | A/M |
| POST `/raffles/{raffleId}/executions` | execution.routes → executionController.execute | raffleId UUID; executeRaffleSchema | Execution | 201,400,401,403,404,409,500 | JWT | A/M; F-002 |
| GET `/raffles/{raffleId}/executions` | execution.routes → executionController.listByRaffle | raffleId UUID; page,limit | Execution[] + Pagination | 200,400,401,403,404,500 | JWT | A/M |
| GET `/executions/{id}` | execution.routes → executionController.getById | id UUID | Execution | 200,401,403,404,500 | JWT | A/M |
| GET `/results/{id}` | result.routes → resultController.getById | id UUID | Result | 200,401,403,404,500 | JWT | A/M |
| GET `/public/results/{verificationHash}` | result.routes → resultController.getPublicByHash | hash string | PublicResult | 200,404 | pública | A/M; F-003 |
| GET `/public/results/{verificationHash}/verify` | result.routes → resultController.verify | hash string | Verification | 200,404 | pública | A/M; F-003/F-006 |
| GET `/billing/plans` | billing.routes → billingController.listPlans | — | Plan[] | 200,500 | pública | A/M |
| POST `/billing/plans` | billing.routes → billingController.createPlan | createPlanSchema | Plan | 201,400,401,403,409,429 | ADM15 | A/M |
| POST `/billing/subscribe` | billing.routes → billingController.subscribe | subscribeSchema | Subscription | 201,400,401,404,409 | JWT | A/M |
| GET `/billing/subscription` | billing.routes → billingController.activeSubscription | — | Subscription o null | 200,401 | JWT | A/M |
| GET `/billing/account` | billing.routes → billingController.account | — | Account (grafo observado) | 200,401,404 | JWT | M; F-005 |
| GET `/billing/payments` | billing.routes → billingController.payments | — | Payment[] | 200,401 | JWT | A/M |
| POST `/billing/paypal/create-order` | billing.routes → billingController.createPaypalOrder | createPaypalOrderSchema | PayPalOrder | 201,400,401,403,404,409 | JWT | A/M |
| POST `/billing/paypal/capture-order` | billing.routes → billingController.capturePaypalOrder | capturePaypalOrderSchema | PayPalCapture | 200,400,401,403,404,409 | JWT | A/M |
| POST `/billing/subscription/cancel` | billing.routes → billingController.cancelSubscription | — | Subscription | 200,401,404 | JWT | A/M |
| POST `/billing/payments/mock-approve` | billing.routes → billingController.approvePayment | approvePaymentSchema | Payment | 200,400,401,403,404,409,429 | ADM15 | A/M |
| GET `/ops/audit-logs` | audit.routes → auditController.list | schema local: page,limit,entityType | AuditLog[] + Pagination | 200,400,401,403,429 | ADM15 | A + M en controller:5-9 |
| GET `/ops/kpis` | audit.routes → auditController.kpis | — | KPIs observados | 200,401,403,429 | ADM15 | A/M |

## Alcance automático y revisión manual

El checker deriva del código rutas, controller, status de éxito, presencia y nombre de validadores, propiedades/requeridos/restricciones Zod, path/query parameters, JWT, rol ADMIN, MFA y política de rate limit; también resuelve referencias y exige los DTO públicos específicos. Las ramas 403/404/409 y los grafos dinámicos de Prisma se contrastan manualmente con servicios y pruebas de integración. El schema local de auditoría no se exporta: se registra explícitamente como revisión manual, no como PASS automático.

Las 49 definiciones actuales sustituyen las 35 de R1. Tipan requests, proyecciones públicas, cuenta, entitlements, uso, importación, auditoría, KPIs y resultados PayPal. `Execution` y `Result` conservan relaciones Prisma profundas cuyo contenido se revisó manualmente; esa parte no se presenta como derivación automática completa.
