# RandomFates — Informe de implementación y ejecución I1-A

**Fecha de ejecución formal:** 2026-11-21 18:33 (America/Lima)  
**Backend:** `repos/randomfates-backend/`  
**Rama:** `qa/lab-server`  
**Baseline y HEAD:** `78cfbd19605493a4607baebc93fba96648ec8eeb`  
**Estado:** implementación I1-A terminada sin commit; I1-B, I1-C e integración no iniciados.

## 1. Resumen técnico

Se configuró Jest 30 con ts-jest para TypeScript 6/CommonJS y se implementó el universo puro aprobado de I1-A. No se modificó ningún archivo de `src/`: el comportamiento productivo, Prisma, reglas de negocio, endpoints y contratos permanecen intactos.

La ejecución formal produjo 15 suites y 57 pruebas concretas: **57 aprobadas, 0 fallidas y 0 omitidas**. Los type-checks de producción y de pruebas terminaron con código 0. La cobertura medida exclusivamente sobre el universo I1-A fue 99.61% statements, 96.61% branches, 100% functions y 99.61% lines.

## 2. Compatibilidad y dependencias

| Componente | Versión ejecutada | Validación |
|---|---:|---|
| Node.js | 20.20.2 | Compatible con Jest y jest-junit seleccionados. |
| npm | 10.8.2 | Generó el lockfile reproducible. |
| TypeScript | 6.0.3 | Dentro del peer range `>=4.3 <7` de ts-jest 29.4.15. |
| Jest | 30.5.2 | Dentro del peer range de ts-jest. |
| `@jest/globals` | 30.5.2 | Misma versión que Jest. |
| ts-jest | 29.4.15 | Declara Jest 29/30 y Node >=20. |
| jest-junit | 17.0.0 | Declara Node >=20. |

La instalación usó versiones exactas y `--ignore-scripts`. La comparación entre el lockfile baseline y el final encontró cero eliminaciones y cero cambios de versión en paquetes ya existentes; se agregaron únicamente las cuatro dependencias declaradas y sus transitivas.

Se observó un warning preexistente fuera del harness: `@prisma/streams-local@0.1.2`, transitivo de Prisma 7.8, declara Node >=22. I1-A no importó ni ejecutó Prisma. No se modificó esta dependencia.

## 3. Configuración e aislamiento

- `jest.unit.config.cjs`: entorno Node, ts-jest, cobertura V8, JUnit y universo explícito.
- `tsconfig.test.json`: extiende el productivo, incluye `src` y `tests`, usa `noEmit`.
- Resolver anti-imports: bloquea `app`, `server`, `prisma.client`, mail, PayPal gateway y realtime.
- Guard dinámico: `global.fetch` falla durante todas las suites.
- OTP carga un mock sintético de `config/env` antes de importar la unidad.
- No se usaron `.env`, bases PostgreSQL, Mailpit, PayPal, Resend, puertos ni servicios externos.
- Dos pruebas del harness comprobaron positivamente que los guards fallan ante los accesos prohibidos.

## 4. Casos implementados y ejecutados

| Grupo | Identificadores | Alcance | Resultado formal |
|---|---|---|---:|
| Random Engine | I1-RNG-001 a I1-RNG-020 | Seed, determinismo, canonicalización, cardinalidad, exclusiones, slots, proofs, hash, invariantes y caracterizaciones | PASS |
| Criptografía | I1-CRY-001 a I1-CRY-002 | Vector SHA-256 y tokens con bytes controlados | PASS |
| OTP | I1-OTP-001 a I1-OTP-004 | Rango actual, challenge, hash con pepper falso y máscara | PASS |
| DTO | I1-DTO-001 a I1-DTO-002 | Respuestas exactas y details falsy | PASS |
| Excepciones | I1-EXC-001 | Clase base y cinco subclases | PASS |
| Async handler | I1-ASY-001 | Resolución y rechazo delegado una vez | PASS |
| Validadores | I1-VAL-COM/AUT/BIL/EXE/PAR/PRI/RAF/USR-001 | Los 26 esquemas Zod aprobados | PASS |
| Harness | Controles adicionales | Resolver anti-imports, fetch guard y consistencia SHA integrada | PASS |

