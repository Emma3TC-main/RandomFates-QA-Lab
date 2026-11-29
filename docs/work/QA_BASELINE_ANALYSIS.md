# RandomFates — QA Baseline Analysis

**Tipo de revisión:** auditoría estática y documental  
**Fecha de corte:** 2026-11-21  
**Workspace:** `/home/emma3tc/lab/randomfates`  
**Estado de ejecución:** no se ejecutaron pruebas, compilaciones, servicios, migraciones, consultas de base de datos, solicitudes HTTP ni análisis dinámicos.

## 1. Resumen ejecutivo técnico

La línea base auditada corresponde a los commits definidos en `AGENTS.md` y verificados estáticamente en los repositorios:

- Backend: `repos/randomfates-backend/`, commit `78cfbd19605493a4607baebc93fba96648ec8eeb`, rama `main`.
- Frontend: `repos/random-fates-frontend/`, commit `bd6e7931b03004384ae14fd6116dabe46f766d80`, rama `main`.
- El hash SHA-256 del Plan de Pruebas original coincide entre `incoming/` y `docs/baseline/`: `0bbee1f7e952fba4ee705f9331d055d3ef759d036f5c592400196a456bc841e2`.
- El hash del ZIP preliminar coincide con `docs/evidence/baseline-sha256.txt`: `a7ed7f82d7b5567ca064760a2f580c0b7e60d9cb4c35ab9bdb7c79c4ffe05b05`.

RandomFates es una aplicación web con backend Express/TypeScript organizado como monolito modular, persistencia Prisma/PostgreSQL y frontend React 19 basado en Create React App. El código implementa autenticación con OTP, JWT y refresh tokens, gestión de sorteos, participantes y premios, ejecución aleatoria, resultados, planes, pagos, restricciones por plan y administración.

La inspección identificó riesgos de alta prioridad en integridad de la ejecución, concurrencia, alcance real de la verificación pública, configuración de secretos, ciclo de vida de suscripciones y sesiones. Estos elementos se registran como **observaciones estáticas o posibles defectos sujetos a reproducción**, no como defectos confirmados.

La línea base no contiene suite backend, script de pruebas backend, medición de cobertura ni workflow backend. El frontend contiene un único smoke test y un workflow de lint, test y build. Esto constituye una **brecha de automatización observable estáticamente**. No demuestra por sí solo que CR-01 haya fallado: CR-01 permanece **no evaluable y pendiente de medición** hasta implementar y ejecutar la instrumentación necesaria.

No existe evidencia generada en esta auditoría que permita declarar:

- cobertura igual o superior al 80 %;
- aprobación de casos P0/P1;
- tasa global de aprobación;
- cumplimiento de regresión;
- aceptación funcional, de rendimiento, seguridad, usabilidad o accesibilidad.

## 2. Alcance y metodología de auditoría

La auditoría comprendió:

- código fuente backend y frontend;
- rutas, controladores, servicios, validadores y middlewares;
- autenticación, autorización, OTP, sesiones y propiedad de recursos;
- Random Engine, persistencia de ejecuciones, resultados y evidencia;
- esquema Prisma y restricciones declaradas;
- planes, PayPal, entitlements, auditoría y mecanismos mock;
- navegación, servicios, hooks, formularios y guardas frontend;
- documentación y diagramas internos de ambos repositorios;
- las once secciones del Plan de Pruebas;
- los 25 documentos del ZIP preliminar, incluidos siete grupos de escenarios y su matriz;
- `infra/docker-compose.qa.yml`, `qa/`, `docs/evidence/`, `evidence/` y `reports/`.

No se ejecutaron:

- pruebas unitarias, de integración, API, funcionales o E2E;
- compilaciones, linters ni workflows;
- aplicaciones o solicitudes HTTP;
- consultas, seeds, limpieza o cambios en PostgreSQL;
- migraciones o sincronización Prisma;
- pruebas de carga o seguridad;
- instalaciones, actualizaciones o correcciones de dependencias.

Clasificación utilizada:

| Clasificación | Interpretación |
|---|---|
| Implementado y verificable estáticamente | Existe código conectado que representa el comportamiento. No implica que funcione en ejecución. |
| Implementación parcial | Existe una parte, pero faltan capas, garantías o alcance documentado. |
| Documentado no verificado | Figura en documentación interna, pero no fue confirmado en código. |
| No implementado | No se encontró ruta o flujo correspondiente. |
| Observación estática | Hecho directamente demostrable por inspección de código/documentos. |
| Posible defecto | Riesgo derivado del código que requiere reproducción controlada antes de registrarse como defecto. |
| Discrepancia documental | Diferencia entre fuentes; no equivale automáticamente a defecto de software. |
| Decisión de alcance | Comportamiento que el equipo debe aceptar, excluir o cambiar. |
| Pendiente de ejecución | Caso diseñado, pero no ejecutado. |
| Bloqueado | Falta capacidad, ambiente o decisión indispensable para el caso concreto. |
| Condicionado | Solo aplica si la capacidad o fase es incluida y autorizada. |

## 3. Jerarquía y función de las fuentes

La reconciliación conserva la jerarquía acordada:

1. **Fuente A — solución implementada:** los repositorios y su documentación interna representan la solución final disponible. El código determina el comportamiento efectivamente implementado; README, documentos y diagramas internos explican la intención. Si código y documentación interna se contradicen, se registra la diferencia y no se atribuye al código una capacidad sin evidencia.
2. **Fuente B — Plan de Pruebas:** `docs/baseline/Plan_de_Pruebas_RandomFates_Completo_v0.2.docx` y su conversión `docs/work/referencias/PLAN_RF_001_v0.2.md` son la autoridad sobre obligaciones académicas, entregables, CR-01 a CR-09 y TP-01 a TP-15.
3. **Fuente C — ZIP preliminar:** `docs/baseline/RandomFates_Documentacion_MVP/docs/` es una propuesta inicial de diseño y trazabilidad. Sus escenarios se conservan cuando siguen siendo útiles, pero sus afirmaciones se verifican contra la Fuente A.
4. **Fuente D — laboratorio y evidencias:** infraestructura, directorios QA y evidencias permiten evaluar preparación y procedencia. Una evidencia histórica no se convierte en PASS actual sin una ejecución formal identificada.

El Plan exige conservar cobertura, ejecución crítica, integridad, seguridad, rendimiento, regresión y evidencia mediante CR-01 a CR-09 (`docs/work/referencias/PLAN_RF_001_v0.2.md`, sección 5, líneas 298-314). Que una obligación aún no sea medible constituye una brecha de preparación, no un resultado de fallo inventado.

## 4. Inventario de la solución implementada

### 4.1 Arquitectura backend

Cadena efectiva:

```text
Router → Controller → Service → Prisma → PostgreSQL
```

`repos/randomfates-backend/src/app.ts:38-47` monta diez routers. No existe una capa Repository separada, aunque `repos/randomfates-backend/README.md:18-22` la representa.

