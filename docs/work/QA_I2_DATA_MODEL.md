# RandomFates — I2: modelo de datos verificado

## Modelos productivos

| Área | Modelos/tablas |
|---|---|
| Identidad | `User/users`, `Session/sessions`, `AuthOtpChallenge/auth_otp_challenges` |
| Billing | `Plan/plans`, `Subscription/subscriptions`, `Payment/payments`, `UsageMetric/usage_metrics` |
| Sorteos | `Raffle/raffles`, `Participant/participants`, `Prize/prizes`, `ImportJob/import_jobs` |
| Ejecución | `Execution/executions`, `Result/results`, `ResultWinner/result_winners`, `RealtimeEvent/realtime_events` |
| Auditoría | `AuditLog/audit_logs` |

Total: 16 modelos/tablas productivos. PostgreSQL contiene además `_prisma_migrations`.

## Restricciones relevantes

- `users.email`, `raffles.public_token`, `payments.transaction_reference`, `results.execution_id` y `auth_otp_challenges.challenge_token` son únicos.
- Participante: único por `(raffle_id, identifier)`.
- Ganador: posición y participante únicos dentro de un resultado.
- `results.verification_hash` solo tiene índice, no unicidad.
- No existe unicidad para ejecución activa por sorteo ni para métrica por usuario/tipo/periodo.

## Migración I2

- Fuente: `prisma/schema.prisma`, sin cambios.
- SQL: `prisma/migrations/20261126_i2_initial/migration.sql`.
- Aplicación: `prisma migrate deploy` solo contra `randomfates_i2_test` vacía.
- Observado: una migración registrada y 17 tablas públicas (16 de dominio + metadatos Prisma).
- No se ejecutó `db push`, `migrate reset` ni operación alguna en las BD históricas.

## Integridad observada

I2-EXE-001 confirmó un grafo `Raffle FINISHED → Execution SUCCESS → Result → ResultWinner` con `seedHash`, `verificationHash` y tres eventos persistidos. La limpieza final dejó `users=0`; las tablas y migración permanecen.