Los identificadores de catálogo se expanden en varias pruebas parametrizadas o de límites; por eso 38 identificadores trazables corresponden a 57 casos concretos de Jest.

No existen `.only`, `.skip` ni `.todo`. RNG-019 y RNG-020 no se omitieron: se ejecutaron como PC/PD y documentan el comportamiento actual sin aprobarlo como requisito.

## 5. Ejecuciones y resultados

### 5.1 Diagnóstico inicial

La primera corrida obtuvo 55 PASS y 2 FAIL dentro de I1-VAL-RAF-001. Los fallos se debieron a oráculos incorrectos del test frente al comportamiento real de Zod 4:

1. `configuration.default({})` entrega `{}` cuando se omite el objeto y no ejecuta el default interno de `allowDuplicates`.
2. `createRaffleSchema.partial()` conserva defaults, por lo que un PATCH vacío produce `type`, `configuration` e `isPublic`.

Se corrigió únicamente el oráculo, se etiquetó como caracterización PC y se mantuvo producción intacta. Estos comportamientos quedan como riesgos contractuales pendientes de decisión.

### 5.2 Ejecución formal

| Comando | Exit code | Resultado |
|---|---:|---|
| `npm run typecheck:test` | 0 | Type-check conjunto de `src` y `tests`. |
| `npm exec -- tsc -p tsconfig.json --noEmit` | 0 | Type-check productivo sin `prisma generate`. |
| `npm run test:unit:ci -- --runInBand` | 0 | 15/15 suites; 57/57 pruebas; cobertura y JUnit. |

La ejecución formal duró 19.167 s según Jest. JUnit declara `tests=57`, `failures=0`, `errors=0`; todas las suites declaran `skipped=0`.

## 6. Cobertura real

| Métrica | Cubierto / total | Porcentaje |
|---|---:|---:|
| Statements | 519 / 521 | 99.61% |
| Branches | 57 / 59 | 96.61% |
| Functions | 26 / 26 | 100% |
| Lines | 519 / 521 | 99.61% |

El único archivo bajo 100% es `random-engine.ts`: 98.81% statements/lines y 93.33% branches. Quedan sin ejecutar:

- líneas 44–46: guarda privada ante `exclusiveMax` no entero o no positivo;
- línea 52: repetición de rejection sampling cuando el valor HMAC cae fuera del límite uniforme.

Ambas rutas son privadas e impracticables de forzar responsablemente desde la API pública. No se exportaron internos, no se mockeó HMAC y no se cambió producción por porcentaje, conforme a DEC-I1-12.

El denominador incluye únicamente Random Engine; tokens, OTP y async handler; DTO; excepciones; validador común; y ocho archivos con 26 esquemas Zod. Excluye controllers, routers, servicios Prisma, app/server, mail, PayPal, realtime, I1-B, I1-C, integración, frontend y E2E.

## 7. Caracterizaciones, riesgos y decisiones pendientes

| Hallazgo | Evidencia de caso | Estado/decisión |
|---|---|---|
| Si las exclusiones dejan pocos elegibles, el motor recupera el pool completo y puede seleccionar excluidos. | I1-RNG-010 | PC; DEC-I1-08 pendiente. |
| Cantidades cero, negativas o fraccionarias no se rechazan en el motor y producen cardinalidades sorprendentes. | I1-RNG-019 | PC/PD; DEC-I1-07 pendiente. |
| IDs de participante duplicados pueden aparecer repetidos en ganadores. | I1-RNG-020 | PC/PD; DEC-I1-08 pendiente. |
| OTP usa `randomInt(100000, 999999)`; 999999 queda excluido. | I1-OTP-001 | PM; DEC-I1-09 pendiente. |
| Emails locales de dos caracteres conservan solo el primero en la máscara. | I1-OTP-004 | PC; decidir contrato si importa a UX. |
| `details` falsy (`0`, `false`, `""`, `null`) se omite. | I1-DTO-002 | PC; DEC-I1-11 pendiente. |
| Defaults de configuración y PATCH de Raffles dependen de composición Zod y pueden introducir valores omitidos. | I1-VAL-RAF-001 | PC; revisar contrato antes de corregir. |
| Dos branches privados del RNG no están cubiertos sin una costura productiva. | Cobertura V8 | DEC-I1-12; no bloquea por porcentaje actual. |
| Prisma 7.8 incorpora una transitive con engine Node >=22. | Instalación npm | Riesgo ambiental fuera de I1-A; revisar antes de fases Prisma. |

