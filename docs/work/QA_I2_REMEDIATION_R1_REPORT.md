# RandomFates — I2 Remediation R1

**Fecha:** 2026-11-27 (America/Lima)  
**Backend:** `qa/lab-server` @ `e020cd6082a4bcf7d8f57766e15e7b324c860394`  
**Corrida formal final:** `reports/backend/integration/runs/2026-11-27-i2-remediation-r1-03/`  
**Dictamen R1:** **REQUIERE CORRECCIONES**. El laboratorio y la evidencia fueron endurecidos, pero CR-01 branches y las decisiones F-004/F-006 impiden cierre.

## 1. Estado Git inicial y final

| Control | Inicial | Final |
|---|---|---|
| Rama/HEAD backend | `qa/lab-server` / `e020cd6082a4bcf7d8f57766e15e7b324c860394` | Igual |
| Historial | baseline `78cfbd1`, I1-A `063a3ca`, I1-B `e020cd6` | Igual; sin commits |
| Rama/HEAD frontend | `main` / `bd6e7931b03004384ae14fd6116dabe46f766d80` | Igual; limpio |
| `src/` y `prisma/schema.prisma` | Sin cambios R1 autorizados | `git diff -- src prisma/schema.prisma` vacío |
| Estado backend | Trabajo I2 previo sin commit | Sigue sin commit; R1 solo en alcance QA/documental permitido |

Los cambios rastreados siguen siendo `MANIFEST.md`, documentación técnica API/arquitectura/ejemplo y `package*.json`; los nuevos son configuración Jest I2, migración, scripts y tests I2. No se creó/cambió rama, commit, push, merge, reset, clean, restore ni rebase.

## 2. Bloqueos del dictamen independiente

| Bloqueo | Estado R1 | Evidencia/resultado |
|---|---|---|
| I2-AUD-B01 CR-01 | **Pendiente** | 3/4 métricas superan 80%; branches `313/492 = 63.61%`. Gate FAIL. |
| I2-AUD-B02 OpenAPI semántico | **Resuelto documentalmente** | 46 operaciones, 35 schemas, 19 request schemas/cuerpos y 9 respuestas 201; seguridad y restricciones reconciliadas. |
| I2-AUD-B03 checker superficial | **Resuelto** | Descubre routers/middlewares/controllers; 46/46, 0 errores; 6 mutaciones negativas detectadas. Errores de servicio quedan marcados para revisión manual. |
| I2-AUD-B04 manifiesto de entrada | **Resuelto** | 93 entradas materiales; hashes antes/después idénticos. |
| I2-AUD-B05 runner incompleto | **Resuelto** | Preflight, versiones, esquema, type-checks, OpenAPI, negativas, Jest/JUnit/cobertura, catálogo, estados, cleanup y manifiestos automáticos. |
| I2-AUD-B06 Jest directo | **Resuelto** | `globalSetup` valida Docker y PostgreSQL; prueba negativa sin `DATABASE_URL` falló cerrado antes de ejecutar tests. `npm run test:integration:i2` usa el runner. |
| I2-AUD-B07 ownership tardío | **Resuelto** | `verify-ownership.sh --preflight` corre antes de `compose up` y valida nombre/labels/proyecto/servicio/imagen/puerto/mount/volumen. |
| I2-AUD-B08 limpieza/estado PostgreSQL | **Resuelto** | 30 observaciones, 26 con fixtures, las 16 tablas alcanzaron conteos no cero, 0 residuos después; estado final completo y migración. |
| I2-AUD-B09 decisiones | **Documentado, pendiente de aprobación** | `QA_I2_SECURITY_AND_BUSINESS_DECISIONS.md`; no se modificó producción. |
| I2-AUD-B10 nueva ejecución | **Ejecutado con FAIL de gate** | R1-03 es reproducible y sellada; 30/30 casos PASS, pipeline FAIL por branches. |

## 3. Infraestructura y guardas R1

