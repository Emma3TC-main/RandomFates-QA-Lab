# RandomFates — Diseño técnico del incremento I1 de pruebas unitarias y caja blanca

**Identificador documental:** QA-I1-UNIT-DESIGN  
**Versión:** 1.0  
**Fecha de corte:** 2026-11-21  
**Workspace:** `/home/emma3tc/lab/randomfates`  
**Estado:** diseño formalizado; implementación no autorizada  
**Línea base backend:** `78cfbd19605493a4607baebc93fba96648ec8eeb`  
**Línea base frontend:** `bd6e7931b03004384ae14fd6116dabe46f766d80`  
**Estado de ejecución:** no se ejecutaron pruebas, compilaciones, instalaciones, migraciones, consultas de base de datos, servicios ni solicitudes contra el SUT.

## 1. Propósito, alcance y límites

Este documento formaliza el diseño técnico de **I1 — Infraestructura de pruebas unitarias y caja blanca**. Convierte la propuesta de `docs/work/QA_BASELINE_ANALYSIS.md` en un diseño implementable y revisable, sin iniciar todavía la programación.

La jerarquía de fuentes se conserva: los repositorios y su documentación interna representan la solución final disponible; el Plan de Pruebas establece las obligaciones académicas; el ZIP preliminar aporta antecedentes que deben reconciliarse; y el laboratorio aporta contexto operativo sin convertir evidencia histórica en resultados actuales.

I1 se limita a unidades verificables sin PostgreSQL, infraestructura HTTP, servicios externos ni datos reales. No comprende integración Prisma, persistencia, Supertest, E2E, PayPal, Resend, Mailpit, WebSocket, carga, seguridad dinámica ni workflows CI de TP-06. Tampoco autoriza declarar cumplimiento de CR-01 o CR-05 antes de ejecutar y medir.

## 2. Referencias verificables

| Fuente | Ubicación | Uso en I1 |
|---|---|---|
| Instrucciones | `AGENTS.md` | Restricciones, baselines y metodología QA. |
| Informe reconciliado | `docs/work/QA_BASELINE_ANALYSIS.md` | Alcance, riesgos, trazabilidad e incremento I1. |
| Plan convertido | `docs/work/referencias/PLAN_RF_001_v0.2.md:298-314,337-354` | CR-01, CR-05 y TP-05. |
| Manifiesto backend | `repos/randomfates-backend/package.json:1-38` | Versiones y ausencia actual de Jest. |
| TypeScript | `repos/randomfates-backend/tsconfig.json:6-63` | ES2022, CommonJS, strict e inclusión de `src`. |
| Random Engine | `repos/randomfates-backend/src/modules/executions/engine/random-engine.ts:22-168` | Aleatoriedad, selección y hashes. |
| Utilidades | `repos/randomfates-backend/src/shared/utils/tokens.ts:1-8`; `otp.ts:1-26` | SHA-256, tokens y OTP. |
| Seguridad | `repos/randomfates-backend/src/infrastructure/security/jwt.service.ts:1-24` | JWT. |
| Middlewares | `repos/randomfates-backend/src/shared/middlewares/auth.middleware.ts:9-54`; `admin-security.middleware.ts:7-36` | Auth, roles y MFA. |

## 3. Descomposición formal de I1

### 3.1 I1-A — Harness y unidades puras prioritarias

**Objetivo:** crear la infraestructura mínima y probar Random Engine, utilidades deterministas, DTO, excepciones y los 26 esquemas Zod.

**Dependencias:** autorización futura para modificar backend; rama QA coordinada por separado; instalación posterior de dependencias; DEC-I1-03 sobre transformador; DEC-I1-04 sobre cobertura.

**No depende de:** PostgreSQL, Prisma en ejecución, WebSocket, PayPal, Resend, Mailpit, k6 o ZAP.

**Cambios productivos esperados:** ninguno. Todo cambio al motor o validadores requerirá autorización independiente.

#### Criterios de entrada I1-A

- autorización explícita de implementación y rama posterior acordada;
- baseline/commit autorizado y limpio;
- versiones de Jest/transformador aprobadas;
- alcance medido de cobertura documentado;
- convención de evidencias y datos sintéticos revisada.

#### Criterios de salida I1-A

- harness y type-check reproducibles;
- casos no condicionados I1-RNG, I1-CRY, I1-OTP, I1-DTO, I1-EXC, I1-ASY e I1-VAL ejecutados;
- JUnit y cobertura generados;
- evidencia de cero acceso a DB, `.env`, red o datos reales;
- cobertura evaluada contra el alcance aprobado, sin afirmaciones no medidas;
- caracterizaciones separadas de defectos y cambios deseados.

### 3.2 I1-B — Seguridad y middleware aislados

**Objetivo:** probar JWT, autenticación, autorización y MFA reciente mediante mocks de configuración, reloj y dependencias, sin levantar Express.