| Módulo | Responsabilidad confirmada | Referencias principales |
|---|---|---|
| Health | Salud del proceso y conectividad Prisma | `repos/randomfates-backend/src/modules/health/` |
| Auth | Registro, login, OTP, refresh, logout y usuario actual | `repos/randomfates-backend/src/modules/auth/services/auth.service.ts` |
| Users | Perfil propio y administración | `repos/randomfates-backend/src/modules/users/services/user.service.ts` |
| Raffles | Ciclo de vida, propiedad, publicación y soft delete | `repos/randomfates-backend/src/modules/raffles/services/raffle.service.ts` |
| Participants | Alta, listado, bulk JSON y soft delete | `repos/randomfates-backend/src/modules/participants/services/participant.service.ts` |
| Prizes | Alta, listado y eliminación física | `repos/randomfates-backend/src/modules/prizes/services/prize.service.ts` |
| Executions | Validación, RNG, resultado, estados y consumo del plan | `repos/randomfates-backend/src/modules/executions/services/execution.service.ts` |
| Results | Consulta privada, pública y metadatos de verificación | `repos/randomfates-backend/src/modules/results/services/result.service.ts` |
| Billing | Planes, PayPal, suscripciones y entitlements | `repos/randomfates-backend/src/modules/billing/` |
| Audit | Logs administrativos y KPIs | `repos/randomfates-backend/src/modules/audit/` |

### 4.2 Inventario de endpoints

Se identificaron **46 operaciones HTTP** reales. El conteo considera cada combinación método-ruta, no solo paths únicos. Todas se montan bajo `API_PREFIX`, cuyo valor predeterminado es `/v1` (`repos/randomfates-backend/src/config/env.ts:24-30`).

| Grupo | Cantidad | Operaciones |
|---|---:|---|
| Health | 2 | `GET /health`; `GET /health/db`. |
| Auth | 7 | `POST /auth/register`; `POST /auth/login`; `POST /auth/otp/verify`; `POST /auth/otp/resend`; `POST /auth/refresh`; `POST /auth/logout`; `GET /auth/me`. |
| Users | 4 | `PATCH /users/me`; `GET /users`; `GET /users/:id`; `PATCH /users/:id/status`. |
| Raffles | 8 | `GET /public/raffles/:publicToken`; `POST /raffles`; `GET /raffles`; `GET /raffles/:id`; `PATCH /raffles/:id`; `POST /raffles/:id/publish`; `POST /raffles/:id/cancel`; `DELETE /raffles/:id`. |
| Participants | 4 | `POST/GET /raffles/:raffleId/participants`; `POST /raffles/:raffleId/participants/bulk`; `DELETE /raffles/:raffleId/participants/:participantId`. |
| Prizes | 3 | `POST/GET /raffles/:raffleId/prizes`; `DELETE /raffles/:raffleId/prizes/:prizeId`. |
| Executions | 3 | `POST/GET /raffles/:raffleId/executions`; `GET /executions/:id`. |
| Results | 3 | `GET /results/:id`; `GET /public/results/:verificationHash`; `GET /public/results/:verificationHash/verify`. |
| Billing | 10 | `GET/POST /billing/plans`; `POST /billing/subscribe`; `GET /billing/subscription`; `GET /billing/account`; `GET /billing/payments`; creación/captura PayPal; cancelación; aprobación mock administrativa. |
| Audit | 2 | `GET {ADMIN_API_SEGMENT}/audit-logs`; `GET {ADMIN_API_SEGMENT}/kpis`. |
| **Total** | **46** | Inventario derivado de `src/modules/*/routes/*.ts`. |

Controles de acceso:

- rutas normales protegidas por `authenticate` y comprobaciones de propiedad;
- rutas administrativas protegidas por `ADMIN`, rate limit y MFA reciente de 15 minutos (`repos/randomfates-backend/src/modules/users/routes/user.routes.ts:20-45` y `src/shared/middlewares/admin-security.middleware.ts:7-36`);
- segmento administrativo predeterminado `/ops`, no `/admin` (`repos/randomfates-backend/src/config/env.ts:28`).

### 4.3 Modelo de datos

El esquema contiene 16 modelos: `User`, `Session`, `Plan`, `Subscription`, `Payment`, `UsageMetric`, `Raffle`, `Prize`, `Participant`, `ImportJob`, `Execution`, `Result`, `ResultWinner`, `AuditLog`, `RealtimeEvent` y `AuthOtpChallenge` (`repos/randomfates-backend/prisma/schema.prisma:70-338`).

Restricciones confirmadas:

- email de usuario único;
- referencia de pago única;
- identificador de participante único por sorteo;
- un resultado por ejecución;
- posición y participante únicos dentro de un resultado;
- token público de sorteo único.

Restricciones no declaradas:

- una sola ejecución activa por sorteo;
- unicidad de `UsageMetric` por usuario/tipo/periodo;
- unicidad de nombre de plan;
- unicidad de `Result.verificationHash`, que solo tiene índice (`repos/randomfates-backend/prisma/schema.prisma:259-269`).

No existe `repos/randomfates-backend/prisma/migrations/` en la línea base.

### 4.4 Reglas funcionales principales

- Free: 3 sorteos, 25 participantes por sorteo, 5 ejecuciones mensuales y sin importación CSV/API (`repos/randomfates-backend/src/modules/billing/services/entitlements.service.ts:26-38`).
- Premium: límites derivados de `plan.features` y fallbacks internos (`entitlements.service.ts:108-151`).
- Publicar exige al menos un participante y un premio (`repos/randomfates-backend/src/modules/raffles/services/raffle.service.ts:156-192`).
- La ejecución rechaza `FINISHED` y `CANCELLED`, pero no `DRAFT` (`repos/randomfates-backend/src/modules/executions/services/execution.service.ts:40-54`).
- La cantidad real de ganadores se obtiene de la suma de `Prize.quantity` (`repos/randomfates-backend/src/modules/executions/engine/random-engine.ts:102-105`).
- `configuration.winnersCount` y `allowDuplicates` se aceptan en `raffleConfigurationSchema`, pero no gobiernan la ejecución (`repos/randomfates-backend/src/modules/raffles/validators/raffle.schemas.ts:4-11`).
- `executeRaffleSchema` acepta `force`, pero el controlador descarta el valor parseado (`repos/randomfates-backend/src/modules/executions/controllers/execution.controller.ts:15-26`).
- `ROULETTE`, `SLOT` y `RANDOM_PICKER` comparten el mismo motor backend; sus diferencias se concentran en la presentación frontend.

### 4.5 Aleatoriedad y evidencia

`randomEngine` implementa:

- semilla con `crypto.randomBytes`;
- Fisher-Yates determinista;
- HMAC-SHA-256 y rejection sampling;
- orden canónico inicial por ID;
- `seedHash`, prueba interna por ganador y hash global.

