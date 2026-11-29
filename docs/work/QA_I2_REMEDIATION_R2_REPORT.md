# RandomFates — informe de remediación I2-R2

Fecha: 2026-11-27. Rama: `qa/lab-server`. HEAD inicial y final: `e020cd6082a4bcf7d8f57766e15e7b324c860394`. Corrida canónica: `reports/backend/integration/runs/2026-11-27-i2-remediation-r2-03/`.

## Objetivo y alcance

R2 corrigió el contrato OpenAPI y su verificador, endureció el runner/guardas I2, añadió casos funcionales y unitarios legítimos, y ejecutó una medición consolidada única. No se modificaron `src/`, `prisma/schema.prisma`, frontend, suites/configuraciones selladas I1-A/I1-B, `docs/baseline` ni evidencias previas. No se crearon commits, tags, ramas ni pushes.

## Preparación y herramientas

Se utilizaron las herramientas ya instaladas: Node 20, TypeScript, Jest/ts-jest, Supertest, Prisma, PostgreSQL 16, Docker Compose, Zod 4 y utilidades POSIX (`flock`, `sha256sum`). No se añadieron dependencias ni llamadas externas. PayPal y Resend se probaron con dobles locales; la guarda de E/S continuó bloqueando tráfico no autorizado.

El runner verificó propiedad del contenedor, volumen y red I2 antes y después de Compose, imagen `postgres:16-alpine`, proyecto/servicio, etiquetas, mount, puerto `127.0.0.1:55432`, estado running/healthy y conflictos de puerto. Jest destructivo exige ahora evidencia del runner dueño del lock. SIGKILL sigue siendo una limitación inevitable: el proceso no puede ejecutar traps después de una terminación forzada; una ejecución posterior realiza limpieza de recuperación antes de probar.

## Remediación contractual B02/B03

El contrato se reconstruyó sobre 46 operaciones y 49 schemas. Se corrigieron `UpdateRaffleRequest` (acepta `{}`), semántica Zod de claves desconocidas (`strip` frente a `passthrough`), DTOs `PublicRaffle`/`PublicResult`, códigos de error, query/path parameters, filtros, paginación, seguridad, MFA, cuotas/ventanas/alcance de rate limit y respuestas tipadas de cuenta, importación, auditoría, KPIs y PayPal.

El checker deriva rutas, controllers, status, middleware, nombres de validadores y JSON Schema de Zod mediante `z.toJSONSchema`; compara propiedades, requeridos, tipos/restricciones, queries, seguridad, RBAC, MFA y las políticas derivadas de `rate-limit-middleware.ts`. La consulta local de auditoría queda marcada como revisión manual exacta. Las 13 mutaciones negativas exigen exit distinto de cero y su diagnóstico concreto; no aceptan cualquier error del proceso.

La matriz completa operación → router → controller → Zod → DTO → respuestas → seguridad → evidencia está en `docs/work/QA_I2_OPENAPI_CONTRACT_MATRIX_R2.md`. Resultado formal: checker positivo PASS, checker negativo 13/13 PASS.

## Robustez B04–B07

| Bloqueo | Resultado R2 | Evidencia / limitación |
|---|---|---|
| B04 manifiesto | RESUELTO | 120 entradas; listas antes/después regeneradas; conjuntos y hashes comparados; diff vacío. |
| B05 reproducibilidad | RESUELTO | `preparation`, `integration`, `functional`, `coverage_gate`, `cleanup`, `input_integrity` y `pipeline` registrados por separado. |
| B06 guardas Jest | RESUELTO CON OBSERVACIONES | runner propietario + `flock` + setup/teardown con fail-closed; SIGKILL no puede garantizar trap inmediato. |
| B07 Docker | RESUELTO CON OBSERVACIONES | doble preflight, revalidación posterior, red/health/puerto incluidos; Docker no ofrece una transacción atómica entre inspección y Compose. |

La corrida diagnóstica `diagnostic-01` preserva un fallo seguro de preparación por una ruta de config incorrecta. `diagnostic-02` demostró que el gate de cobertura podía PASS mientras el resultado funcional FAIL por una incompatibilidad de fixture I1-B. La suite sellada no se alteró: se excluyó solo de la medición R2 que usa otro secreto, y su caracterización de JWT sin claims se replicó con el entorno sintético del runner. `r2-01`/`r2-02` se preservaron; `r2-03` añade al sellado la trazabilidad CR/TP y el informe automáticos.

## Casos nuevos

Se añadieron 8 casos de integración: prerrequisitos/estado terminal de sorteos; ejecuciones inexistentes/ajenas/activas; resultados inexistentes; recursos ausentes/cancelados; límites Free; billing inexistente/duplicado/idempotente; ciclos inválidos de cuenta/OTP/refresh; y búsquedas/usuarios ausentes/no-op/deleted. Comprueban HTTP, cuerpos o persistencia/invariantes según corresponda.

