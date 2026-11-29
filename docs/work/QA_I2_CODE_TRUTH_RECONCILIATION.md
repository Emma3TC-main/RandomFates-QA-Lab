# RandomFates — I2: conciliación de verdad de código

**Corte:** 2026-11-26 (America/Lima)  
**Backend:** `qa/lab-server` en `e020cd6082a4bcf7d8f57766e15e7b324c860394` antes de cambios I2 no confirmados.  
**Método:** inspección de routers/controladores/servicios/validadores/Prisma, comparación automática OpenAPI y ejecución Supertest sobre PostgreSQL I2.

## Jerarquía aplicada

1. El código productivo y su comportamiento observado describen el SUT implementado.
2. `PLAN_RF_001_v0.2` conserva autoridad normativa para CR-01..CR-09 y TP-01..TP-15.
3. Documentación técnica interna se corrigió cuando divergía del código.
4. Guía Windows/WSL se conserva como referencia histórica; el host real es KDE neon.

## Verdad reconstruida

| Tema | Estado verificado | Fuente |
|---|---|---|
| API | 46 combinaciones método-ruta bajo `/v1`; administración `/ops` por defecto | `src/app.ts`; `src/modules/*/routes/*.ts`; `scripts/check-openapi-i2.cjs` |
| Arquitectura | Route → Controller → Service → Prisma → PostgreSQL; sin Repository | `src/app.ts`; servicios de `src/modules/` |
| Datos | 16 modelos productivos y 9 enums; migración inicial I2 aplicada | `prisma/schema.prisma`; `prisma/migrations/20261126_i2_initial/migration.sql` |
| Auth | registro emite tokens; login exige OTP; refresh rota sesión; logout revoca | `auth.service.ts`; casos I2-AUTH-001..005 |
| RBAC admin | rol ADMIN + rate limit + MFA reciente de 15 min | rutas users/audit/billing; I2-ADM-001 |
| Sorteo | DRAFT/ACTIVE/FINISHED/CANCELLED; ejecución también acepta DRAFT | `execution.service.ts`; I2-PC-RAF-005 |
| Resultado | persiste hash/seedHash/ganadores; `/verify` hace lookup, no recomputación | `result.service.ts`; I2-EXE-001 |
| Realtime | eventos en tabla `realtime_events`; no hay transporte WebSocket | `realtime.service.ts` |
| Mail | Resend o consola de desarrollo; Mailpit no está conectado | `mail.service.ts` |
| PayPal | sandbox o mock; I2 usó exclusivamente mock | `paypal.gateway.ts`; I2-BILL-002 |

## Documentado, observado e inferido

- **Observado:** 18/18 pruebas formales PASS; migración I2 aplicada; 16 tablas de dominio más `_prisma_migrations`; fixtures limpios al terminar.
- **Inferido del código:** campos `winnersCount`, `allowDuplicates` y `force` no gobiernan actualmente la selección/ejecución.
- **Documentado normativo:** CR-01 exige 80% en el alcance medido; I2 midió menos y no declara cumplimiento global.
- **No verificado:** concurrencia EXE-03A/B, fallos postransacción EXE-04C, carga, E2E, seguridad ofensiva y servicios externos.

## Resultado de conciliación

`docs/api/openapi.json` pasó de 35 a 46 operaciones y `/admin` a `/ops`. El comparador produjo `implemented=46`, `documented=46`, `missing=0`, `extra=0`. Se corrigieron además `docs/api/endpoints.md`, `docs/architecture/backend-structure.md`, `docs/examples/full-flow.http` y `MANIFEST.md`.

## Reconciliación R1

La paridad de inventario no se considera ya suficiente. El OpenAPI R1 contiene 35 schemas, parámetros/cuerpos/códigos/seguridad y restricciones observadas. El checker reconstruye las 46 operaciones desde routers y controladores, obtuvo `semantic_errors=0` y detectó seis mutaciones negativas. Las excepciones 403/404/409 originadas en servicios permanecen como revisión manual contrastable con integración.