Referencias: `repos/randomfates-backend/src/modules/executions/engine/random-engine.ts`, funciones `createDeterministicRandomInt` (líneas 30-55), `fisherYates` (57-69), `selectWinners` (94-138) y `buildVerificationHash` (140-168).

Limitaciones observables:

- la semilla original no se persiste;
- `selectionProof` participa en el hash, pero no se almacena en `ResultWinner` (`repos/randomfates-backend/prisma/schema.prisma:272-287`);
- no existe una entidad snapshot inmutable de participantes;
- `resultService.verify()` no reconstruye el hash: devuelve `valid: true` al encontrar el registro (`repos/randomfates-backend/src/modules/results/services/result.service.ts:59-97`).

Estas limitaciones generan una decisión de alcance sobre el significado de “verificable”; no se califican automáticamente como defecto sin una expectativa aprobada y reproducción.

### 4.6 Frontend

El frontend usa React 19, `react-scripts` 5 y React Router; no usa Vite (`repos/random-fates-frontend/package.json:5-24`).

Rutas:

- públicas: home, login, OTP, registro, about y contact;
- protegidas: dashboard, account, raffles y juegos;
- administración configurable bajo `/ops-console`;
- ruta temporal no protegida `/dev/backend-flow` (`repos/random-fates-frontend/src/router/AppRouter.jsx:24-25,134`).

El cliente común:

- usa `fetch`;
- almacena access token, refresh token y usuario en `localStorage`;
- intenta una rotación ante HTTP 401;
- reintenta una sola vez;
- limpia sesión si falla el refresh.

Referencias: `repos/random-fates-frontend/src/api/client.js`, `tokenStore` (líneas 7-32), `refreshAccessToken` (98-114) y `apiFetch` (116-150).

Los hooks de juegos consumen el ganador retornado por el backend. Los valores aleatorios locales se usan en la animación o como fallback cuando no se proporciona `executeBackend`; no son evidencia de que el frontend decida el ganador en el flujo integrado.

### 4.7 Integraciones y ambiente

| Integración | Estado estático |
|---|---|
| PostgreSQL | Implementada con Prisma y `@prisma/adapter-pg`. |
| Resend | Implementado; en desarrollo puede sustituirse por logging del OTP. |
| PayPal | Orders API v2 con sandbox/live y rama mock configurable. |
| Mailpit | Presente en Compose, pero el backend no contiene cliente SMTP ni configuración Mailpit. |
| WebSocket | No implementado como transporte; existe persistencia de eventos. |
| Adminer | Disponible en infraestructura, sin integración de aplicación. |

`infra/docker-compose.qa.yml` define PostgreSQL 16, Mailpit y Adminer. No define contenedores del backend o frontend. La existencia y estado de `randomfates_test` y `randomfates_e2e` no se verificaron mediante conexión a PostgreSQL en esta auditoría.

## 5. Inventario de documentación interna y diagramas

Backend:

- 2 documentos API;
- 1 documento de arquitectura;
- 2 changelogs;
- 15 JSON Schema;
- 1 ejemplo HTTP;
- 1 guía de setup;
- 19 archivos PlantUML;
- README, MANIFEST y README breves por módulo/infraestructura.

Frontend:

- README genérico de Create React App;
- `repos/random-fates-frontend/Docs/INTEGRATION_FRONTEND_BACKEND.md`;
- `repos/random-fates-frontend/Docs/CHANGELOG_INTEGRACION.md`;
- `repos/random-fates-frontend/Docs/FIX_VALIDACION_FRONTEND.md`;
- README breves en carpetas internas.

Observaciones documentales:

- `repos/randomfates-backend/docs/plantuml/3.3 Modelado de dominio.puml` está vacío.
- Los diagramas representan un servidor WebSocket independiente, sin correspondencia ejecutable (`repos/randomfates-backend/docs/plantuml/4.3 Diagrama de componentes.puml:16-27`).
- Los diagramas de estado emplean más estados que los enums reales.
- `MANIFEST.md` documenta `src/index.ts` y `dist/index.js`, mientras `package.json` utiliza `src/server.ts` y `dist/server.js` (`repos/randomfates-backend/MANIFEST.md:9-13`; `repos/randomfates-backend/package.json:6-10`).
- `docs/api/endpoints.md` documenta `/admin`, mientras el código usa `/ops` por defecto (`repos/randomfates-backend/docs/api/endpoints.md:107-115`).
- `docs/api/openapi.json` conserva paths `/admin/*` y omite endpoints posteriores como OTP, account, PayPal y `/users/me` (`repos/randomfates-backend/docs/api/openapi.json:1486-1558`).

## 6. Contraste entre código y documentación final

| Tema | Documentación interna | Implementación | Clasificación |
|---|---|---|---|
| Arquitectura | Controller-Service-Repository-Prisma | No existe Repository | Discrepancia documental. |
| WebSocket | Socket.IO/WebSocket y entrega al cliente | Inserción en `realtime_events` y log | Implementación parcial. |
| Estados de sorteo | Creado/configurado/listo/en ejecución/finalizado | DRAFT/ACTIVE/FINISHED/CANCELLED | Cambio arquitectónico/documental. |
| Estado tras error | Diagramas cancelan o permiten reintento | Ejecución pasa a FAILED; el sorteo depende del punto de fallo | Posible defecto sujeto a reproducción. |
| API administrativa | `/admin` | `/ops` configurable | Documentación desactualizada. |
| Evidencia | Snapshot y verificación | IDs dentro del hash; sin snapshot ni recomputación | Implementación parcial/decisión. |
| Frontend | Algunas fuentes indican Vite | CRA/react-scripts | Cambio técnico. |
| Scripts backend | `src/index.ts` | `src/server.ts` | MANIFEST desactualizado. |
| Auditoría | Logs amplios | Cobertura parcial; ejecución usa tabla separada | Implementación parcial. |
| Configuración | `winnersCount` y duplicados | Premios determinan cantidad; motor evita repetidos | Diferencia funcional. |

Las diferencias de esta tabla no constituyen por sí solas defectos. Los casos de prueba deben aplicar la expectativa aprobada por el equipo o registrar el caso como condicionado.

## 7. Evaluación del Plan de Pruebas

El Plan conserva sus once secciones y continúa siendo la autoridad académica. La implementación no elimina obligaciones: cuando no existe capacidad para medirlas, deben registrarse como brechas o bloqueos de preparación.