**Dependencias:** harness I1-A; estrategia de mock de `config/env`; DEC-I1-10; secretos ficticios y reloj de prueba.

**No depende de:** sesiones persistidas, usuarios reales, DB, servidor Express o proveedor OTP.

#### Criterios de entrada I1-B

- I1-A estable o harness equivalente aprobado;
- módulo `env` falso cargado antes de OTP/JWT;
- fixtures de claims/roles revisados;
- timers falsos y guardas anti-I/O activos.

#### Criterios de salida I1-B

- I1-JWT e I1-MID ejecutados sin servidor;
- errores y `next` verificados;
- ningún `.env`, secreto, JWT u OTP real utilizado;
- timestamp MFA futuro documentado como caracterización o corregido solo con autorización aparte.

### 3.3 I1-C — Extracción opcional de reglas puras

**Objetivo:** extraer políticas privadas de servicios ligados a Prisma para probarlas sin DB.

**Candidatos:** `numberFeature`, `boolFeature`, `currentPeriod` (`entitlements.service.ts:60-88`); `toDecimalNumber`, `normalizeAmount`, `getBillingMonths`, `buildUrl` (`billing.service.ts:96-125`); y `ensureOwnership` (`raffle.service.ts:29-36`).

**Dependencias:** autorización específica para refactorizar producción, caracterización previa, revisión arquitectónica y acuerdo de alcance TP-05/I2.

**Independencia:** I1-C no bloquea I1-A ni I1-B.

#### Criterios de entrada I1-C

- I1-A estable;
- autorización expresa para modificar producción;
- firmas y alcance de extracción aprobados;
- comportamiento previo documentado.

#### Criterios de salida I1-C

- helpers sin imports de Prisma/red;
- servicios delegan en las funciones extraídas;
- pruebas unitarias y type-check aprobados;
- diff revisado como refactor sin cambio observable, salvo decisión autorizada separadamente.

## 4. Inventario exacto de candidatos

### 4.1 Random Engine

| Elemento | Líneas | Tipo | Subfase |
|---|---:|---|---|
| `RANDOM_ENGINE_VERSION` | 22 | Contrato | I1-A |
| `canonicalParticipant()` | 24-28 | Indirecta por API pública | I1-A |
| `createDeterministicRandomInt()` | 30-55 | Indirecta/caja blanca | I1-A |
| `fisherYates()` | 57-69 | Indirecta/invariantes | I1-A |
| `winnerProof()` | 71-86 | Vector independiente | I1-A |
| `generateSeed()` | 89-92 | Crypto real y spy acotado | I1-A |
| `selectWinners()` | 94-138 | Determinista P0 | I1-A |
| `buildVerificationHash()` | 140-168 | Determinista P0 | I1-A |

Los privados no se exportarán solo para probarlos. Una costura de rejection sampling depende de DEC-I1-12.

### 4.2 Utilidades, contratos y seguridad

| Archivo | Elementos | Subfase |
|---|---|---|
| `src/shared/utils/tokens.ts` | `generatePublicToken`, `sha256`, `generateRefreshToken` | I1-A |
| `src/shared/utils/otp.ts` | `generateOtpCode`, `generateChallengeToken`, `hashOtp`, `maskEmail` | I1-A |
| `src/shared/utils/async-handler.ts` | `asyncHandler` | I1-A |
| `src/shared/dto/api-response.ts` | `successResponse`, `errorResponse` | I1-A |
| `src/shared/exceptions/http.exception.ts` | `HttpException` y cinco subclases | I1-A |
| `src/infrastructure/security/jwt.service.ts` | `signAccessToken`, `verifyAccessToken` | I1-B |
| `src/shared/middlewares/auth.middleware.ts` | `authenticate`, `authorize` | I1-B |
| `src/shared/middlewares/admin-security.middleware.ts` | `requireRecentMfa` | I1-B |

### 4.3 Inventario de 26 esquemas Zod

| Grupo | Archivo | Esquemas | Cant. |
|---|---|---|---:|
| Común | `src/shared/validators/common.schemas.ts` | `idParamSchema` | 1 |
| Auth | `src/modules/auth/validators/auth.schemas.ts` | `registerSchema`, `loginSchema`, `refreshSchema`, `logoutSchema`, `verifyOtpSchema`, `resendOtpSchema` | 6 |
| Billing | `src/modules/billing/validators/billing.schemas.ts` | `createPlanSchema`, `subscribeSchema`, `createPaypalOrderSchema`, `capturePaypalOrderSchema`, `approvePaymentSchema` | 5 |
| Executions | `src/modules/executions/validators/execution.schemas.ts` | `executeRaffleSchema`, `listExecutionsQuerySchema` | 2 |
| Participants | `src/modules/participants/validators/participant.schemas.ts` | `createParticipantSchema`, `bulkParticipantsSchema`, `listParticipantsQuerySchema` | 3 |
| Prizes | `src/modules/prizes/validators/prize.schemas.ts` | `createPrizeSchema`, `listPrizesQuerySchema` | 2 |
| Raffles | `src/modules/raffles/validators/raffle.schemas.ts` | `raffleConfigurationSchema`, `createRaffleSchema`, `updateRaffleSchema`, `listRafflesQuerySchema` | 4 |
| Users | `src/modules/users/validators/user.schemas.ts` | `listUsersQuerySchema`, `updateUserStatusSchema`, `updateProfileSchema` | 3 |
| **Total** |  |  | **26** |

