# RandomFates — I2: conciliación documental y pruebas de integración automatizadas en KDE neon

**Rol:** ingeniero senior QA/arquitecto de backend, TypeScript/Express, Prisma, PostgreSQL, Docker, Jest/Supertest, documentación técnica y trazabilidad. **Modo:** trabajo autónomo dentro de límites explícitos, sin commits.

## 0. Lee estos materiales obligatoriamente ANTES de modificar

1. `AGENTS.md` (reglas del laboratorio; este encargo amplía permisos solo para I2).
2. `docs/work/QA_I2_SERVER_HANDOFF.md` (**servidor real KDE neon y recursos que hay que preservar**).
3. `docs/work/referencias/GUIA_LABORATORIO_QA_RANDOMFATES_WINDOWS_DOCKER.md` (**guía histórica para Windows/WSL de compañeros, no descripción operativa literal del host remoto**).
4. `docs/work/QA_BASELINE_ANALYSIS.md`, `docs/work/QA_I1_UNIT_TEST_DESIGN.md`, `docs/work/QA_I1_A_COMMIT_RECORD.md`, `docs/work/QA_I1B_COMMIT_RECORD.md`.
5. Plan académico conservado en `docs/baseline/` y versión de trabajo `docs/work/referencias/PLAN_RF_001_v0.2.md` si existe. Verifica nombres reales; no inventes rutas.
6. Código, configuración ejecutable y documentación técnica interna del backend, y frontend solamente para contrastar contratos/configuración; **no modificar el frontend**.

**No tienes acceso automático a mensajes del chat ChatGPT que no se hayan colocado en el workspace.** Usa los dos documentos de contexto locales y el código como fuente; no afirmes haber leído conversaciones que no puedas abrir. Nunca copies a los reportes contraseñas, tokens, OTP o secretos.

## 1. Identidad, ámbito y autorización

Workspace Linux remoto: `/home/emma3tc/lab/randomfates`. Acceso humano desde Windows: `ssh neon` o VS Code Remote-SSH; **Docker se ejecuta en KDE neon, no en Windows Docker Desktop**.

Backend repo: `repos/randomfates-backend`, rama `qa/lab-server`, HEAD esperado `e020cd6082a4bcf7d8f57766e15e7b324c860394`. Padres: I1-A `063a3ca8f58e3fac4fd2fb0e0b5b7203961c38af`, baseline `78cfbd19605493a4607baebc93fba96648ec8eeb`. Frontend baseline `bd6e7931b03004384ae14fd6116dabe46f766d80`. Verifica `git status`, historial y servicios antes de trabajar. Si el estado difiere, no resetear, no descartar nada: diagnosticar y continuar solo si es seguro.

**Autorización explícita:** en I2 puedes actualizar documentación técnica de trabajo, configurar Compose/volumen/BD I2 aislados, reiniciar/recrear **solo contenedores y volúmenes exclusivos I2**, generar una migración inicial derivada de `schema.prisma`, instalar dependencias de desarrollo estrictamente necesarias, implementar y ejecutar tests de integración con datos sintéticos, automatizar recuperación de infraestructura I2 y producir reportes/evidencia.

**Prohibido:** modificar lógica productiva `src/`, `schema.prisma`, frontend, `main`, `docs/baseline/`, I1-A/I1-B o sus pruebas/manifiestos; resetear/alterar bases y volúmenes del Compose histórico; push/merge/rebase/reset/clean; crear commits; servicios Live; acceder a entornos externos; iniciar I1-C, rendimiento, E2E o seguridad ofensiva. Si para un caso se requiere cualquiera de esas acciones, bloquear ese caso y documentar su causa; seguir con otros casos independientes.

## 2. Jerarquía de verdad y conciliación documental automática