| Elemento | Naturaleza reconciliada | Estado actual |
|---|---|---|
| CR-01 | Obligación formal de cobertura ≥80 % dentro del alcance medido y aprobado | No evaluable: faltan suite e instrumentación; no se ha demostrado cumplimiento ni fallo. |
| CR-02 | Obligación de ejecutar y aprobar 100 % de casos críticos P0/P1 planificados | Pendiente: catálogo inicial disponible, ninguna ejecución formal. |
| CR-03 | Meta propuesta de ≥95 % aprobados y 100 % de fallos evidenciados | Pendiente de ejecución. |
| CR-04 | Cero defectos críticos/altos bloqueantes abiertos | No evaluable sin ejecución y registro formal de defectos. |
| CR-05 | Integridad del resultado y evidencia consistente | Casos propuestos; riesgos estáticos identificados. |
| CR-06 | Seguridad en alcance autorizado | Condicionado a fase y autorización de seguridad. |
| CR-07 | Rendimiento en carga controlada; referencia de tiempo real solo si se habilita | Condicionado a umbrales, entorno y autorización; WebSocket no implementado. |
| CR-08 | 100 % de regresión crítica aprobada | Pendiente de construir y ejecutar suite estable. |
| CR-09 | Trazabilidad y evidencia por caso | Diseño propuesto; pendiente de ejecución. |
| Playwright/Cypress | Herramientas alternativas | Decisión pendiente; se recomienda Playwright. |
| k6/JMeter | Herramientas alternativas | Condicionadas a TP-10 y autorización. |
| OWASP ZAP | Herramienta propuesta | Condicionada a TP-11, entorno y autorización. |
| WebSocket | Capacidad condicional en el Plan | Transporte no implementado; RT-02 bloqueado hasta decisión/implementación. |
| PayPal | Solo Sandbox o mock claramente identificado | Casos condicionados a configuración autorizada. |
| Usabilidad | Obligación académica con muestra/fechas pendientes | Condicionada a planificación de TP-12. |

Ajustes propuestos para un addendum posterior, sin modificar v0.2:

- sustituir React/Vite por React/Create React App;
- describir PostgreSQL local QA como ambiente disponible y Supabase como alternativa documentada;
- aclarar que Mailpit no está conectado a `mailService`;
- separar eventos persistidos de transporte WebSocket;
- definir la expectativa de “hash verificable”;
- tratar CI-02 como brecha que impide medir CR-01, no como N/A académico;
- definir el alcance medido por CR-01;
- aprobar umbrales antes de TP-10.

## 8. Reconciliación de la propuesta preliminar del ZIP

| Grupo del ZIP | Tratamiento reconciliado |
|---|---|
| Autenticación | Conservar AUTH-01 a AUTH-07. Dividir AUTH-04 en código inválido, bloqueo, expiración, consumo y reenvío. AUTH-08 condicionado a decisión de alcance. |
| Sorteos/participantes/premios | Conservar y ampliar límites, propiedad y estados. PRI-02 permanece como brecha de alcance, no defecto automático. |
| Ejecución/resultados | Dividir EXE-04 según fallo antes, dentro y después de la transacción. Reforzar EXE-03 por concurrencia. |
| RNG | Mantener RNG-01. Separar RNG-02A, que valida el lookup actual, de RNG-02B, que exige recomputación y depende de decisión/diseño. |
| Realtime | Mantener RT-01 para persistencia. RT-02 queda bloqueado; no simular recepción WebSocket. |
| Planes/pagos/admin | Conservar; agregar expiración, consistencia rol/status/plan y residuos tras fallo externo. |
| API/frontend/E2E | Conservar; FE-05 se prioriza como hardening de la ruta temporal. |
| No funcionales | Conservar como diseño condicionado; no fijar carga ni umbrales sin aprobación. |
| Modos de juego | Conservar GAME-01 a GAME-05. GAME-06 requiere decisión UX sobre botones sin handler. |
| CI-02 | Cambiar tratamiento previsto de N/A a brecha de preparación/automatización pendiente. |

Corrección adicional: `docs/baseline/RandomFates_Documentacion_MVP/docs/tecnico/datos.md:17` afirma que `verificationHash` es único, pero el esquema solo declara `@@index([verificationHash])`. La discrepancia pertenece al ZIP preliminar y no es evidencia de defecto por sí misma.

## 9. Inventario de pruebas y automatizaciones existentes

| Área | Evidencia estática | Interpretación |
|---|---|---|
| Backend unitarias | No se encontraron `*.test.*` o `*.spec.*` | Brecha de automatización; no resultado de ejecución. |
| Backend integración/Supertest | No existe suite ni dependencia | Brecha de automatización. |
| Backend script `test` | Ausente en `package.json` | No es posible medir CR-01 con la línea base. |
| Backend CI | No existe workflow | TP-06 pendiente. |
| Frontend | Un `src/App.test.js` que verifica navegación | Smoke test de alcance mínimo. |
| Frontend CI | Lint, test y build; usa `npm install` | Automatización parcial; sin cobertura publicada. |
| E2E | No existe framework/suite | TP-09 pendiente. |
| API/Postman | `qa/api/` vacío | Propuesta pendiente. |
| Rendimiento | `qa/performance/` vacío | TP-10 condicionado. |
| Seguridad | `qa/security/` vacío | TP-11 condicionado. |
| Reportes | `reports/` vacío | Sin resultados consolidados. |
| Cobertura | Sin artefactos ni medición | CR-01 no evaluable. |

Las evidencias históricas de `evidence/2026-10-18/baseline/` registran salud, tablas, versiones y un audit de dependencias de una fecha anterior. No se regeneraron y no se consideran resultados PASS/FAIL actuales.

## 10. Matriz de discrepancias y decisiones pendientes

La columna “naturaleza” separa hechos documentales, observaciones, posibles defectos y decisiones.