## 5. Clasificación formal de casos

| Código | Tipo | Interpretación |
|---|---|---|
| PA | Aceptación | Verifica comportamiento deseado sustentado por contrato/regla aprobada. |
| PC | Caracterización | Evidencia el comportamiento actual; no afirma que sea correcto. |
| PD | Condicionado a decisión | No fija expected definitivo hasta resolver la decisión. |
| PM | Mixta | Separa variantes de aceptación y caracterización. |

Una PC fallida ante un cambio indica variación observable, no necesariamente defecto. Una PA fallida en ejecución formal es una desviación candidata al flujo de defectos.

## 6. Catálogo completo de casos I1

### 6.1 Random Engine

Fixtures comunes: `S1/S2`, semillas públicas fijas; `P1…P5`, participantes sintéticos; `Z1…Z3`, premios sintéticos; entradas congeladas.

| ID | Tipo | Precondiciones / entradas | Resultado esperado | Pri. | Trazabilidad |
|---|---|---|---|---:|---|
| I1-RNG-001 | PA | Crypto real; `generateSeed()` | Seed hex 64; `seedHash === sha256(seed)` | P0 | CR-01, CR-05 parcial, TP-05 |
| I1-RNG-002 | PA | Spy `randomBytes`; 32 bytes conocidos | Seed/hash exactos; llamada con 32; mock restaurado | P0 | CR-01, CR-05 parcial, TP-05 |
| I1-RNG-003 | PA | Dos llamadas con S1 y mismos fixtures | Winners, premios, posiciones y proofs idénticos | P0 | CR-05 parcial, TP-05 |
| I1-RNG-004 | PA | IDs únicos; mismo set en orden inverso | Resultado idéntico por canonicalización | P0 | CR-05 parcial, TP-05 |
| I1-RNG-005 | PA | Pool suficiente; cantidades 2 y 1 | Tres ganadores/posiciones | P0 | CR-05 parcial, TP-05 |
| I1-RNG-006 | PA | Requeridos > participantes | Cantidad limitada al pool | P0 | CR-05 parcial, TP-05 |
| I1-RNG-007 | PA | `participants: []` | Arreglo vacío, sin proof espurio | P0 | CR-05 parcial, TP-05 |
| I1-RNG-008 | PM | Sin premios; fallback omitido, 2 y 0 | 1, hasta 2 y vacío; fallback 0 caracteriza actual | P1 | CR-01, TP-05 |
| I1-RNG-009 | PA | Excluir P1; elegibles suficientes | P1 no gana | P0 | CR-05 parcial, TP-05 |
| I1-RNG-010 | PC | Exclusiones dejan elegibles insuficientes | Código actual recupera pool total; no aprobar regla aún | P0 | CR-05 parcial, TP-05, DEC-I1-08 |
| I1-RNG-011 | PA | Z1 qty2, Z2 qty1 | Slots Z1,Z1,Z2; posiciones 1,2,3 | P0 | CR-05 parcial, TP-05 |
| I1-RNG-012 | PA | IDs únicos; objetos congelados | Sin mutación ni IDs ganadores repetidos | P0 | CR-05 parcial, TP-05 |
| I1-RNG-013 | PA | S1; hash omitido y luego `sha256(S1)` | Proofs iguales | P0 | CR-05 parcial, TP-05 |
| I1-RNG-014 | PA | Payload independiente fijo | Proof hex 64 e igual al SHA-256 independiente | P0 | CR-05 parcial, TP-05 |
| I1-RNG-015 | PA | IDs en distinto orden | Verification hash idéntico | P0 | CR-05 parcial, TP-05 |
| I1-RNG-016 | PA | Winners en orden distinto | Hash distinto | P0 | CR-05 parcial, TP-05 |
| I1-RNG-017 | PA | Variar un campo del snapshot por vez | Cada fixture concreto cambia el hash | P0 | CR-05 parcial, TP-05 |
| I1-RNG-018 | PM | Algoritmo/limitaciones omitidos y explícitos | Defaults actuales estables; explícitos cambian hash | P1 | CR-01, CR-05 parcial, TP-05 |
| I1-RNG-019 | PD | Cantidad negativa/cero/fraccionaria; fallback negativo | Caracterizar; decidir precondición o hardening | P1 | TP-05, DEC-I1-07 |
| I1-RNG-020 | PD | Dos entradas con mismo participantId | Decidir unicidad contractual o rechazo/deduplicación | P1 | CR-05 parcial, TP-05, DEC-I1-08 |

