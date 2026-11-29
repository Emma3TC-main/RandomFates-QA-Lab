# I1-B — Catálogo de trazabilidad de la ejecución formal

Todos los casos de esta tabla aparecen con el mismo identificador en `junit.xml`.

| ID concreto | Tipo | Spec | Resultado JUnit |
|---|---|---|---|
| I1-JWT-001.a | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — claims completos y TTL |
| I1-JWT-001.b | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — MFA opcional ausente |
| I1-JWT-002.a | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — firma manipulada |
| I1-JWT-002.b | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — secreto diferente |
| I1-JWT-002.c | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — token expirado |
| I1-JWT-002.d | PA/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS — token malformado |
| I1-JWT-003 | PC/PD/P1 | `tests/i1b/unit/infrastructure/security/jwt.service.spec.ts` | PASS de caracterización — claims obligatorios ausentes aceptados en runtime |
| I1-MID-003.a | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — Authorization ausente |
| I1-MID-003.b | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — esquema no Bearer |
| I1-MID-003.c | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — Bearer vacío |
| I1-MID-003.d | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — adaptación exacta de claims |
| I1-MID-003.e | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — error del verificador normalizado a 401 |
| I1-MID-001.a | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — usuario ausente |
| I1-MID-001.b | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — USER rechazado para ADMIN |
| I1-MID-001.c | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — PREMIUM rechazado para ADMIN |
| I1-MID-001.d | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — USER autorizado |
| I1-MID-001.e | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — PREMIUM autorizado |
| I1-MID-001.f | PA/P1 | `tests/i1b/unit/shared/auth.middleware.spec.ts` | PASS — ADMIN autorizado |
| I1-MID-002.a | PA/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — usuario ausente |
| I1-MID-002.b | PA/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — MFA ausente |
| I1-MID-002.c | PA/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — timestamp inválido |
| I1-MID-002.d.1 | PA/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — MFA vigente |
| I1-MID-002.d.2 | PA/PC/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — límite exacto inclusivo |
| I1-MID-002.e | PA/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS — vencido por 1 ms |
| I1-MID-002.f | PC/PD/P1 | `tests/i1b/unit/shared/admin-security.middleware.spec.ts` | PASS de caracterización — timestamp futuro aceptado actualmente |

Totales: 24 casos obligatorios PASS y 1 caracterización adicional PASS; 0 FAIL; 0 SKIP.
