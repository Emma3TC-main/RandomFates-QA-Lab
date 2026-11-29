# RandomFates — I2: baseline de arquitectura

## Host y ejecución

- Host real: KDE neon/Linux; Docker Engine 29.1.3 y Compose 2.40.3.
- Node `v20.20.2`, npm `10.8.2`.
- Backend Express 5/TypeScript/Prisma; `src/server.ts` abre el listener y `src/app.ts` exporta la aplicación para Supertest.
- Frontend React/Create React App; no fue modificado ni ejecutado en I2.

## Flujo ejecutable

```text
HTTP /v1
  → Router
  → middleware auth/RBAC/MFA/rate-limit
  → Controller + Zod
  → Service
  → Prisma 7.8.0 resuelto por lockfile
  → adapter-pg
  → PostgreSQL 16 I2
```

No existe capa Repository independiente. Los eventos llamados realtime se insertan en PostgreSQL; no existe Socket.IO/WebSocket ejecutable.

## Composición modular

`src/app.ts` monta health, auth, users, raffles, participants, prizes, executions, results, billing y audit. `API_PREFIX` vale `/v1` por defecto; `ADMIN_API_SEGMENT` vale `/ops`.

## Infraestructura separada I2

| Recurso | Identidad |
|---|---|
| Proyecto Compose | `randomfates-i2` |
| Contenedor | `randomfates-i2-postgres` |
| Imagen | `postgres:16-alpine` |
| Puerto host | `127.0.0.1:55432` |
| BD/usuario | `randomfates_i2_test` / `randomfates_i2` |
| Volumen | `randomfates_i2_pgdata` |
| Etiqueta | `randomfates.qa.scope=i2` |

Las guardas R1 verifican preventivamente nombre, proyecto Compose, servicio, etiquetas, imagen/ID, puerto, volumen y mount antes de `compose up`. Después verifican la identidad efectiva PostgreSQL (`current_database`, `current_user`, puerto y versión). El mismo control corre desde `globalSetup`, por lo que Jest directo falla cerrado. Los contenedores históricos permanecieron activos bajo proyecto `infra`.

## Externalidades en I2

- PayPal: `PAYPAL_ENABLE_MOCK=true`; ninguna llamada externa.
- OTP: flujo real de persistencia, con correo de desarrollo silenciado y hash sintético controlado en la BD I2.
- Resend/Mailpit: no invocados.
- Frontend/servicios Live: no invocados.

Referencias: `infra/i2/`, `qa/api/i2/run-i2.sh`, `scripts/i2-db-guard.cjs`, `tests/i2/setup/isolate-environment.cjs`.