### 6.2 Criptografía, OTP, JWT y middleware

| ID | Tipo | Precondiciones / entradas | Resultado esperado | Pri. | Trazabilidad |
|---|---|---|---|---:|---|
| I1-CRY-001 | PA | Crypto real; `sha256("abc")` | Vector estándar `ba7816…15ad` exacto | P0 | CR-01, CR-05 parcial, TP-05 |
| I1-CRY-002 | PA | `randomBytes` controlado; 24/48 bytes | Token público 48 hex; refresh 96 hex; contenido exacto | P1 | CR-01, TP-05 |
| I1-OTP-001 | PM | Spy `randomInt`; devuelve 100000 y 999998 | Seis dígitos; llamada actual `randomInt(100000,999999)`; 999999 excluido se caracteriza | P1 | CR-01, TP-05, DEC-I1-09 |
| I1-OTP-002 | PA | 32 bytes conocidos | Challenge exacto de 64 hex | P1 | CR-01, TP-05 |
| I1-OTP-003 | PA | `env` falso; OTP/challenge/pepper fijos | Hash estable; cambia cada componente; no revela pepper real | P1 | CR-01, TP-05 |
| I1-OTP-004 | PM | Email normal, local 1/2 chars, sin @, dominio vacío | Máscara actual o `correo oculto`; cortos se caracterizan | P1 | CR-01, TP-05 |
| I1-JWT-001 | PA | Secreto ficticio y reloj fijo | Firma/verificación conserva claims sintéticos | P1 | CR-01, TP-05 |
| I1-JWT-002 | PA | Token alterado, secreto distinto, expirado | Verificación rechazada | P1 | CR-01, TP-05 |
| I1-MID-001 | PA | `authorize`: sin usuario, rol inválido/válido | 401, 403 o una llamada a `next` | P1 | CR-01, TP-05 |
| I1-MID-002 | PM | Reloj fijo; MFA ausente, inválido, vigente, límite, vencido y futuro | Resultado por variantes siguiente; futuro queda condicionado | P1 | CR-01, TP-05, DEC-I1-10 |

Variantes obligatorias de I1-MID-002:

| Variante | Entrada | Expected actual | Tipo |
|---|---|---|---|
| I1-MID-002.a | `authUser` ausente | `UnauthorizedException` | PA |
| I1-MID-002.b | `mfaVerifiedAt` ausente | `ForbiddenException` | PA |
| I1-MID-002.c | Fecha no parseable | `ForbiddenException` | PA |
| I1-MID-002.d | Edad < maxAge y = maxAge | `next()`; límite inclusivo actual | PA/PC |
| I1-MID-002.e | Edad > maxAge | `ForbiddenException` | PA |
| I1-MID-002.f | Timestamp futuro | Actualmente `next()`; no aprobar aún | PC/PD |

### 6.3 DTO, excepciones y async handler

| ID | Tipo | Precondiciones / entradas | Resultado esperado | Pri. | Trazabilidad |
|---|---|---|---|---:|---|
| I1-DTO-001 | PA | Respuesta con/sin `meta` | Contrato exacto; omisión cuando no se provee | P2 | CR-01, TP-05 |
| I1-DTO-002 | PM | Details objeto, arreglo, 0, false, `""`, null | Objeto/arreglo incluidos; falsy omitidos como caracterización | P2 | CR-01, TP-05, DEC-I1-11 |
| I1-EXC-001 | PA | Construir las seis clases | `instanceof Error`, status, code, message, details | P1 | CR-01, TP-05 |
| I1-ASY-001 | PA | Controller resuelto/rechazado; dobles Express | Rechazo delegado una vez; sin error no llama next por fallo | P1 | CR-01, TP-05 |

### 6.4 Validadores Zod

Cada fila es una tabla parametrizada que debe cubrir valor válido, límites, tipo inválido, defaults y transformaciones.

| ID | Tipo | Precondiciones / entradas | Resultado esperado | Pri. | Trazabilidad |
|---|---|---|---|---:|---|
| I1-VAL-COM-001 | PA | UUID válido, inválido y ausente | Solo objeto con UUID válido | P1 | CR-01, TP-05 |
| I1-VAL-AUT-001 | PA | Emails; password 0/7/8; tokens 19/20; OTP 5/6/7/no numérico | Lowercase, límites, opcionalidad y regex | P1 | CR-01, TP-05 |
| I1-VAL-BIL-001 | PA | Precio negativo/cero; meses 0/1/24/25; refs 2/3/255/256 | Rechazos, aceptación y defaults actuales | P1 | CR-01, TP-05 |
| I1-VAL-EXE-001 | PA | `force` omitido/boolean/no boolean; page/limit | Default false; coerción; page >=1; limit 1..100 | P0 | CR-01, CR-05 parcial, TP-05 |
| I1-VAL-PAR-001 | PA | Nombre/ID/email/fuente; lote 0/1/5000/5001 | Trim, uppercase, lowercase, defaults y límites | P1 | CR-01, TP-05 |
| I1-VAL-PRI-001 | PA | Textos límite; quantity 0/1/100/101/no entero | Default 1; solo entero 1..100 | P0 | CR-01, CR-05 parcial, TP-05 |
| I1-VAL-RAF-001 | PM | Title/type/config/unknown keys/page/limit/state | Defaults/límites; passthrough actual se caracteriza | P1 | CR-01, TP-05 |
| I1-VAL-USR-001 | PA | Email; roles/estados; passwords 7/8/72/73 | Lowercase/enums; nueva exige actual | P1 | CR-01, TP-05 |