- **Estado funcional de SUT:** routers, controllers, services, validators, auth, DTO, enums, schema Prisma y configuración ejecutable actuales, contrastados con comportamiento observado.
- **Plan académico:** fija obligaciones CR-01..CR-09, TP-01..TP-15 y alcance docente; **no reducir los criterios** para ajustar el sistema.
- **Documentación interna:** debe reconciliarse contra código con una bitácora `viejo → código → corregido → verificación`.
- **Guía Windows/WSL:** proporciona arquitectura de referencia y convenciones del equipo; sus comandos `wsl`, Docker Desktop y su flujo de `db push` **no son instrucciones para ejecutar literalmente en KDE neon/I2**.
- **Propuestas del ZIP:** históricas; las divergencias no equivalen automáticamente a defectos.

Recontar desde código el número de operaciones HTTP, rutas reales, prefijos configurables (`/v1`, administración `/ops` por defecto), roles/permisos, esquemas de validación, respuestas, errores, modelo Prisma, infraestructura y externalidades. El diagnóstico anterior apuntó a **46 operaciones efectivas vs 35 en OpenAPI**: confirmar de nuevo y explicar discrepancias; no imponer estas cifras si el código actual difiere. No afirmar WebSocket funcional si solo existen eventos persistidos.

Actualizar docs técnicas internas verificablemente desfasadas (API/OpenAPI si documental y seguro), pero preservar versiones originales o generar diffs explícitos, sin editar archivos de ejecución productiva enmascarados como documentación. Validar YAML/JSON y ejemplos HTTP contra código. Clasificar cada divergencia: (a) obsolescencia documental, (b) funcionalidad pendiente, (c) conducta por caracterizar, (d) posible defecto, (e) decisión del equipo.

Crear en `docs/work/` al menos:
- `QA_I2_CODE_TRUTH_RECONCILIATION.md`
- `QA_I2_ARCHITECTURE_BASELINE.md`
- `QA_I2_ENDPOINT_INVENTORY.md`
- `QA_I2_DATA_MODEL.md`
- `QA_I2_DOCUMENTATION_CHANGELOG.md`
- `QA_I2_REQUIREMENTS_TRACEABILITY.md`
- `QA_I2_ENVIRONMENT_REPORT.md`
- `QA_I2_TEST_DESIGN.md`
- `QA_I2_EXECUTION_REPORT.md`
- `QA_I2_FINDINGS.md`
- `QA_I2_EVIDENCE_INDEX.md`

Distinguir **observado**, **inferido del código**, **documentado** y **no verificado**; no fabricarlos ni mezclar resultados de distintas corridas.

## 3. Servidor real, puertos y recursos que se preservan

Confrontar con `docs/work/QA_I2_SERVER_HANDOFF.md` y verificar estado real sin imprimir secretos:

- SSH alias humano `neon` → host KDE neon Linux, workspace `/home/emma3tc/lab/randomfates`; NVM Node 20.20.2 y npm 10.8.2 usados en I1 (confirmar).
- Backend Express/TS por defecto `127.0.0.1:3000` con `/v1`; frontend React **CRA/react-scripts** en `127.0.0.1:5173` (no Vite). Acceso del Windows host mediante puertos reenviados por VS Code Remote-SSH.
- Docker Compose original `infra/docker-compose.qa.yml`: PG16 `randomfates-postgres` `127.0.0.1:5432`, Mailpit `1025/8025`, Adminer `8080`. Este Compose contiene datos que deben preservarse. No reiniciar/eliminarlo como mecanismo de recuperación I2.
- Las BD históricas `randomfates_dev`, `randomfates_test` y `randomfates_e2e` **no son recursos descartables**. No utilizarlas en suites que modifiquen/limpien datos.
- Mailpit no está necesariamente conectado al backend (el OTP puede aparecer en consola); PayPal solo sandbox/mock.

No cambiar hosts de escucha a `0.0.0.0` para facilitar conexión; no elevar privilegios Docker globalmente ni tocar otros contenedores.

## 4. Usuarios, cuentas y contraseñas del escenario QA