| ID | Prioridad | Naturaleza | Descripción y evidencia verificable | Impacto QA | Acción recomendada | ¿Decisión del equipo? |
|---|---:|---|---|---|---|---|
| DIS-001 | P2 si se excluye; P1 si sigue en alcance | Funcionalidad parcial + decisión | `realtimeService.emit()` solo ejecuta `prisma.realtimeEvent.create` y `console.info`: `repos/randomfates-backend/src/infrastructure/websocket/realtime.service.ts`, función `emit`, líneas 3-15. No existe servidor/cliente socket. | RT-02 no es ejecutable; parte del Plan es condicional. | Mantener RT-01; bloquear RT-02 hasta decisión. | Sí: excluir o implementar CAR-12. |
| DIS-002 | P0 | Posible defecto, requiere reproducción | `executionService.execute()` confirma resultado y sorteo dentro de la transacción en líneas 98-192, pero marca `SUCCESS`, emite fin e incrementa uso en líneas 194-209. El `catch` marca `FAILED` en 226-238. | Puede existir `FINISHED` + resultado + ejecución `FAILED` ante fallo postransaccional, afectando CR-05. | EXE-04C con fallo controlado en DB aislada; no registrar defecto hasta reproducir. | Sí para expectativa de recuperación/atomicidad. |
| DIS-003 | P0 | Decisión funcional + brecha de verificabilidad | `resultService.verify()`, `repos/randomfates-backend/src/modules/results/services/result.service.ts:59-97`, devuelve `valid: true` por existencia y no recalcula. La semilla y `selectionProof` no se persisten. | La evidencia actual no prueba por sí sola inmutabilidad según una interpretación fuerte de CR-05. | Separar lookup actual de verificación recomputable. | Sí: definir significado de “verificable”. |
| DIS-004 | P1 | Posible defecto de autorización/privacidad | `resultService.getPublicByHash()` comprueba `raffle.isPublic` en líneas 30-56; `verify()` no lo hace en líneas 59-97. | Metadatos de resultado privado podrían consultarse si se conoce el hash. | SEC-06 y revisión de contrato público. | Sí: definir visibilidad esperada. |
| DIS-005 | P0 | Posible defecto de concurrencia | `executionService.execute()` busca ejecución activa y luego crea otra en operaciones separadas: `repos/randomfates-backend/src/modules/executions/services/execution.service.ts:56-66`. Prisma no declara garantía única equivalente. | Dos solicitudes podrían superar la comprobación y generar resultados inconsistentes. | EXE-03A controlado; evaluar lock/restricción transaccional después de reproducir. | No para probar; sí para solución. |
| DIS-006 | P1 | Discrepancia funcional | `winnersCount`/`allowDuplicates`: `raffle.schemas.ts:4-11`; cantidad real: `random-engine.ts:102-105`; `force` se descarta en `execution.controller.ts:15-26`. | Contratos/UI pueden comunicar reglas sin efecto. | CFG-01, CFG-02 y EXE-06; decidir eliminar/documentar/implementar. | Sí. |
| DIS-007 | P1 | Requisito ambiguo/decisión | `executionService.execute()` solo rechaza FINISHED/CANCELLED: `execution.service.ts:40-54`. | API permite omitir publicación y ejecutar DRAFT. | RAF-05; acordar transición permitida. | Sí. |
| DIS-008 | P1 | Posible defecto de concurrencia | `ensureRaffleCanChangePrizes()` valida propiedad/estado, pero no ejecución activa: `repos/randomfates-backend/src/modules/prizes/services/prize.service.ts:10-30`. Participantes sí lo hacen en `participant.service.ts:36-47`. | Eliminación concurrente puede interferir con winners/FK. | PRI-03 en ambiente aislado. | No para probar; sí para política. |
| DIS-009 | P1 | Funcionalidad parcial | `entitlementsService.getForUser()`, líneas 108-114, considera Premium si rol/status están activos aunque no haya suscripción vigente. No se encontró job de expiración. | Beneficios podrían persistir tras `endsAt`. | BILL-05; definir expiración y fuente de verdad. | Sí. |
| DIS-010 | P0 | Riesgo de configuración de seguridad | `repos/randomfates-backend/src/config/env.ts:32-38` define fallbacks de JWT/OTP; las validaciones de producción en líneas 49-56 no los rechazan. | Un despliegue mal configurado podría usar secretos conocidos de desarrollo. | SEC-04 estático/unitario; validación fail-fast futura. | Sí para política de configuración. |
| DIS-011 | P1 | Riesgo de ciclo de sesión | `authenticate()` confía en claims sin consultar estado actual: `src/shared/middlewares/auth.middleware.ts:25-33`. `userService.updateStatus()` no revoca sesiones: `src/modules/users/services/user.service.ts:109-118`. | Usuario desactivado puede conservar access token hasta expiración. | SEC-05A. | Sí: política de revocación. |
| DIS-012 | P1 | Riesgo de ciclo de sesión | Cambio de contraseña actualiza hash sin revocar sesiones: `repos/randomfates-backend/src/modules/users/services/user.service.ts:91-106`. | Sesiones previas continúan válidas. | SEC-05B. | Sí. |
| DIS-013 | P1 | Riesgo de hardening | Ruta pública en `repos/random-fates-frontend/src/router/AppRouter.jsx:134`; `BackendFlowTest` ejecuta operaciones mutantes en `src/pages/BackendFlowTest.js:55-170`. | Riesgo si el build se despliega con la ruta. | DEV-01 y decisión de retiro/guard/build flag. | Sí. |
| DIS-014 | P1 | Discrepancia documental/contrato | OpenAPI conserva `/admin/*` en `repos/randomfates-backend/docs/api/openapi.json:1486-1558` y omite endpoints reales; código usa `/ops`. | Contratos automáticos basados en OpenAPI serían incompletos. | DOC-01; regenerar tras aprobación. | Sí para baseline contractual. |
| DIS-015 | P1 | Brecha ambiental | No existe `prisma/migrations/`; `prisma.config.ts:5-8` espera esa ruta. | Provisionamiento reproducible de test/e2e no definido. | ENV-01; aprobar estrategia antes de integración DB. | Sí. |
| DIS-016 | P1 | Diferencia ambiental | Compose expone Mailpit, pero `repos/randomfates-backend/src/infrastructure/mail/mail.service.ts:5-52` usa Resend o consola. | OTP no puede capturarse automáticamente por Mailpit sin adaptación. | MAIL-01 bloqueado hasta adaptador/mock. | Sí. |
| DIS-017 | P1 | Implementación parcial | Audit logs explícitos se crean en algunos flujos de users/billing; ejecución usa `RealtimeEvent`. | CR-09 puede requerir un catálogo de eventos más amplio. | AUD-01: matriz acción-evento. | Sí para alcance mínimo. |
| DIS-018 | P2 | Funcionalidad pendiente | Recuperación de contraseña y update de participante/premio no tienen rutas/servicios. | Casos deben ser condicionados o N/A por alcance, no fallidos automáticamente. | Mantener AUTH-08 y PRI-02 condicionados. | Sí. |
| DIS-019 | P2 | Documentación preliminar desactualizada | ZIP afirma hash único; Prisma solo lo indexa. | Trazabilidad documental incorrecta. | Corregir únicamente en documentación reconciliada. | No para el informe; sí si se cambia schema. |
| DIS-020 | P1 por revisar | Evidencia histórica, no hallazgo actual | `evidence/2026-10-18/baseline/npm-audit-baseline.json` registra vulnerabilidades a esa fecha. | No determina el estado actual ni autoriza fixes. | Revalidar en fase de seguridad autorizada; nunca `npm audit fix` automático. | Sí para ventana de revalidación. |

### 10.1 Registro separado de posibles defectos

Solo DIS-002, DIS-004, DIS-005 y DIS-008 son hipótesis concretas de defecto derivadas del código. Su estado inicial debe ser **Pendiente de reproducción**, no “Abierto/confirmado”. DIS-003, DIS-006, DIS-007, DIS-009, DIS-011 y DIS-012 requieren además una decisión de expectativa o política.

### 10.2 Decisiones de alcance pendientes

