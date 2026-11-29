# RandomFates — I2: hallazgos y decisiones

Un PASS de caracterización significa que la conducta actual fue reproducida; no significa aceptación funcional.

| ID | Pri. | Clasificación | Hallazgo observado | Evidencia | Estado/decisión |
|---|---:|---|---|---|---|
| I2-F-001 | P1 | Posible defecto | `GET /raffles/not-a-uuid` devuelve 500 en vez de error cliente 400 | I2-PC-API-002; `error.middleware.ts`; JUnit | Reproducido; corrección requiere autorización `src/` |
| I2-F-002 | P1 | Conducta por caracterizar | Un sorteo DRAFT con participante/premio se ejecuta y termina FINISHED sin publicar | I2-PC-RAF-005; `execution.service.ts` | Reproducido; decidir si ACTIVE es precondición |
| I2-F-003 | P1 | Posible privacidad/decisión | `/public/results/:hash/verify` responde 200 para un sorteo privado | I2-PC-RAF-005; `result.service.ts:verify` | Reproducido; definir contrato público |
| I2-F-004 | P1 | Riesgo de sesión | Token emitido antes de desactivar cuenta sigue accediendo a `/auth/me` y devuelve usuario inactivo | I2-PC-SEC-005; `auth.middleware.ts` | Reproducido; política de revocación pendiente |
| I2-F-005 | P1 | Regla parcial | Rol PREMIUM con estado EXPIRED y sin suscripción recibe entitlements PREMIUM | I2-PC-BILL-005; `entitlements.service.ts` | Reproducido; fuente de verdad pendiente |
| I2-F-006 | P0 decisión | Brecha de verificabilidad | `/verify` devuelve `valid: true` por existencia y no recompone el hash | `result.service.ts`; I2-EXE-001 | Confirmado estáticamente/por respuesta; CR-05 fuerte pendiente |
| I2-F-007 | P1 QA | Cobertura | Universo I2 quedó bajo 80% en las cuatro métricas | coverage-summary formal | Abierto; no se oculta ni combina con I1 |
| I2-F-008 | P1 entorno | Compatibilidad | dependencia transitiva Prisma declara Node >=22; ejecución Node20 fue exitosa | warning npm; logs Prisma/type-check/formal | Riesgo conocido; no actualizar unilateralmente |
| I2-F-009 | P1 docs | Obsolescencia documental | OpenAPI tenía 35 operaciones y `/admin` | diff documental + checker | Corregido documentalmente en I2 |

## Estado tras I2-R1

- F-001…F-006 se preservan; no hubo corrección productiva.
- F-007 sigue abierto: universo R1 59 archivos; 90.90% statements, 63.61% branches, 96.29% functions y 93.64% lines. El gate falla por branches.
- F-009 se endureció: 46 operaciones con semántica y seis pruebas negativas; quedan revisiones manuales de excepciones internas.
- F-004 y F-006 siguen siendo bloqueos funcionales pendientes de decisión explícita.

## Pendientes no ejecutados

- EXE-03A/B, DATA-01/02: concurrencia compleja, reservada para I3.
- EXE-04C: fallo postransacción requiere costura/fault injection no autorizada en `src/`.
- RNG-02B: verificación independiente requiere persistencia/diseño adicional.
- Recuperación de contraseña y WebSocket: no implementados.
- Seguridad ofensiva, rendimiento, E2E y servicios externos: fuera de I2.

No se modificó `src/` para corregir ninguno de estos hallazgos.

## Estado tras I2-R2

No se cerró ningún hallazgo mediante cambio productivo. Permanecen abiertos F-001, F-002, F-003, F-004, F-005, F-006, validación runtime de claims JWT y timestamp MFA futuro. R2 añadió cobertura de caracterización y documentó el comportamiento observado; eso no equivale a aceptación.

F-004 y F-006 siguen bloqueando el cierre funcional por requerir una decisión de seguridad/integridad. También requieren decisión formal F-002, F-003, F-005, claims obligatorios y tolerancia/rechazo de MFA futuro. F-001 conserva prioridad técnica por convertir UUID inválido en 500, pero R2 no tenía permiso para modificar producción.

F-007 queda técnicamente resuelto para el universo aprobado: branches 399/492 (81.09%) y las otras tres métricas también superan 80%. Este cambio de estado no cierra I2 ni afecta los hallazgos funcionales.

## Síntesis posterior a la corrida I2-R3 — cierre documental

Este apartado fue agregado después de la corrida canónica
`2026-11-28-i2-remediation-r3-01`. No forma parte de sus inputs ni modifica o
vuelve a sellar sus evidencias.

| ID | Pri. preliminar | Clasificación | Hallazgo observado | Evidencia estática | Estado/decisión |
|---|---:|---|---|---|---|
| I2-F-010 | P1 | Seguridad — exposición de dato sensible | La rama idempotente de `POST /billing/paypal/capture-order`, cuando el pago ya tiene estado `SUCCESS`, puede incluir `passwordHash` dentro de `data.subscription.user` y `data.payment.subscription.user`. | `billing.service.ts:capturePaypalOrder` consulta `payment` con `include: { subscription: { include: { plan: true, user: true } } }` y retorna ese objeto sin proyección en la rama idempotente; `billing.controller.ts` lo entrega con `res.json(successResponse(...))`; `successResponse` conserva `data`; no existe `select`, `omit`, extensión Prisma ni serializador global que redacte el campo. No se registraron valores reales. | **Exposición HTTP confirmada estáticamente; validación dinámica y remediación pendientes.** Severidad P1 preliminar. Riesgo no aceptado. No se modificó producción. |

I2-F-010 no invalida la fidelidad del contrato OpenAPI R3: el esquema
`PersistenceUser` documenta el campo observado como sensible. Sí impide tratar
esa proyección como segura o aceptada y debe permanecer abierto hasta que exista
una corrección productiva autorizada y su retest.