**Distinguir rigurosamente:**
- `emma3tc`: usuario del sistema Linux; no es usuario de la app.
- `randomfates`: nombre de usuario PostgreSQL indicado por la guía, requiere comprobar el contenedor actual; la contraseña **no está revelada** en la guía.
- `qa.integrante01@example.test`: ejemplo de correo QA de la guía, no constancia de una cuenta preexistente.
- `USER`, `PREMIUM`, `ADMIN`: roles de la aplicación según las pruebas I1-B; confirmar enums/código de producción.

Las claves/usuarios que pudieron haberse mencionado en un chat no son accesibles automáticamente por esta sesión Codex. **No inventar credenciales ni buscar/imprimir los secretos del `.env` histórico.** Para I2, generar automáticamente usuarios, passwords, OTP y JWT **sintéticos de un solo propósito** y guardarlos solo mientras dura la ejecución o en configuración local ignorada y protegida con permisos 600. Los nombres/correos de fixture pueden figurar en un catálogo, pero **no los valores secretos**.

Si el usuario ha creado `qa/local/qa-accounts.local.env` con credenciales de prueba explícitamente autorizadas, puedes emplearlo exclusivamente para pruebas locales I2, comprobando primero que no está rastreado ni expuesto; no imprimir valores ni leerlo para documentarlo. No dependas de ese archivo para superar la suite: preferir factories idempotentes que creen las cuentas en la BD exclusiva I2. No usar cuentas de `randomfates_dev` ni reutilizar contraseñas de otros entornos.

## 5. Docker I2 descartable: autonomía con protección de datos

Diseñar nueva infraestructura (p. ej. `infra/i2/docker-compose.i2.yml`, proyecto `randomfates-i2`) con PG16 separado, volumen exclusivo (p. ej. `randomfates_i2_pgdata`), host `127.0.0.1:55432` si libre, base `randomfates_i2_test` (o nombre exclusivo I2), healthcheck contra esa base, credenciales sintéticas locales en archivo ignorado. **Nunca apuntar a `randomfates_dev`, `randomfates_test` histórico o `randomfates_e2e`.**

Puedes automáticamente levantar/detener/reiniciar/recrear el **Compose I2** y limpiar su volumen/datos si y solo si verificaste:
1. Proyecto de Compose exacto y etiquetas de propiedad (`com.docker.compose.project`).
2. Nombres de contenedor y volumen esperados, ausencia de recursos compartidos/externos.
3. Identidad de host, puerto, nombre de base y usuario apuntando inequívocamente a I2 (no solo por un substring `test`).
4. Ausencia de datos reales en fixtures y conexiones.

Abortar cualquier operación destructiva si una verificación falla o si se detecta un recurso distinto. No `docker system prune`, no `docker volume prune`, no `down -v` del Compose original, no modificar el daemon ni detener `npm run dev` de otro trabajo.

## 6. Prisma, migraciones y dependencias

La diagnosis previa reportó Prisma 7.10.1, ausencia de `prisma/migrations/` y un `@prisma/streams-local` transitivo con declaración Node >=22, aunque `@prisma/client` admite Node >=20.19. Verificar con dependencias instaladas y comandos no destructivos. No actualizar indiscriminadamente paquetes ni reemplazar Node20 del laboratorio. Si CLI requiere Node22, usar NVM para el proceso I2 únicamente, explicar comandos, revertir shell al runtime inicial después.

Generar una migración inicial fiel a `prisma/schema.prisma`; revisar SQL antes de aplicarlo; validar solo sobre BD vacía **exclusiva I2**. Nunca `migrate reset`, `db push`, `migrate deploy` o `migrate dev` sobre las bases históricas. Si existe duda de objetivo, abortar. No alterar schema productivo para acomodar tests.

Supertest y `@types/supertest` pueden instalarse como dependencias **de desarrollo con versiones exactas compatibles**; revisar `package-lock` y detectar actualizaciones imprevistas. Reutilizar Jest/ts-jest, implementar config I2 distinta sin modificar descubrimiento I1-A/I1-B. Ajustar scripts QA necesarios con permisos limitados.

## 7. Ejecución automatizada I2 con seguridad