1. Semántica de resultado verificable.
2. Requisito de estado ACTIVE antes de ejecutar.
3. Inclusión o exclusión de WebSocket.
4. Efecto esperado de `winnersCount`, `allowDuplicates` y `force`.
5. Retirada de privilegios al vencer una suscripción.
6. Revocación de sesiones tras bloqueo/cambio de contraseña.
7. Visibilidad de `/verify` para sorteos privados.
8. Alcance mínimo de auditoría.
9. Retiro/protección de `/dev/backend-flow`.
10. Estrategia Prisma para bases de prueba.

## 11. Catálogo inicial de casos de prueba reconciliados

Se preservan como antecedentes los identificadores del ZIP:

- AUTH-01 a AUTH-08.
- RAF-01 a RAF-04.
- PAR-01 a PAR-04.
- PRI-01 y PRI-02.
- EXE-01 a EXE-05.
- RNG-01 y RNG-02.
- RT-01 y RT-02.
- ENT-01 y ENT-02.
- PAY-01 a PAY-04.
- ADM-01 a ADM-04.
- API-01 a API-03.
- FE-01 a FE-05.
- E2E-01 y E2E-02.
- PERF-01 y PERF-02.
- SEC-01 a SEC-03.
- UX-01, UX-02 y A11Y-01.
- REG-01, CI-01 y CI-02.
- GAME-01 a GAME-06.

Casos nuevos o divididos:

| ID | Prioridad | Estado inicial | Objetivo | Antecedente/evidencia |
|---|---:|---|---|---|
| EXE-03A | P0 | Propuesto | Dos ejecuciones simultáneas sobre el mismo sorteo. | EXE-03 / DIS-005 |
| EXE-03B | P0 | Propuesto | Ejecuciones simultáneas distintas frente al límite Free. | ENT-01 / métricas sin unicidad |
| EXE-04A | P0 | Propuesto | Fallo antes de la transacción principal. | EXE-04 |
| EXE-04B | P0 | Propuesto | Fallo dentro de la transacción. | EXE-04 |
| EXE-04C | P0 | Condicionado a mecanismo de fallo autorizado | Fallo después de crear resultado/finalizar sorteo. | DIS-002 |
| RNG-02A | P0 | Propuesto | Verificación actual por existencia y metadatos. | RNG-02 / `resultService.verify` |
| RNG-02B | P0 | Bloqueado por decisión/diseño | Alteración y recomputación independiente. | CR-05 / DIS-003 |
| RAF-05 | P1 | Propuesto | Intentar ejecutar un DRAFT preparado. | DIS-007 |
| CFG-01 | P1 | Propuesto | Efecto real de `winnersCount`. | DIS-006 |
| CFG-02 | P1 | Propuesto | Efecto real de `allowDuplicates`. | DIS-006 |
| EXE-06 | P1 | Propuesto | Comportamiento del campo `force`. | DIS-006 |
| PRI-03 | P1 | Propuesto | Crear/eliminar premio durante ejecución activa. | DIS-008 |
| SEC-04 | P0 | Propuesto como unitario/configuración | Rechazo de arranque productivo con secretos default/ausentes. | DIS-010 |
| SEC-05A | P1 | Propuesto | Access token tras desactivar usuario. | DIS-011 |
| SEC-05B | P1 | Propuesto | Sesiones tras cambio de contraseña. | DIS-012 |
| SEC-06 | P1 | Propuesto | `/verify` con hash de sorteo privado. | DIS-004 |
| BILL-05 | P1 | Propuesto | Expiración y retirada de privilegios Premium. | DIS-009 |
| BILL-06 | P1 | Condicionado a mock/inyección | Fallo PayPal tras crear suscripción y antes de pago. | `billingService.createPaypalOrder` |
| DATA-01 | P1 | Propuesto | Consistencia de `UsageMetric` bajo concurrencia. | `entitlementsService.incrementExecutionUsage` |
| DATA-02 | P1 | Propuesto | Creación concurrente de planes predeterminados. | `billingService.ensureDefaultPlans` |
| DOC-01 | P1 | Propuesto | Comparación router/OpenAPI. | DIS-014 |
| ENV-01 | P1 | Bloqueado por estrategia de schema | Provisionamiento reproducible de test/e2e. | DIS-015 |
| MAIL-01 | P1 | Bloqueado por adaptador/mock | Captura OTP por Mailpit. | DIS-016 |
| DEV-01 | P1 | Propuesto | Acceso y mutaciones desde ruta temporal. | FE-05 / DIS-013 |
| AUD-01 | P1 | Propuesto | Matriz acción crítica versus audit log. | ADM-03 / DIS-017 |
| CI-02R | P0 de QA | Pendiente de implementación | Suite backend y medición de CR-01. | CI-02 / TP-05/06/07 |

Ningún caso de esta sección tiene estado PASS o FAIL.

## 12. Matriz de trazabilidad

### 12.1 Criterios CR-01 a CR-09

| Criterio | Módulos/casos asociados | Datos/precondiciones | Herramienta propuesta | Evidencia esperada | Estado |
|---|---|---|---|---|---|
| CR-01 | Random Engine, validadores, servicios, API/persistencia | Alcance de cobertura aprobado | Jest, Supertest, cobertura | LCOV/HTML/JSON y log de ejecución | No evaluable; instrumentación ausente. |
| CR-02 | AUTH, RAF, EXE, RNG, SEC, DATA y PAY P0/P1 | Dataset controlado y build identificada | Runner según capa; Playwright para E2E | Registro por caso, request/response o traza. El formato CI machine-readable se definirá al implementar; no se presupone JUnit. | Pendiente. |
| CR-03 | Catálogo completo | Plan de ciclo congelado | Gestor de ejecución/reportes | Totales ejecutados/aprobados/fallidos/bloqueados y evidencia de fallos | Pendiente; 95 % es meta propuesta. |
| CR-04 | Registro de defectos | Severidad y estado acordados | Gestor de incidencias | Listado de críticos/altos y decisiones | No evaluable. |
| CR-05 | EXE-03A/B, EXE-04A/B/C, RNG-01/02, DATA-01 | PostgreSQL aislado; fallos controlados | Jest + integración Prisma/Supertest | Correlación raffle-execution-result-winners-events | Riesgos P0 identificados; no ejecutado. |
| CR-06 | AUTH-04/07, SEC-01 a SEC-06 | Entorno autorizado, cuentas sintéticas | Supertest, Playwright, ZAP condicionado | Matriz control-resultado sanitizada | Condicionado a TP-11 para análisis dinámico. |
| CR-07 | PERF-01/02; RT solo si se implementa | Techo de carga y umbrales aprobados | k6 recomendado | Script, p50/p95/p99, errores, recursos e integridad posterior | Condicionado; no medido. |
| CR-08 | REG-01 y subconjunto P0/P1 estable | Build y dataset reproducible | Suites por capa | Reporte de regresión y retest | Pendiente de construcción/ejecución. |
| CR-09 | Todos | Commit, configuración sanitizada y dataset identificados | Plantilla/manifest de evidencias | Estado, responsable, fecha, datos, resultado, evidencia y defecto | Diseño propuesto; no ejecutado. |

