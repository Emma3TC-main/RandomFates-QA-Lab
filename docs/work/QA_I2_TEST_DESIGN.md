# RandomFates — I2: diseño de integración

## Objetivo

Verificar contratos HTTP reales con `Supertest(app)` y persistencia real Prisma/PostgreSQL en una BD exclusiva I2, sin listener TCP del backend ni servicios externos.

## Arquitectura del harness

- Config separada: `jest.integration.i2.config.cjs`; no modifica descubrimiento I1.
- Seis specs modulares y `maxWorkers: 1`.
- Factories con emails, passwords y UUID sintéticos por corrida.
- Guardas URL y runtime de `current_database/current_user/server_port`.
- Limpieza referencial solo después de comprobar identidad I2.
- `cwd` movido a `/tmp` antes de importar el SUT para impedir lectura del `.env` histórico.
- PayPal mock y salida de OTP/realtime silenciada en casos que generan valores sensibles.

## Suites

| Suite | Casos | Riesgos |
|---|---:|---|
| health/auth | 7 | salud, envelope, registro, OTP, refresh, JWT |
| auth/profile/cleanup R1 | 4 | logout selectivo/global, resend/expiración/intentos OTP, perfil y cleanup selectivo |
| raffle/execution | 5 | validación, propiedad, entitlements, integridad, resultado público, caracterizaciones |
| resource lifecycle R1 | 5 | RAF/PAR/PRI/EXE/RES, filtros, estados, propiedad e historial |
| billing/admin | 6 | planes, PayPal mock, cancelación, RBAC/MFA, sesión y premium expirado |
| billing/audit R1 | 3 | suscripción/pago, permisos, filtros y MFA vencido |
| functional gaps R2 | 8 | precondiciones, terminales, ausentes, límites, billing/OTP/usuario |
| **Total integración** | **38** | 18 originales + 12 R1 + 8 R2 |
| unitarias complementarias R2 | 9 | env, PayPal/Resend con dobles locales y JWT runtime |

## Criterios de aceptación

- PA falla si el código HTTP, envelope o persistencia no coincide con el contrato verificado.
- PC fija la conducta observada sin aprobarla como requisito; genera decisión/hallazgo.
- Cero red externa; cualquier dependencia Live bloquea el caso.
- JUnit, cobertura y logs pertenecen al mismo run id.
- No hay retry de fallos funcionales.

## Exclusiones conscientes

- Concurrencia EXE-03A/B, DATA-01/02 y fallo inyectado EXE-04C se reservan para I3.
- No E2E/browser, carga, ZAP, PayPal Sandbox real, Resend ni WebSocket.
- CR-01 aplica un gate explícito de 80% en statements, branches, functions y lines.

## Universo CR-01 R1

Se incluyen 59 de 61 archivos TypeScript productivos no generados: `src/**/*.ts`, incluidos app/config, infraestructura, routers, controllers, services, validators, engine, DTO, enums, excepciones, middlewares y utilidades. Se excluyen únicamente:

- `src/server.ts`: adaptador de listener TCP; Supertest integra `src/app.ts` sin abrir puerto.
- `src/types/express.d.ts`: declaración TypeScript sin JavaScript ejecutable.

`src/generated/**` es código generado por Prisma y no pertenece a los 61 archivos productivos no generados. No se excluyen PayPal, mail, configuración ni ramas defensivas aunque disminuyan el porcentaje. I1 y I2 permanecen como universos y ejecuciones independientes.

## Pipeline reproducible

`qa/api/i2/run-i2.sh` ejecuta: guard → Compose up/wait → propiedad → validate/generate/migrate → type-check productivo/tests → Jest/JUnit/cobertura → limpieza de fixtures por suites → identidad PostgreSQL → hashes.
## Delta I2-R2

R2 agrega `r2-functional-gaps.integration.spec.ts` (8 casos) y `config-gateways.r2.unit.spec.ts` (9 casos). La medición de integración queda separada de la consolidada: la primera conserva trazabilidad I2 y la segunda ejecuta, sobre una sola versión, integración I2 + unitarias I2-R2 + unitarias aplicables existentes. La suite JWT sellada de I1-B conserva su mapper exclusivo y no se mezcla con el secreto del runner; el riesgo runtime de claims se caracteriza mediante I2-R2-UNIT-009.

El universo consolidado mantiene 59 fuentes: `src/**/*.ts`, salvo generado, `src/server.ts` y `.d.ts`. Los criterios son 0 fallos/skips, limpieza e integridad PASS y ≥80% en statements/branches/functions/lines. PayPal, Resend y fallos de red se prueban solo con dobles locales.