Diseñar y ejecutar pruebas HTTP reales `Supertest(app Express)` + Prisma + PG I2, fixtures sintéticos, limpieza controlada con guardas y mocks de servicios externos. Priorizar P0/P1 reales por contrato y riesgo (health/DB, auth/OTP con mock, roles/RBAC, usuarios, sorteos, participantes, premios, ejecuciones, resultados, billing sandbox/mock, administración, validación/errores y propiedad de recursos). Distinguir flujos estrictamente I2 de concurrencia compleja/atomicidad que requieran fase I3.

No invocar servidores reales, SMTP externo, Resend, PayPal Live ni APIs externas. Si el app importado arranca listeners o carga módulos externos, diseñar aislamiento en el harness de pruebas sin modificar `src/`; si no es posible, bloquear ese caso y documentarlo.

Definir un pipeline idempotente con guardas:
`preflight Git/Docker → identity check DB → up Compose I2 → healthcheck → migración a DB vacía → fixtures → ejecución diagnóstica → formal JUnit/cobertura → limpieza I2 → verificación de integridad y manifiestos → reportes`.

Permitir un nuevo intento **solo para fallo ambiental transitorio de I2** (no para esconder fallos funcionales). No marcar PASS hasta verificar resultados. No usar porcentajes artificiales; cobertura I2 solo para universo instrumentado, separada de I1-A/I1-B. No declarar CR-01 global ni CR-05/CR-06 completos sin sus escenarios pertinentes.

Registra identidades de la corrida (Node/npm/Prisma/PostgreSQL, commit, SHA256 de entradas, Docker image digests si verificables, configuración sanitizada sin secretos), catálogo caso→spec→JUnit, logs saneados, tasas PASS/FAIL/SKIP y hallazgos PC/PD en `reports/backend/integration/runs/<fecha-id>/`, con manifiestos antes/después y sha256 de artefactos. Congelar evidencias; no sobrescribir anteriores.

## 8. Reconciliación y limitaciones de la guía Windows

Leer la guía adjunta y mapear sus secciones (arquitectura, puertos, infra Docker, variables, tres DB, OTP, PayPal mock, Adminer, workflows de teammates, capturas, checklist). Marcar qué sigue vigente, qué es una alternativa Windows/WSL, qué requiere actualización y qué está confirmado por el servidor real/código.

**No ejecutar comandos Windows/WSL como si estuvieras en el host KDE neon.** Mantener el texto original de la guía intacto como referencia histórica. Si conviene actualizarla para el equipo, generar un documento nuevo versionado y un apéndice KDE neon, con diferencias señaladas y sin claves. No copiar valores de `.env`, OTP ni emails personales a nuevas guías.

## 9. Secuencia de trabajo autónomo y límites

1. Preflight, inventario de fuentes y estado, documentación de discrepancias.
2. Reconciliar contratos/arquitectura/modelo desde código y preparar documentación corregida.
3. Preparar infraestructura I2 separada, guardas de propiedad, contraseña sintética y migración reproducible.
4. Verificar compatibilidad Node/Prisma y herramientas; instalar solo devDeps justificadas.
5. Implementar pruebas I2 modulares y fixtures; pruebas diagnósticas.
6. Corrida formal + pruebas de integridad; reportar cualquier FAIL sin ocultarlo.
7. Completar documentación, trazabilidad, checklist reproducible y evidencia.
8. Verificar `git status --short`, diff de dependencias, inexistencia de cambios productivos y preservación I1-A/B.

Si una tarea exige modificar `src/`, `schema.prisma`, bases históricas, entorno externo o credenciales ajenas, **no realizarla**; generar un hallazgo con prueba y continuar el resto. No pedir aprobación por cada acción segura ya autorizada. No crear commits automáticamente ni hacer push/merge/rebase.

Al finalizar: documentaciones creadas/actualizadas, operaciones HTTP reconciliadas, DB/migración/proceso de Docker, tests y métricas reales, hashes y evidencias, errores abiertos, decisiones funcionales, cambios Git exactos y dictamen de **preparación para auditoría independiente** (no cierre automático de I2).
