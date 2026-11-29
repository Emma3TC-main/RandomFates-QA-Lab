# RandomFates — Informe de implementación y ejecución I1-B

**Fecha:** 2026-11-26  
**Rama:** `qa/lab-server`  
**HEAD ejecutado:** `063a3ca8f58e3fac4fd2fb0e0b5b7203961c38af`  
**Punto de referencia I1-A:** `063a3ca8f58e3fac4fd2fb0e0b5b7203961c38af`  
**Estado:** preparado para revisión independiente; no se declara cierre formal.

## 1. Recuperación tras la interrupción

La recuperación inicial confirmó un árbol backend limpio en el commit cerrado de I1-A.
No existían archivos, configuraciones, fixtures, reportes ni artefactos parciales de I1-B,
por lo que no hubo trabajo incompleto que sobrescribir o reutilizar.

Se detectó un proceso preexistente `npm run dev` del backend. No se detuvo ni utilizó.
I1-B se ejecutó en un proceso Jest aislado, sin servidor, puerto, base de datos o servicio
externo.

No se encontraron commits inesperados, procesos Jest/tsc activos ni cambios productivos.

## 2. Decisiones aplicadas

- **DEC-I1B-01:** se incorporó `I1-MID-003` para `authenticate()`.
- **DEC-I1B-02:** specs bajo `tests/i1b/` y configuración independiente
  `jest.unit.i1b.config.cjs`.
- **DEC-I1B-03:** gate mínimo de 80% individual para statements, branches, functions
  y lines.
- El universo medido contiene exclusivamente los tres archivos productivos aprobados.
- DEC-I1-10 continúa pendiente; no se modificó MFA productivo.

## 3. Implementación

Archivos nuevos del harness y suite:

- `repos/randomfates-backend/jest.unit.i1b.config.cjs`.
- `repos/randomfates-backend/tests/i1b/fixtures/security.fixture.ts`.
- `repos/randomfates-backend/tests/i1b/unit/infrastructure/security/jwt.service.spec.ts`.
- `repos/randomfates-backend/tests/i1b/unit/shared/auth.middleware.spec.ts`.
- `repos/randomfates-backend/tests/i1b/unit/shared/admin-security.middleware.spec.ts`.

No se modificaron `package.json`, `package-lock.json`, configuraciones I1-A, tests I1-A,
fixtures/guards/helpers históricos ni archivos bajo `src/`.

La configuración I1-B:

- descubre únicamente `tests/i1b/unit/**/*.spec.ts`;
- hereda ts-jest, resolver anti-imports y guard de red de I1-A;
- sustituye `config/env` por una fixture determinista mediante `moduleNameMapper`;
- usa secretos públicos sintéticos y `jsonwebtoken` real;
- no carga `dotenv` ni archivos `.env`;
- mide exclusivamente los tres archivos aprobados;
- genera artefactos en una carpeta de corrida nueva.

## 4. Catálogo ejecutado

Se ejecutaron **24 variantes obligatorias**:

| Grupo | IDs/variantes | Casos | Estado |
|---|---|---:|---|
| JWT válido/rechazos | I1-JWT-001.a-b, I1-JWT-002.a-d | 6 | PASS |
| Authenticate | I1-MID-003.a-e | 5 | PASS |
| Authorize | I1-MID-001.a-f | 6 | PASS |
| MFA reciente | I1-MID-002.a-c, d.1-d.2, e-f | 7 | PASS |
| **Obligatorios** |  | **24** | **24 PASS** |

Se añadió separadamente:

- `I1-JWT-003 [PC/PD/P1]`: un JWT criptográficamente válido sin claims obligatorios
  es aceptado actualmente por `verifyAccessToken()` en runtime. **PASS de
  caracterización**, no aceptación del comportamiento deseado.

JUnit contiene 25 casos concretos: 24 obligatorios y una caracterización adicional.
El catálogo completo ID → spec → JUnit está en `traceability-catalog.md`.

## 5. Resultados de ejecución

Versiones registradas:

| Componente | Versión |
|---|---:|
| Node.js | 20.20.2 |
| npm | 10.8.2 |
| Jest | 30.5.2 |
| ts-jest | 29.4.15 |
| TypeScript | 6.0.3 |
| jest-junit | 17.0.0 |

| Ejecución | Resultado |
|---|---|
| `tsc -p tsconfig.json --noEmit` | PASS, exit 0 |
| `tsc -p tsconfig.test.json --noEmit` | PASS, exit 0 |
| Jest diagnóstico sin cobertura/JUnit | 3 suites PASS; 25 tests PASS |
| Descubrimiento Jest | Exactamente 3 specs I1-B |
| Jest formal con cobertura/JUnit | 3 suites PASS; 25 PASS; 0 FAIL; 0 SKIP; exit 0 |

La corrida formal reportó 7.578 segundos en Jest. No se usaron snapshots, retries,
`.only`, `.skip`, `forceExit` o `passWithNoTests`.

## 6. Cobertura y gate

Universo exacto:

1. `src/infrastructure/security/jwt.service.ts`.
2. `src/shared/middlewares/auth.middleware.ts`.
3. `src/shared/middlewares/admin-security.middleware.ts`.

| Métrica | Cubierto / total | Resultado | Gate 80% |
|---|---:|---:|---:|
| Statements | 115 / 115 | 100% | PASS |
| Branches | 25 / 25 | 100% | PASS |
| Functions | 5 / 5 | 100% | PASS |
| Lines | 115 / 115 | 100% | PASS |

DEC-I1B-03 queda técnicamente aplicado y aprobado para esta ejecución. Los porcentajes
no representan el backend completo y no se mezclan con I1-A.

## 7. Caracterizaciones y riesgos

### I1-MID-002.d.2 — Límite MFA

El límite exacto de 15 minutos es inclusivo actualmente porque el middleware rechaza
solo cuando la edad es mayor al máximo. Se conserva como PA/PC.

### I1-MID-002.f — Timestamp futuro

Un timestamp futuro genera edad negativa y actualmente permite `next()`. Se registra
como PC/PD. DEC-I1-10 debe definir tolerancia y comportamiento esperado antes de una
eventual corrección productiva.

### I1-JWT-003 — Claims runtime

`verifyAccessToken()` realiza una aserción TypeScript después de verificar la firma,
pero no valida la forma del payload en runtime. Un token firmado con el secreto correcto
puede omitir `sub`, `email`, `role` y `subscriptionStatus`. Se registra como PC/PD para
hardening posterior; no se modificó producción.

### Riesgos fuera del incremento

- DIS-011 permanece: `authenticate()` confía en claims y no consulta el estado vigente
  de la cuenta.
- Revocación de sesiones, estado del usuario, persistencia y refresh requieren
  integración o una decisión de política posterior.

## 8. Aislamiento confirmado

La revisión estática de la suite no encontró imports o uso de Prisma, PostgreSQL,
Mailpit, Resend, PayPal, realtime, `fetch`, `dotenv`, `.env`, routers, controllers,
servicios, `app.ts` o `server.ts`.

Las pruebas no iniciaron Express, no utilizaron el proceso backend preexistente y no
configuraron `DATABASE_URL`. El acceso criptográfico corresponde únicamente a
`jsonwebtoken` local con secretos sintéticos.

## 9. Integridad y evidencias

Carpeta de ejecución:

`reports/backend/unit/runs/2026-11-26-i1b-01/`

- Archivos de entrada sellados: 20.
- Digest canónico antes de Jest:
  `ac0cce43e9232a7246001439dc6d51ed3da8586dbde5aeeb94fb5ee6c4cf16ef`.
- Digest canónico después de Jest: idéntico.
- Manifiestos antes/después: byte a byte idénticos.
- Artefactos incluidos en el manifiesto: 42.
- SHA-256 de `artifact-manifest.sha256`:
  `b97d03246276529fe84439c7cd905c98e57c3e6c620ccb775eb3bafaddd75032`.

Hashes principales:

| Artefacto | SHA-256 |
|---|---|
| `junit.xml` | `bbe8e8365ed2fa5906edb21ef733afc051705524f3287668eacbc39d1c6798d1` |
| `coverage/coverage-final.json` | `53cc4a80e03923617db9a4f17936c5543cdccfb91a495fc3bec8e0766bd80997` |
| `coverage/coverage-summary.json` | `1144d1d288746371251018ef17630ee8a5e95669762303ea7fc46b0a64d8f503` |
| `coverage/lcov.info` | `10f0e2fb9d0fd177cb3225d8b4997cd70d58b521987d63517a9572fa8d73d47d` |
| `coverage/html/index.html` | `b0739ae861081f42324f3e70f4e61f609d893acb4498918b5549167484929a44` |
| `formal-run.log` | `b77b3917494a6ac006925e5079f584ade637062da9283609dc39fbb950b9eee9` |
| `traceability-catalog.md` | `9faa7da46cbeafbc3d834144206dcdf8cea7c4094f0e658c6ee1aef6c1f33796` |

## 10. Trazabilidad de criterios

- **CR-01:** gate satisfecho exclusivamente para el universo medido I1-B.
- **CR-06:** contribución unitaria parcial para JWT/RBAC/MFA; no constituye
  cumplimiento global de seguridad.
- **CR-05:** no se aporta evidencia de persistencia, transacciones o integridad del
  resultado.
- **TP-05:** completada la porción JWT y middleware aislado prevista para I1-B.
- **CR-09:** identidad, comandos, casos, resultados, cobertura y hashes registrados.

## 11. Estado para revisión

I1-B queda técnicamente ejecutado y preparado para revisión independiente. No se
declara formalmente cerrado, no se creó commit y no se inició I1-C ni integración.

Pendientes de decisión:

1. DEC-I1-10 para timestamps MFA futuros.
2. Tratamiento de claims JWT obligatorios en runtime.
3. Política de revocación/revalidación de cuentas y sesiones de DIS-011.
