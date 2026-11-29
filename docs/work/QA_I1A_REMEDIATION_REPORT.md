# RandomFates — I1-A Remediation & Evidence Closure

**Fecha:** 2026-11-21  
**Rama backend:** `qa/lab-server`  
**HEAD:** `78cfbd19605493a4607baebc93fba96648ec8eeb`  
**Estado:** remediación ejecutada; preparada para una nueva revisión independiente; cierre formal no declarado.

## 1. Bloqueos originales y resolución

| Bloqueo de revisión | Resolución aplicada | Producción |
|---|---|---|
| I1-RNG-017 no variaba individualmente `participantId`, `prizeId` y `position` del ganador. | Se añadieron tres variantes independientes sobre un fixture original congelado; cada hash se compara contra el baseline y se verifica que el fixture no cambió. | Sin cambios. |
| I1-OTP-003 no demostraba sensibilidad al pepper. | Se reinicia el registro de módulos, se vuelve a mockear `config/env` con un segundo pepper sintético y se comprueba el vector independiente y la diferencia respecto del hash original. | Sin cambios. |
| Matrices Zod incompletas. | Se añadieron password vacío de registro, límites válidos de Prize, tipos JavaScript erróneos y límites/defaults no redundantes detectados al revisar los 26 schemas. | Sin cambios. |
| Evidencia no ligada a la identidad completa del árbol ejecutado. | Se creó un manifiesto SHA-256 de 40 archivos y se comprobó el mismo digest antes y después de Jest. | Sin cambios. |
| DEC-I1-04 no tenía gate operativo exacto. | Para I1-A se aplicó >=80% por separado a statements, branches, functions y lines sobre los 14 archivos aprobados. | Sin cambios. |

## 2. Variantes añadidas

No se incrementó artificialmente el contador de tests: las variantes se incorporaron a sus casos trazables existentes.

- `I1-RNG-017`: sensibilidad individual a `winner.participantId`, `winner.prizeId` y `winner.position`, conservando seed hash, raffle, execution, participant IDs y los demás winners.
- `I1-OTP-003`: sensibilidad a un segundo pepper ficticio manteniendo OTP y challenge constantes; conserva sensibilidad a OTP y challenge.
- `I1-VAL-COM-001`: UUID con tipo numérico.
- `I1-VAL-AUT-001`: password de registro vacío y password numérico.
- `I1-VAL-BIL-001`: precio string y límites válidos de nombre 2/100.
- `I1-VAL-EXE-001`: límite mínimo válido `limit=1`.
- `I1-VAL-PAR-001`: full name 2/150, identifier 255 y full name numérico.
- `I1-VAL-PRI-001`: name 2/150, description 1000 y quantity string.
- `I1-VAL-RAF-001`: title 3/150.
- `I1-VAL-USR-001`: objeto vacío válido para update opcional.

Los restantes defaults, límites, transformaciones y tipos ya estaban cubiertos; no se duplicaron solo para aumentar el conteo.

## 3. Ejecución formal corregida

| Verificación | Resultado |
|---|---|
| `git diff --check` | PASS, exit 0 |
| Type-check productivo sin emisión | PASS, exit 0 |
| Type-check de pruebas sin emisión | PASS, exit 0 |
| Suites Jest | 15 PASS / 0 FAIL |
| Casos concretos | 57 PASS / 0 FAIL / 0 SKIP |
| Identificadores | 38 presentes / 0 faltantes / 0 extra |
| JUnit | 57 tests, 0 failures, 0 errors, 0 skipped |

Comando formal:

```text
./node_modules/.bin/jest --config jest.unit.remediation.config.cjs --ci --coverage --runInBand
```

La evidencia nueva se generó en `reports/backend/unit/runs/2026-11-21-remediation-01/`. La evidencia histórica en `reports/backend/unit/` no fue sobrescrita y sus seis hashes originales continuaron válidos.

## 4. DEC-I1-04 y cobertura nueva

Política aplicada para I1-A: **gate mínimo de 80% en cada una de las cuatro métricas** sobre el universo explícito aprobado. Es una decisión operativa conservadora para este incremento y queda pendiente de ratificación en la revisión independiente; no representa cobertura global del backend.

| Métrica | Cubierto / total | Resultado | Gate |
|---|---:|---:|---:|
| Statements | 519 / 521 | 99.61% | PASS |
| Branches | 57 / 59 | 96.61% | PASS |
| Functions | 26 / 26 | 100% | PASS |
| Lines | 519 / 521 | 99.61% | PASS |

El universo conserva exactamente 14 archivos: Random Engine; tokens, OTP y async handler; DTO; excepciones; common schema; y los siete archivos modulares que, junto al común, contienen los 26 schemas Zod. Controllers, routers, servicios Prisma, app/server, JWT/middleware, mail, PayPal, realtime, frontend e integración continúan excluidos por alcance, no para mejorar el porcentaje.

Las dos ramas privadas no cubiertas permanecen iguales: guarda imposible de `exclusiveMax` desde Fisher–Yates y reintento probabilístico del rejection sampling. No se exportaron privados ni se mockeó HMAC/SHA-256.

## 5. Identidad e integridad

- Archivos sellados: 40.
- Digest canónico del manifiesto del árbol: `f4ae4e7a69e81940d79f337b37195cfd1bfe02a3674358f71a7dde05f8ce3f88`.
- Digest antes de Jest: idéntico.
- Digest después de Jest: idéntico.
- Incluye specs, fixtures, guards/helpers, ambas configuraciones Jest, TypeScript de pruebas, package/lock y los 14 archivos productivos medidos.
- Excluye `.env`, `node_modules`, secretos y datos personales.

El manifiesto se verifica desde el backend con:

```text
sha256sum -c ../../reports/backend/unit/runs/2026-11-21-remediation-01/tree-sha256.txt
```

## 6. Alcance y riesgos restantes

- No se modificó `src/`, frontend, Docker, PostgreSQL ni documentación baseline.
- No se instalaron ni actualizaron dependencias.
- La incompatibilidad preexistente `@prisma/streams-local`/Node 20 permanece fuera de I1-A y debe revisarse antes de integración Prisma.
- CR-01 solo queda medido para I1-A; no se declara cobertura global del backend.
- CR-05 sigue parcial: persistencia, atomicidad, concurrencia, timestamps y consistencia transaccional requieren integración.
- I1-B, I1-C e I2 no fueron iniciados.

## 7. Recomendación

Solicitar una nueva revisión independiente de esta corrida y sus manifiestos. No declarar todavía el cierre formal, no crear commit y no avanzar a I1-B hasta recibir autorización.