### 12.2 Tareas TP-01 a TP-15

| TP | Aplicación reconciliada | Responsable documentado | Dependencias reales | Estado |
|---|---|---|---|---|
| TP-01 | Auditoría y cierre de línea base | Esther Sinche / Emmanuel Torres | Revisión del equipo | Análisis elaborado; aprobación pendiente. |
| TP-02 | Addendum del Plan y matriz de alcance | Esther Sinche | Decisiones de sección 10.2 | Pendiente. |
| TP-03 | Catálogo, datos, prioridades y trazabilidad | Todo el equipo | Aprobación de alcance P0/P1 | Propuesta inicial disponible. |
| TP-04 | Configuración local/CI y bases aisladas | Emmanuel Torres + Backend | Estrategia schema, secretos sandbox, guards de limpieza | Pendiente. |
| TP-05 | Unitarias de RNG, validadores, estados y reglas | Oliver Huamani / Renato Uipan | Solo autorización de cambios y dependencias; no depende de WebSocket, PayPal, carga ni BD | No iniciado. |
| TP-06 | Cobertura y CI backend | Emmanuel Torres + Backend | TP-05 y alcance CR-01 | No iniciado. |
| TP-07 | Integración API/persistencia/auth/servicios | Backend + Technical Leader | TP-04, DB test y mocks | No iniciado. |
| TP-08 | Funcionales y exploratorias web | Antonio Espinoza / Miguel Mantari | Dataset y entorno controlado | No iniciado. |
| TP-09 | E2E prioritario | Frontend + Technical Leader | Elección Playwright/Cypress, DB e2e | No iniciado. |
| TP-10 | Carga/estrés | Emmanuel Torres + equipo | Umbrales, techo y autorización específica | Condicionado. |
| TP-11 | Seguridad autorizada | Emmanuel Torres + equipo | Alcance, entorno y autorización específica | Condicionado. |
| TP-12 | Usabilidad/accesibilidad | Esther Sinche + Frontend | Guion, muestra, consentimiento y calendario | Condicionado. |
| TP-13 | Regresión P0/P1 | Todo el equipo | Suites estables TP-05/07/09 | Pendiente. |
| TP-14 | Retest y evidencias | Responsable del módulo + revisor | Defectos reproducidos/corregidos | Pendiente. |
| TP-15 | Métricas e informe final | Esther Sinche / Emmanuel Torres | Resultados reales del ciclo | Pendiente. |

### 12.3 Trazabilidad funcional resumida

La matriz CAR-01 a CAR-22 del ZIP se conserva como semilla con estas correcciones principales:

- CAR-01/CAR-09: implementados parcialmente respecto de verificabilidad independiente.
- CAR-03: transiciones implementadas, con riesgos de atomicidad/concurrencia por verificar.
- CAR-04: recuperación no implementada.
- CAR-08: no existe update de participante/premio.
- CAR-12: eventos persistidos sí; transporte/cliente WebSocket no.
- CAR-16: API de auditoría sí; pantalla dedicada no.
- CAR-22: CI frontend parcial; backend y cobertura pendientes.

## 13. Riesgos y priorización P0/P1/P2

Esta sección registra riesgos, no defectos confirmados.

### P0

| Riesgo | Tipo | Tratamiento |
|---|---|---|
| Inconsistencia postransaccional raffle/execution/result | Técnico; posible defecto | EXE-04C antes de cualquier corrección. |
| Ejecución concurrente sin garantía atómica | Técnico; posible defecto | EXE-03A y revisión DB. |
| Verificabilidad insuficientemente definida frente a CR-05 | Calidad/decisión | Definir expectativa; RNG-02A/B. |
| Secretos default aceptables en producción | Seguridad/configuración | SEC-04; futura validación fail-fast. |
| Ausencia de automatización backend para medir CR-01 | QA/preparación | TP-05/06/07. No equivale a fallo medido de cobertura. |
| Casos críticos no ejecutados | Gestión QA | Preparar dataset y ejecutar en fase autorizada. |

### P1

| Riesgo | Tipo | Tratamiento |
|---|---|---|
| Privilegios Premium tras expiración | Funcional/decisión | BILL-05. |
| Sesiones válidas tras bloqueo/cambio de contraseña | Seguridad/decisión | SEC-05A/B. |
| Modificación de premio durante ejecución | Concurrencia; posible defecto | PRI-03. |
| Ejecución desde DRAFT | Ambigüedad funcional | RAF-05 y decisión. |
| Campos de configuración sin efecto | Contrato | CFG-01/02 y EXE-06. |
| Ruta temporal pública y mutante | Hardening | DEV-01. |
| OpenAPI desactualizado | Contrato/documentación | DOC-01. |
| Ausencia de migraciones/dataset reproducible | Ambiente | ENV-01. |
| Mailpit no conectado | Ambiente | MAIL-01. |
| Auditoría parcial | Trazabilidad | AUD-01. |
| Posible exposición de detalles Prisma | Seguridad | Casos API-02/SEC-03, sin asumir defecto hasta reproducir. |
| ZIP/CSV procesado solo en frontend | Alcance funcional | Mantener como lote JSON etiquetado CSV. |

### P2

- WebSocket, si el equipo lo excluye formalmente del MVP.
- Recuperación de contraseña.
- Update de participantes/premios.
- Pantallas administrativas de auditoría/pagos.
- Correcciones de README, MANIFEST y diagramas.
- Botones de importación sin handler dentro de juegos.

## 14. Arquitectura propuesta de automatización

### 14.1 Capas

1. **Unitarias/caja blanca:** Jest para Random Engine, utilidades, validadores y reglas puras.
2. **Integración backend:** Jest + Supertest y `randomfates_test` para servicios, middleware, Prisma y transacciones.
3. **Contratos API:** Supertest como fuente principal; OpenAPI/JSON Schema solo después de reconciliarlos. Postman/Newman es opcional para colecciones compartibles, no obligatorio si duplica cobertura.
4. **Frontend:** React Testing Library para formularios, guardas, loading, errores y accesibilidad de componentes.
5. **E2E:** Playwright recomendado por trazas, video, screenshots, multi-browser y soporte de accesibilidad.
6. **Seguridad:** matrices manuales más OWASP ZAP baseline únicamente en fase autorizada.
7. **Rendimiento:** k6 recomendado por compatibilidad JavaScript; umbrales aprobados antes de ejecución.
8. **Usabilidad/accesibilidad:** `axe-core` integrado en Playwright más revisión manual por teclado, foco y contraste.
9. **Regresión/CI:** jobs separados para unitarias, integración, frontend y E2E estable.

La recomendación de herramientas no presupone que estén instaladas ni autoriza instalarlas.

### 14.2 Aislamiento de datos