- `infra/i2/generate-env.sh`: whitelist de seis claves, rechazo de claves/duplicados/formato inesperado, archivo regular no symlink, owner y modo 600. No imprime valores.
- `qa/api/i2/run-i2.sh`/`run-i2-protected.sh`: no usa `source` ni `eval`; parsea y exporta solo claves validadas; `flock` exclusivo; traps EXIT/INT/TERM/HUP; código de salida; recuperación y cleanup; integridad de entradas.
- `infra/i2/verify-ownership.sh`: preflight antes de montaje y verificación requerida después; no se apropia de recursos sin identidad completa.
- `scripts/i2-db-guard.cjs`: comprueba URL/DIRECT_URL y, efectivamente, Docker y `current_database/current_user/inet_server_port/server_version`.
- `scripts/i2-jest-global-setup.cjs` y teardown: Jest directo queda protegido y la limpieza final vuelve a validar identidad.
- `scripts/i2-postgres-state.cjs`: inventario de tablas/migraciones/conteos y cleanup transaccional explícito.
- La siguiente invocación recupera residuos tras una interrupción recuperable. Se documenta que SIGKILL/caída de host no ejecuta traps.

No se reinició Docker global. Los servicios históricos siguieron healthy bajo proyecto `infra`; I2 permaneció en `127.0.0.1:55432`, proyecto `randomfates-i2`. No se consultaron ni modificaron datos históricos.

## 4. Reconciliación OpenAPI

`docs/api/openapi.json` conserva las 46 rutas reales y ahora contiene:

- `API_PREFIX` representado como variable del server (default `/v1`) y metadata de `ADMIN_API_SEGMENT` (default `/ops`);
- los 21 conjuntos de parámetros de ruta; UUID donde el modelo/uso lo exige y token/hash como string;
- parámetros de paginación, búsqueda, estado y `entityType` con límites Zod;
- request bodies para register/login/OTP/refresh/logout/perfil/estado, recursos, bulk, ejecución, planes, suscripción y pagos;
- status de éxito reales, incluidos nueve `201`;
- envelopes de respuesta con modelos User/Raffle/Participant/Prize/Execution/Result/Plan/Subscription/Payment y otros;
- JWT público/privado, ADMIN, MFA 15 min y políticas de rate limit;
- enums, longitudes, cantidades y restricciones respaldadas por Zod/modelo;
- `x-known-findings` para F-001…F-006. El comportamiento defectuoso se describe como observado, no como seguro ni aceptado.

## 5. Capacidad y límite del verificador

El checker analiza archivos `routes/*.ts`, extrae método/path/middlewares/handler y lee el bloque del controlador para detectar body/query Zod y status explícito. Valida paridad, parámetros, cuerpos, status, seguridad, metadata ADMIN/MFA/rate-limit, schemas/referencias y prefijos. Las pruebas negativas sobre copias temporales demostraron detección de: parámetro faltante, body faltante, status incorrecto, seguridad incorrecta, `$ref` roto y prefijo sin metadata.

No infiere de forma fiable todas las excepciones internas 403/404/409; emite 46 ítems de revisión manual, contrastados parcialmente por integración. Esta limitación no se presenta como PASS automático.

## 6. Pruebas nuevas y resultado

Se preservaron los 18 identificadores originales. Se añadieron 12 casos:

- `I2-AUTH-006/007`: logout selectivo/global, resend, expiración, intentos y sesiones.
- `I2-USER-001`: correo/contraseña propia y conflictos.
- `I2-RAF-002`, `I2-PAR-002`, `I2-PRI-001`: listado, filtros, cambios, cancelación, borrado, propiedad, locks y bulk Premium.
- `I2-EXE-002`, `I2-RES-001`: precondiciones, historial, acceso y privacidad/caracterización.
- `I2-BILL-003/004`: suscripción, aprobación mock, planes, Free y captura ajena.
- `I2-ADM-003`: filtro de auditoría, rol, paginación y MFA vencido.
- `I2-OTP-CLEANUP-001`: eliminación selectiva >24 h.

JUnit R1-03: **6 suites; 30 PASS; 0 FAIL; 0 ERROR; 0 SKIP**. Las caracterizaciones F-001…F-005 permanecen sin cambiar expectativas; su PASS solo reproduce conducta. F-006 sigue confirmado por código/respuesta.

## 7. CR-01 y denominadores reales

Universo: 59 de 61 archivos TypeScript productivos no generados. Solo se excluyen `src/server.ts` (listener TCP no usado por Supertest) y `src/types/express.d.ts` (declaración no ejecutable). Prisma generado está fuera del universo de 61. No se mezclan métricas I1/I2.