## 7. Trazabilidad CR-01, CR-05 y TP-05

| Obligación | Aplicación en I1 | Evidencia prevista | Límite |
|---|---|---|---|
| CR-01 — cobertura global >=80 % en alcance medido | Instrumentar subfases autorizadas | JUnit, resumen y LCOV/HTML/JSON de la misma ejecución | Diseño no demuestra porcentaje; regla exacta depende de DEC-I1-04. |
| CR-05 — integridad del resultado | Determinismo, cardinalidad, proofs y hash | I1-RNG/I1-CRY reproducibles | No prueba persistencia, timestamp, transacción o huérfanos; requiere I3/I4. |
| TP-05 — RNG, validadores, estados y reglas | RNG y 26 schemas en I1-A; middleware/JWT en I1-B; reglas en I1-C/I2 | Catálogo por ID | Reglas embebidas en Prisma no se consideran cubiertas por I1-A. |

### 7.1 Alcance de cobertura de I1

El universo se definirá por subfase y solo incluirá código autorizado.

**I1-A:**

- `src/modules/executions/engine/random-engine.ts`;
- `src/shared/utils/tokens.ts`, `otp.ts`, `async-handler.ts`;
- `src/shared/dto/api-response.ts`;
- `src/shared/exceptions/http.exception.ts`;
- los ocho archivos que contienen los 26 esquemas Zod.

**I1-B, cuando se autorice:** `jwt.service.ts`, `auth.middleware.ts` y `admin-security.middleware.ts`.

**I1-C, solo tras autorización de refactor:** nuevos módulos de políticas puras y sus ramas probadas.

No integran el denominador I1 controllers, routers, servicios Prisma, cliente generado, `app.ts`, `server.ts`, mail, PayPal o realtime. La exclusión no los exime de cobertura futura.

El Plan establece cobertura global igual o superior al 80 % dentro del alcance medido, pero no define en el criterio citado si el gate debe aplicarse a lines, statements, functions, branches o una combinación. Por ello:

- se medirán y reportarán las cuatro métricas;
- no se atribuye al Plan un 80 % independiente para cada una;
- DEC-I1-04 aprobará la regla exacta antes del cierre;
- hasta ejecutar, CR-01 permanece no evaluable.

## 8. Comparación de Jest y transformación TypeScript

### 8.1 Línea base real

| Elemento | Estado observado |
|---|---|
| Node.js | 20, según `AGENTS.md` y ambiente del laboratorio |
| TypeScript declarado | `^6.0.3`; CommonJS; target ES2022 |
| Jest / transformador / JUnit | No declarados ni configurados |
| Script `test` backend | Ausente |

La versión exacta resuelta futura debe fijarse en `package-lock.json`. Este documento no valida instalación alguna.

### 8.2 Alternativas

| Alternativa | Compatibilidad propuesta | Ventajas | Riesgos | Recomendación |
|---|---|---|---|---|
| Jest 30.x + ts-jest 29.4.x | ts-jest 29.4.15 declara Jest 29/30, TS >=4.3 <7 y Node >=20 | Compilador TS, diagnostics y source maps | Debe validarse con lockfile real; más lento que SWC | **Principal** |
| Jest 30.x + @swc/jest | Integración oficial y CommonJS por defecto | Rápido | No reemplaza type-check; semántica distinta a `tsc` | Alternativa si lo justifican mediciones |
| Jest + babel-jest | Soportado oficialmente | Ecosistema conocido | Transpila tipos pero no type-check | No recomendado |
| Compilación previa `tsc` | Compatible | Fidelidad del compilador | Artefactos y flujo complejo | No recomendado inicialmente |

Referencias:

- <https://jestjs.io/docs/getting-started#using-typescript>
- <https://jestjs.io/docs/code-transformation>
- <https://kulshekhar.github.io/ts-jest/docs/getting-started/installation>
- <https://raw.githubusercontent.com/kulshekhar/ts-jest/main/package.json>
- <https://swc.rs/docs/usage/jest>

### 8.3 Propuesta y validación pendiente

- Jest 30.x;
- ts-jest 29.4.x;
- conservar TypeScript `^6.0.3`;
- `@jest/globals` de la misma familia Jest;
- `jest-junit` compatible con Node 20/Jest elegido.