- `randomfates_test`: integración backend.
- `randomfates_e2e`: Playwright.
- Guard de seguridad que rechace limpieza si la BD no pertenece a una allowlist QA.
- Factories para usuarios, planes, sorteos, premios y participantes.
- Emails/identificadores sintéticos por ejecución.
- Limpieza solo en la base controlada y con orden referencial.
- Preferir rollback por caso cuando sea viable.
- No usar `randomfates_dev` como base automática.

El provisionamiento de esquema se definirá antes de pruebas DB. Esta decisión no bloquea las unitarias puras de I1.

### 14.3 Mocks y seams

- Inyectar gateway PayPal; distinguir mock técnico de Sandbox real.
- Inyectar servicio de correo y capturar OTP sin consola ni proveedor.
- Permitir semilla determinista solo en unit tests del motor.
- Mantener pruebas separadas de `crypto.randomBytes`.
- No denominar WebSocket mock a registros en `RealtimeEvent`.

### 14.4 Evidencias

Cada ejecución futura debería producir:

- commits backend/frontend;
- configuración no sensible y dataset lógico;
- resultados del runner en formato humano y machine-readable definido por CI;
- cobertura LCOV/HTML cuando aplique;
- requests/responses sanitizados;
- trazas/screenshots/video Playwright;
- reportes k6/ZAP solo en fases autorizadas;
- relación caso-defecto-retest;
- manifest SHA-256 de artefactos.

## 15. Plan de implementación incremental

| Incremento | Objetivo | Módulos/casos | Herramientas | Dependencias reales | Cambios necesarios | Evidencia/finalización | Riesgos/autorización |
|---|---|---|---|---|---|---|---|
| I0 | Aprobar baseline y decisiones mínimas | Informe, DIS y catálogo | Documentación | Revisión del equipo | Solo documentos de trabajo | Baseline aprobada y decision log | Autorización documental. |
| I1 | Harness y unitarias puras | Random Engine, Zod, OTP/token helpers, reglas puras; RNG-01, CFG | Jest + transformador TS a evaluar | Autorización de dependencias/configuración. No depende de WebSocket, PayPal, Mailpit, carga ni DB | Scripts/config/test files | Suite reproducible y primera medición real, sin afirmar 80 % | Autorización para modificar backend e instalar dependencias. |
| I2 | Unitarias de servicios con dobles | Entitlements, estados, auth/billing branches | Jest + mocks tipados | I1; seams/mocks | Test doubles y posible refactor mínimo autorizado | Casos de reglas sin servicios externos | No requiere credenciales ni servicios. |
| I3 | Integración API/auth/propiedad | AUTH, RAF, PAR, PRI, API | Supertest + PostgreSQL test | Estrategia schema, `randomfates_test`, factories | Config test, fixtures y cleanup seguro | Requests/responses y persistencia verificable | Autorización DB/control de datos. |
| I4 | Integridad y concurrencia | EXE-03A/B, EXE-04A/B/C, RNG-02, DATA-01 | Jest/Supertest/Prisma | I3 y mecanismo de fallo controlado | Fixtures/concurrency harness | Correlación execution/result/events y defectos reproducidos | No usar dev/producción. |
| I5 | Contrato API | 46 operaciones; DOC-01 | Supertest + OpenAPI/JSON Schema | Baseline contractual aprobada | Regeneración futura de documentos internos | Diff router-contrato sin endpoints omitidos | Requiere autorización de docs internas. |
| I6 | Frontend unit/component | Auth, guardas, formularios, juegos | React Testing Library | Mocks API estables | Tests frontend | Estados/loading/error/roles verificados | Sin backend real. |
| I7 | E2E crítico | E2E-01, GAME, FE, REG inicial | Playwright recomendado | `randomfates_e2e`, I3/I6 | Config E2E y datos | Trazas y evidencia reproducible | Elegir herramienta y autorizar entorno. |
| I8 | OTP/PayPal controlados | AUTH-03/04, PAY-01/04, E2E-02 | Fakes + Sandbox separado | Adaptador mail/mock; credenciales sandbox custodiadas | Seams e integración | Evidencia que distingue mock/Sandbox | Autorización específica de externos. |
| I9 | Seguridad/rendimiento | SEC y PERF | ZAP/k6 | Alcance, techo, umbrales y entorno | Scripts/reportes | Métricas y hallazgos reproducibles | Autorización específica posterior. |
| I10 | UX/A11Y/regresión/cierre | LU, A11Y, REG, TP-15 | Playwright/axe + manual | Suites estables, participantes, calendario | Guion y reportes | Informe final trazable | Consentimiento y planificación. |

Primer incremento de programación recomendado: **I1**.

Objetivo de I1:

- configurar Jest/TypeScript sin cambiar comportamiento productivo;
- probar `generateSeed`, selección determinista, rechazo de módulo, cantidad de ganadores, exclusión de recientes y hash canónico;
- probar validadores y utilidades puras;
- establecer formato de ejecución, cobertura y evidencia.

Criterio de finalización de I1:

- suite reproducible y aislada;
- ningún acceso a PostgreSQL o servicios externos;
- reporte de cobertura real del alcance ejecutado;
- trazabilidad a TP-05, CR-01 y CR-05;
- sin declarar cumplimiento del 80 % hasta observar la medición y el alcance aprobado.

## 16. Conclusiones y próximos pasos

La solución implementa el núcleo funcional del MVP, pero no dispone todavía de la infraestructura de QA exigida por el Plan. La propuesta preliminar del ZIP es ampliamente reutilizable, aunque requiere correcciones en verificabilidad, concurrencia, expiración de suscripciones, seguridad de sesión, OpenAPI y tratamiento de CI-02.

Cambios documentales recomendables:

1. Mantener este informe como baseline reconciliada en `docs/work/`.
2. Crear, en una autorización posterior, un decision log y una matriz ejecutable versionada.
3. Proponer un addendum v0.3 del Plan conservando v0.2 inmutable.
4. Regenerar OpenAPI y diagramas únicamente tras autorización para modificar documentación interna.
5. Mantener el ZIP preliminar y `docs/baseline/` inmutables.

Decisiones requeridas antes de las capas afectadas:

1. significado de “resultado verificable”;
2. requisito ACTIVE antes de ejecutar;
3. alcance de WebSocket;
4. significado de campos de configuración actualmente inefectivos;
5. expiración Premium;
6. revocación de sesiones;
7. privacidad de verificación pública;
8. estrategia Prisma para test/e2e;
9. Mailpit versus fake/inyección de correo;
10. retirada de `/dev/backend-flow`;
11. catálogo mínimo de auditoría;
12. umbrales de rendimiento y alcance de seguridad.

Las decisiones de WebSocket, PayPal, Mailpit, rendimiento y seguridad no bloquean I1 ni las pruebas unitarias puras. Las pruebas de integración con persistencia sí dependen de aprobar la estrategia de esquema y aislamiento de datos.

No se recomienda implementar suites, instalar dependencias o modificar el SUT hasta una autorización independiente para la siguiente fase.