| Métrica | Cubierto/total | Resultado |
|---|---:|---|
| Statements | 1100/1210 — **90.90%** | ≥80 |
| Branches | 313/492 — **63.61%** | **FAIL** |
| Functions | 182/189 — **96.29%** | ≥80 |
| Lines | 1076/1149 — **93.64%** | ≥80 |

Mayores déficits de branches verificables: `env.ts` 22/48 no cubiertas; `raffle.service.ts` 20/48; `paypal.gateway.ts` 19/23 (ramas Live prohibidas en I2); `billing.service.ts` 16/39; `entitlements.service.ts` 15/50; `execution.service.ts` 13/42; `random-engine.ts` 10/20; `auth.service.ts` 7/42; `user.service.ts` 6/22. También existen ramas defensivas de controllers/excepciones. No se excluyeron ni se añadieron tests artificiales para elevar el porcentaje.

**CR-01 no está satisfecho.** Resolverlo requiere casos legítimos adicionales y, para PayPal/Resend reales, una costura/mocking autorizado que cubra fallos sin red externa; no corresponde habilitar Live.

## 8. PostgreSQL inicial, fixtures y final

- Identidad: `randomfates_i2_test` / `randomfates_i2`, PostgreSQL `16.15`, puerto efectivo 5432 dentro del contenedor.
- Esquema: 16/16 tablas de dominio; `_prisma_migrations` presente; `20261126_i2_initial` aplicada.
- R1-03 registró 30 limpiezas; 26 tenían fixtures y ninguna dejó residuos.
- Máximos previos observados: users 3, sessions 2, plans 5, subscriptions/payments 1, raffles 2, participants 4, prizes 1, import_jobs 1, executions/results/result_winners 1, realtime_events/auth challenges 3, audit logs 2 y usage metrics 1.
- Estado final: conteo 0 en las 16 tablas de dominio; migración técnica preservada.
- No se recreó una base vacía porque el volumen I2 existente verificó identidad y migración; `migrate deploy` fue idempotente. No se destruyeron recursos históricos para fabricar esa evidencia.

## 9. Manifiestos, digests y procedencia

R1-03 selló 93 entradas antes de ejecutar: los 59 fuentes productivos no generados, tests/helpers/setup/guardas, scripts Docker/runner, migración, `prisma.config.ts`, schema, package/lock, TypeScript/Jest y OpenAPI. El manifiesto before y after fue idéntico:

- input manifest: `0598733c192b1e63d0a21d1cc468d65669d05ec0cd9f55365145e537c8788df5`;
- artifact manifest: 163 entradas, digest `13483f75e9b6e8502ac5f5d5683b53e57fd5724d1d005b85881f2a141907a461`;
- `sha256sum -c` de manifiesto/digest: PASS.

Los documentos de cierre creados después de la corrida no se presentan como entradas selladas; los artefactos de ejecución están separados. Las corridas R1 diagnóstica, R1-01 y R1-02 se preservan sin reetiquetar.

## 10. Preservación de I1 y evidencia anterior

- I1-A: 8/8 hashes OK.
- I1-B: 42/42 hashes OK.
- I2 formal-02 histórico: 79 entradas; digest sigue `0cd60efa38df97ed0d296eff523e31c5a8318fd35d82d02d0002d7649c85ba5a`, verificación PASS.
- No se modificaron `2026-11-26-i2-diagnostic-01`, `formal-01` ni `formal-02`.

## 11. Hallazgos y decisiones abiertas

Permanecen `I2-F-001`…`I2-F-006`. En particular, F-004 (tokens tras desactivación) y F-006 (verificación no criptográfica) son bloqueos funcionales. También requieren decisión privacidad de `/verify`, Premium expirado, timestamp MFA futuro y transición DRAFT/ACTIVE. Las alternativas y política propuesta están en `QA_I2_SECURITY_AND_BUSINESS_DECISIONS.md`; ninguna está aprobada en nombre del autor.

## 12. Recomendación

No declarar I2 cerrado. Solicitar una nueva auditoría independiente de B02–B08 y B10 usando R1-03. Mantener B01, F-004 y F-006 como bloqueos. Para una R2, autorizar únicamente pruebas/costuras necesarias para branches legítimas y decisiones productivas explícitas; no reducir el universo ni habilitar integraciones Live.