Se añadieron 9 casos unitarios: normalización y rechazo de env inseguro, rutas PayPal mock/configuración/OAuth/error/éxito live con fetch local, sink/éxito/error de Resend local y caracterización runtime de JWT sin claims. No hubo llamadas Live ni fault injection transaccional.

## Ejecución canónica

| Dimensión | Resultado |
|---|---|
| Integración I2 separada | 7 suites, 38/38 PASS, 0 fail/error/skip |
| Consolidado único | 25 suites, 122/122 PASS, 0 fail/error/skip |
| Resultado funcional | PASS |
| Gate CR-01 | PASS |
| Preparación / limpieza / integridad | PASS / PASS / PASS |
| Pipeline | PASS |

El consolidado instrumentó los mismos 59 de 61 fuentes TypeScript no generadas que R1; excluye únicamente `src/server.ts` (bootstrap de proceso) y declaraciones `src/types/**/*.d.ts`. No se alteraron denominadores ni se fusionaron coberturas manualmente.

| Métrica | Cubierto / total | Porcentaje | Gate |
|---|---:|---:|---|
| Statements | 1169 / 1210 | 96.61% | PASS |
| Branches | 399 / 492 | 81.09% | PASS |
| Functions | 185 / 189 | 97.88% | PASS |
| Lines | 1129 / 1149 | 98.25% | PASS |

La cobertura exacta de cada uno de los 59 archivos está en `coverage/coverage-summary.json`, `coverage/lcov.info` y `coverage/lcov-report/index.html` de la corrida canónica. Los focos que quedan bajo 80% de branches incluyen `env.ts` 32/48, `paypal.gateway.ts` 18/23, `billing.service.ts` 30/39, `raffle.service.ts` 36/48 y ramas de controllers/infraestructura. Ya no bloquean CR-01 global; no se justifican pruebas artificiales solo para elevarlos.

## PostgreSQL e integridad

La base efectiva fue `randomfates_i2_test`, usuario `randomfates_i2`, PostgreSQL 16.15. Se verificó la migración `20261126_i2_initial`, 16/16 tablas de dominio y `_prisma_migrations`. La limpieza final registró cero filas en las 16 tablas, no solo `users`.

El manifiesto de inputs antes/después tiene el mismo digest SHA-256 `8c299d856452a51ad6b8952b30820bda9a47b873af34929df2f1c579a9389707`; la comparación de conjuntos quedó vacía. El manifiesto de 295 artefactos tiene digest `6c421cc63e44ec80ac9830a7c26a30b613317d142f1128d358c83d190b4a49f6`. Ambos fueron recalculados con exit 0.

## Hallazgos y decisiones

Continúan abiertos, sin cambio productivo: F-001 UUID inválido/500; F-002 ejecución desde DRAFT; F-003 privacidad; F-004 revocación de access tokens; F-005 Premium expirado; F-006 verificación criptográfica incompleta; validación runtime de claims JWT; y timestamp MFA futuro. Un test de caracterización exitoso describe conducta, no la aprueba.

F-004 y F-006 siguen siendo bloqueos funcionales independientes y requieren decisión formal de seguridad/integridad antes de modificar producción. También requieren decisión del autor/equipo F-002 (máquina de estados), F-003 (política de privacidad), F-005 (fuente de verdad de entitlements), claims JWT obligatorios y tolerancia de reloj MFA. F-001 es corrección técnica de manejo/validación, pero permanece fuera del permiso de R2.

## Trazabilidad académica

CR-01 queda satisfecho por medición real ≥80% en las cuatro métricas; CR-02/03/04/05/06/07/08/09 conservan la evidencia de integración, seguridad, ausencia de secretos, JUnit, trazabilidad y documentación. TP-04/05/06/07/08/09/11/12/14/15 reciben evidencia adicional. El gate no cierra por sí solo los hallazgos funcionales ni sustituye auditoría independiente.

## Conclusión y pendientes

R2 alcanza pipeline PASS, resuelve técnicamente B02/B03 y las observaciones reproducibles de B04/B05; B06/B07 quedan resueltos con limitaciones operativas explícitas. B08/B10 continúan resueltos. No se declara cierre técnico de I2. Se recomienda auditoría independiente de `r2-03`, recalcular ambos manifiestos, revisar manualmente los grafos Prisma y confirmar que F-004/F-006 permanecen bloqueantes.

Tras esa auditoría se justifica preparar commits parciales por tema (contrato/checker, runner/guardas, tests y documentación), pero no crearlos todavía y nunca mezclar decisiones productivas no aprobadas.