No se detectó un fallo formal de aceptación en la corrida final. Los hallazgos anteriores no autorizan cambios de producción.

## 8. Trazabilidad con criterios y tarea

- **CR-01:** se obtuvo una medición real, reproducible y superior al 80% en las cuatro métricas del universo explícito I1-A. Esto no es cobertura global de todo el backend. La regla exacta de cierre y aprobación formal del denominador siguen asociadas a DEC-I1-04.
- **CR-05:** RNG, cardinalidad, determinismo, proofs y hashes aportan evidencia parcial. Las unitarias no prueban persistencia, transacciones, timestamps, correlación DB ni ausencia de huérfanos; no debe declararse cumplimiento integral de CR-05.
- **TP-05:** se implementaron y ejecutaron RNG, validadores y componentes puros previstos para I1-A. Estados/middleware, reglas ligadas a servicios, I1-B, I1-C e integración permanecen fuera de este incremento.

## 9. Artefactos

| Artefacto | Ubicación | SHA-256 |
|---|---|---|
| JUnit | `reports/backend/unit/junit.xml` | `19f8bfa2cb268b903f9f870aa82ad4fe4d117a8430518564a8cfe5ba1baa752b` |
| Coverage summary | `reports/backend/unit/coverage/coverage-summary.json` | `7c5f41058e41bece965c08dcb311b8db99f9c62d5a088fdceca907d0c6abdaf4` |
| Coverage final | `reports/backend/unit/coverage/coverage-final.json` | `7ea50b8d3b686319defd595496cb617cbecc661b2580c1e023aced1bd893bb32` |
| LCOV | `reports/backend/unit/coverage/lcov.info` | `f855596275b2ed97e26519f68266bbed8abb3a48a9f9832aa67f2866d0045015` |
| HTML index | `reports/backend/unit/coverage/html/index.html` | `f0072686c4e660077bc3451a9ba7f8e3ddea46c7a393667899e37510df95f162` |
| Resumen | `reports/backend/unit/execution-summary.txt` | `e64b3c34289495f8cd2d091096590d90b0f10b8577434135926149e4d9172b39` |

`reports/backend/unit/artifact-sha256.txt` contiene el manifiesto consolidado. La salida HTML completa está en `reports/backend/unit/coverage/html/`.

## 10. Archivos modificados o creados

Backend:

- modificados: `package.json`, `package-lock.json`;
- configuración: `jest.unit.config.cjs`, `tsconfig.test.json`;
- fixtures: `tests/fixtures/env.fixture.ts`, `random-engine.fixtures.ts`, `validator.fixtures.ts`;
- guards/helpers: `tests/guards/forbid-external-imports.cjs`, `forbid-external-io.ts`, `tests/helpers/express-mocks.ts`;
- 15 specs bajo `tests/unit/` para Random Engine, 26 validadores, utilidades, DTO, excepciones y guards.

Workspace de evidencia:

- `docs/work/QA_I1A_EXECUTION_REPORT.md`;
- `reports/backend/unit/execution-summary.txt`;
- `reports/backend/unit/artifact-sha256.txt`;
- `reports/backend/unit/junit.xml` y `reports/backend/unit/coverage/`.

No se modificó frontend, `docs/baseline`, Docker, Prisma, infraestructura ni código productivo.

## 11. Recomendación

La implementación técnica de I1-A está lista para revisión y cierre controlado: suite reproducible, P0/P1 ejecutados, cero omitidos, type-check correcto, cobertura alta y evidencia generada. El cierre documental debe aceptar explícitamente las PC/PD registradas y el universo CR-01 de I1-A. Las correcciones funcionales de RNG, OTP, DTO o Raffles requieren una autorización separada; no bloquean la entrega de caracterización actual.

No avanzar a I1-B, I1-C, integración ni cambios productivos sin una nueva autorización.