No se consideran aprobadas operativamente hasta resolver peer dependencies, revisar lockfile, ejecutar smoke del transformador, type-check y confirmar source maps/cobertura.

## 9. Arquitectura propuesta

### 9.1 Estructura

```text
repos/randomfates-backend/
├── jest.unit.config.cjs
├── tsconfig.test.json
├── package.json
└── tests/
    ├── fixtures/
    │   ├── env.fixture.ts
    │   ├── random-engine.fixtures.ts
    │   └── validator.fixtures.ts
    ├── guards/forbid-external-io.ts
    ├── helpers/express-mocks.ts
    └── unit/
        ├── infrastructure/security/jwt.service.spec.ts
        ├── modules/
        │   ├── auth/auth.schemas.spec.ts
        │   ├── billing/billing.schemas.spec.ts
        │   ├── executions/execution.schemas.spec.ts
        │   ├── executions/random-engine.spec.ts
        │   ├── participants/participant.schemas.spec.ts
        │   ├── prizes/prize.schemas.spec.ts
        │   ├── raffles/raffle.schemas.spec.ts
        │   └── users/user.schemas.spec.ts
        └── shared/
            ├── admin-security.middleware.spec.ts
            ├── api-response.spec.ts
            ├── async-handler.spec.ts
            ├── auth.middleware.spec.ts
            ├── common.schemas.spec.ts
            ├── http.exception.spec.ts
            ├── otp.spec.ts
            └── tokens.spec.ts
```

### 9.2 Configuración

`jest.unit.config.cjs` deberá usar entorno Node, transformador aprobado, raíz `tests/unit`, patrón `*.spec.ts`, mocks restaurables, cobertura V8 si sourcemaps lo validan, `collectCoverageFrom` explícito, reporters default/JUnit, salida a `reports/backend/unit` y guards de imports externos. No se propone `forceExit`, retries ni `passWithNoTests`.

`tsconfig.test.json` extenderá al productivo con `noEmit: true`, `rootDir: "."`, inclusión de `src/**/*.ts` y `tests/**/*.ts`, strict/CommonJS/ES2022 e imports desde `@jest/globals`. No se modificará el `include` productivo ni se compilarán tests en `dist`.

### 9.3 Scripts previstos

```json
{
  "test": "npm run test:unit",
  "test:unit": "jest --config jest.unit.config.cjs",
  "test:unit:watch": "jest --config jest.unit.config.cjs --watch",
  "test:unit:coverage": "jest --config jest.unit.config.cjs --coverage",
  "test:unit:ci": "jest --config jest.unit.config.cjs --ci --coverage",
  "typecheck:test": "tsc -p tsconfig.test.json --noEmit",
  "qa:unit": "npm run typecheck:test && npm run test:unit:ci"
}
```

## 10. Aleatoriedad, invariantes y criptografía

1. `selectWinners` usará HMAC-SHA-256, rejection sampling y Fisher–Yates reales.
2. Se usarán semillas públicas fijas y reproducibles.
3. No se mockearán `createHmac`, `createHash`, `sha256` ni `winnerProof` en pruebas del algoritmo.
4. `randomBytes` solo se sustituirá en pruebas de generadores; otra prueba verificará forma/coherencia con crypto real.
5. Los expected no se autogenerarán llamando a la misma unidad.
6. Se verificarán determinismo, canonicalización, cardinalidad, pertenencia, unicidad con IDs únicos, slots, posición, sensibilidad y no mutación.
7. Una muestra corta o “ganadores diferentes” no demostrará seguridad estadística.
8. No se exportarán internos solo para cobertura; rejection sampling se trata mediante DEC-I1-12.
9. Las limitaciones de persistencia/verificación pública quedan para I4.

## 11. Fixtures, mocks y precauciones anti-I/O

### 11.1 Fixtures

- UUID, emails y datos personales completamente sintéticos.
- Semillas fijas marcadas como públicas de test.
- Participantes/premios congelados para detectar mutación.
- Factories pequeñas, con overrides visibles.
- Ningún dump, JWT, OTP, access/refresh token o dato real.

### 11.2 Mocks permitidos

- `crypto.randomBytes`/`randomInt` solo para generadores;
- `config/env` con valores ficticios antes de importar OTP/JWT;
- `Date.now` o fake timers;
- `jwtService.verifyAccessToken` al aislar la adaptación de `authenticate`;
- objetos Request/Response parciales y `next` falso.

No se mockearán Zod, SHA-256/HMAC en pruebas del motor, la propia unidad bajo prueba ni Prisma para presentar reglas persistentes como unitarias puras.

### 11.3 Precauciones obligatorias de I1-A

1. No importar `app.ts`, `server.ts`, routers, controllers ni servicios Prisma.
2. Un guard fallará ante imports cuyo path termine en `prisma.client`.
3. Guards equivalentes impedirán mail, PayPal y realtime.
4. `global.fetch` fallará ante cualquier intento de red.
5. `config/env` se mockeará antes de OTP/JWT para evitar `dotenv.config()` y lectura de `.env`.
6. No inspeccionar, copiar ni registrar variables reales.
7. No configurar ni usar `DATABASE_URL`.
8. Ejecutar en entorno Node, sin servidor ni puerto.
9. Revisar estáticamente que I1-A no importe adaptadores externos.
10. Fallar ante I/O prohibido en lugar de silenciarlo.
11. Sanitizar JUnit, stack traces y logs.
12. No usar `randomfates_dev`, `randomfates_test` ni `randomfates_e2e`.

## 12. Evidencias y criterios de aceptación

### 12.1 Artefactos previstos

```text
reports/backend/unit/
├── junit.xml
├── execution-summary.txt
└── coverage/
    ├── coverage-summary.json
    ├── coverage-final.json
    ├── lcov.info
    └── html/index.html
```

El resumen registrará commit/rama, fecha/zona, versiones, comando/exit code, IDs ejecutados y estados, duración, alcance/exclusiones, métricas sin redondeos engañosos, decisiones aplicables y hashes de artefactos.

### 12.2 Criterios generales de aceptación futura

- cero tests `.only`;
- cero P0/P1 omitidos sin decisión;
- type-check productivo y de tests exitoso;
- suite reproducible;
- JUnit parseable y cobertura del mismo commit;
- cero acceso a DB, `.env`, red o datos reales;
- mocks restaurados;
- PC/PD identificadas;
- ningún porcentaje declarado antes de medir;
- CR-05 descrito solo como contribución parcial de lógica.

## 13. Procedimiento de implementación y validación futura

1. Resolver DEC-I1-01 a DEC-I1-05.
2. Autorizar explícitamente cambios e instalación.
3. Coordinar y crear la rama QA por separado.
4. Confirmar baseline y estado limpio.
5. Fijar versiones y revisar peer dependencies.
6. Instalar solo devDependencies autorizadas.
7. Revisar `package.json`/`package-lock.json`.
8. Crear configuraciones y scripts.
9. Crear guards y comprobar que rechazan imports prohibidos.
10. Crear fixtures y helpers.
11. Implementar I1-CRY-001 y smoke TypeScript para transformador/source maps.
12. Implementar I1-RNG-001 a 018.
13. Mantener I1-RNG-019/020 condicionados.
14. Implementar utilidades, DTO, excepciones y async handler.
15. Implementar matrices de los 26 esquemas.
16. Revisar precondiciones/expected contra código.
17. Ejecutar type-check sin emisión.
18. Ejecutar I1-A sin cobertura para diagnóstico.
19. Ejecutar I1-A con cobertura y JUnit.
20. Analizar branches sin cubrir; agregar valor o justificar, sin cambiar producción solo por porcentaje.
21. Evaluar CR-01 con DEC-I1-04.
22. Iniciar I1-B solo con autorización y `env` falso.
23. Ejecutar JWT/MFA sin secretos reales.
24. Proponer I1-C por separado y caracterizar antes de refactorizar.
25. Validar producción con `tsc --noEmit`; no ejecutar automáticamente `npm run build`, pues llama `prisma generate`.
26. Revisar diff, lockfile, artefactos y secretos.
27. Realizar revisión por pares.
28. Consolidar evidencias solo tras ejecución formal.
29. Reservar TP-06/CI para incremento posterior.

## 14. Matriz de decisiones DEC-I1-01 a DEC-I1-12

| ID | Tema | Recomendación | Impacto | Carácter |
|---|---|---|---|---|
| DEC-I1-01 | Autorización | Autorizar después cambios limitados al manifiesto | Sin ella no hay implementación | **Bloqueante total** |
| DEC-I1-02 | Rama QA | Coordinar nombre, responsable y base antes de cambios | Trazabilidad/aislamiento | **Bloqueante operativo**, no documental |
| DEC-I1-03 | Transformador | Jest 30.x + ts-jest 29.4.x, sujeto a spike | Dependencias/config/diagnostics | **Bloqueante del harness** |
| DEC-I1-04 | CR-01 | Aprobar universo 7.1 y regla exacta con el 80 % del Plan, sin umbrales inventados | Aceptación cuantitativa | **Bloqueante del cierre**, no de primeros tests |
| DEC-I1-05 | Evidencias | `reports/backend/unit`, JUnit y cobertura del mismo commit | Reproducibilidad | **Bloqueante de ejecución formal** |
| DEC-I1-06 | I1-C | Mantener independiente; extraer solo tras I1-A | Evita acoplar unitarias al refactor | **No bloquea A/B; bloquea C** |
| DEC-I1-07 | Cantidades inválidas | Considerarlas precondición inválida y decidir validación en motor | Evita slice/slots inesperados | **No bloquea base; bloquea RNG-019** |
| DEC-I1-08 | Duplicados/exclusiones | Documentar IDs únicos y decidir fallback a pool total | Puede reintroducir excluidos/repetir identidad | **No bloquea base; bloquea aceptación RNG-010/020** |
| DEC-I1-09 | OTP | Considerar upper bound 1000000 si debe incluir 999999; caracterizar primero | Afecta un valor posible | **No bloqueante; cambio separado** |
| DEC-I1-10 | MFA futuro | Rechazar fechas futuras con tolerancia aprobada | Evita MFA “reciente” futura | **No bloquea caracterización; bloquea cambio** |
| DEC-I1-11 | Details falsy | Preferir `details !== undefined` si el contrato debe conservarlos | Contrato de errores/clientes | **No bloqueante; cambio separado** |
| DEC-I1-12 | Rejection sampling | No exportar privados; cobertura indirecta o costura mínima aprobada | Branch coverage/mantenibilidad | **No bloqueante inicial; puede afectar cierre** |

## 15. Manifiesto de cambios futuros previstos

Esta sección no autoriza cambios.

### 15.1 Archivos nuevos previstos para I1-A/I1-B

- `repos/randomfates-backend/jest.unit.config.cjs`
- `repos/randomfates-backend/tsconfig.test.json`
- `repos/randomfates-backend/tests/fixtures/env.fixture.ts`
- `repos/randomfates-backend/tests/fixtures/random-engine.fixtures.ts`
- `repos/randomfates-backend/tests/fixtures/validator.fixtures.ts`
- `repos/randomfates-backend/tests/guards/forbid-external-io.ts`
- `repos/randomfates-backend/tests/helpers/express-mocks.ts`
- los archivos `tests/unit/**/*.spec.ts` enumerados en 9.1.

### 15.2 Archivos existentes a modificar

| Archivo | Cambio previsto | Subfase |
|---|---|---|
| `repos/randomfates-backend/package.json` | Scripts y devDependencies | I1-A |
| `repos/randomfates-backend/package-lock.json` | Resolución exacta | I1-A |
| `repos/randomfates-backend/.gitignore` | Solo si quedan artefactos temporales dentro del repo; preferir `reports/` del workspace | Condicionado |

`tsconfig.json` productivo no debería cambiar.

### 15.3 Potenciales archivos productivos de I1-C

Nuevos módulos propuestos, sujetos a revisión:

- `src/modules/billing/domain/entitlement-policy.ts`;
- `src/modules/billing/domain/billing-policy.ts`;
- `src/modules/raffles/domain/ownership-policy.ts`.

Servicios que podrían delegar:

- `src/modules/billing/services/entitlements.service.ts`;
- `src/modules/billing/services/billing.service.ts`;
- `src/modules/raffles/services/raffle.service.ts`.

I1-C necesita manifiesto y autorización propios.

### 15.4 Dependencias propuestas

| Dependencia | Propósito | Estado |
|---|---|---|
| `jest` 30.x | Runner/mocks/cobertura | Propuesta, no instalada |
| `@jest/globals` 30.x | APIs tipadas explícitas | Propuesta, no instalada |
| `ts-jest` 29.4.x | Transformación/diagnostics TS | Propuesta, no instalada |
| `jest-junit` | XML JUnit | Propuesta; versión pendiente |

`@swc/core`/`@swc/jest` no se incluirán si se aprueba ts-jest. No se propone cambiar TypeScript 6, Prisma ni dependencias productivas.

## 16. Riesgos técnicos y no dependencias

| Riesgo | Tratamiento |
|---|---|
| Metadata compatible, proyecto real no | Spike mínimo y lockfile revisado. |
| Source maps/cobertura TS 6 incorrectos | Smoke con línea conocida y revisión de reporte. |
| Lectura transitiva de `.env` | Mock temprano de `config/env`. |
| Import accidental de Prisma | Guard que falla al resolver `prisma.client`. |
| Mocks debilitan criptografía | Limitarlos a generadores; hash/HMAC reales. |
| Vector dorado generado por SUT | Expected independiente/revisado. |
| PC convertida en requisito | Etiquetas PA/PC/PD/PM y decisiones. |
| Cobertura inflada por exclusiones | Universo explícito y revisión por pares. |
| Secretos en evidencias | Datos sintéticos y sanitización. |
| Bloqueo por componentes posteriores | WebSocket, PayPal, Mailpit, PostgreSQL, carga y ZAP no dependen de I1-A. |

## 17. Conclusión y frontera de autorización

I1-A es viable como primer incremento porque puede aislarse completamente de DB y externos. I1-B agrega seguridad/middleware con configuración y reloj falsos. I1-C es una refactorización opcional que no debe retrasar las dos primeras.

Este documento no representa resultados. No existe evidencia actual para afirmar cobertura >=80 %, aprobación P0/P1, cumplimiento CR-05, compatibilidad ejecutada Jest/ts-jest/TS ni ausencia dinámica de accesos externos.

La siguiente fase requiere autorización distinta para crear rama, instalar dependencias, modificar backend e implementar pruebas. Hasta recibirla no debe iniciarse programación.
