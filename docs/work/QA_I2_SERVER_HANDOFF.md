# RandomFates — Handoff del servidor QA y contexto operativo para I2

**Estado:** referencia operativa de partida, no evidencia de inspección actual.  
**Fecha del handoff:** 2026-11-26 (America/Lima).  
**Principio:** confirmar contra archivos/código/estado real antes de actuar. La guía Windows suministrada es una referencia para replicación del equipo; **no** describe por sí sola la máquina anfitriona actualmente utilizada para I2.

## A. Máquina real donde corre este laboratorio

- **Host real:** KDE neon (Linux) en el laboratorio del usuario, administrado de forma remota desde Windows mediante VS Code Remote-SSH.
- **Conexión habitual desde Windows:** `ssh neon` (alias SSH configurado localmente); abrir en VS Code Remote-SSH el workspace `/home/emma3tc/lab/randomfates`.
- **Usuario Linux observado en la terminal:** `emma3tc`. No es automáticamente una cuenta de RandomFates.
- **Shell:** Zsh, según sesiones compartidas.
- **Runtime conocido:** NVM + Node.js `v20.20.2`, npm `10.8.2` durante I1/I2 design. Verificar de nuevo `node -v`, `npm -v`, `nvm current`.
- **Backend:** `repos/randomfates-backend`, Node.js/TypeScript/Express 5 + Prisma/PostgreSQL; localhost puerto `3000`, prefijo `/v1`.
- **Frontend:** `repos/random-fates-frontend`, React con **Create React App / react-scripts 5**, no Vite; Linux `HOST=127.0.0.1 PORT=5173 BROWSER=none npx react-scripts start`.
- **Docker:** Docker Engine y Compose del **servidor Linux** (no Docker Desktop del Windows que se conecta por SSH). Configuración original: `infra/docker-compose.qa.yml`; usar `docker compose --env-file infra/.env -f infra/docker-compose.qa.yml ...` desde raíz, sin imprimir la configuración sensible.
- **Servicios Compose originales:** PostgreSQL 16 `randomfates-postgres` (`127.0.0.1:5432`); Mailpit `randomfates-mailpit` (SMTP `1025`, Web `8025`); Adminer `randomfates-adminer` (`8080`). Verificar IDs reales mediante Docker antes de operar.
- **Bases conocidas del laboratorio histórico:** `randomfates_dev`, `randomfates_test`, `randomfates_e2e`. **Ninguna se considera descartable automáticamente**, aunque tenga `test` en el nombre. `randomfates_dev` conserva datos de sesiones manuales; preservar todas y sus volúmenes.
- **Mailpit:** componente instalado para el laboratorio, **no necesariamente conectado al flujo OTP**. Código base puede imprimir OTP solo en consola de desarrollo o usar Resend; confirmar en código. No exponer OTP ni capturarlo en reportes.
- **PayPal:** escenario QA `sandbox/mock`; nunca usar PayPal Live ni datos de tarjetas reales.
- **Acceso desde Windows:** port forwarding de VS Code para `3000`, `5173`, `8025`, `8080`; los `localhost` en el navegador de Windows requieren túnel, no exponer servicios en `0.0.0.0` para comodidad.

## B. Estructura de archivos en el servidor

```text
/home/emma3tc/lab/randomfates/
├── AGENTS.md
├── repos/
│   ├── randomfates-backend/
│   └── random-fates-frontend/
├── infra/
│   ├── docker-compose.qa.yml   # Compose histórico: NO destrucción de datos
│   └── .env                    # archivo privado: nunca copiar/imprimir
├── docs/
│   ├── baseline/              # fuentes originales preservadas
│   └── work/
│       ├── referencias/GUIA_LABORATORIO_QA_RANDOMFATES_WINDOWS_DOCKER.md
│       ├── QA_I2_SERVER_HANDOFF.md
│       └── QA_I2_AUTONOMOUS_CODEX_PROMPT.md
├── qa/
│   ├── api/  e2e/  performance/  security/
│   └── local/                 # solo si se necesita un fichero privado de identidades de QA
├── reports/
│   └── backend/
├── evidence/
├── logs/
└── incoming/
```

Los subdirectorios históricos y de futuros artefactos son orientativos y deben verificarse con `find`/`ls`; no dar por creados los nuevos. No mover ni sobrescribir archivos existentes.

## C. Repositorios y commits confirmados por el usuario

| Elemento | Estado declarado |
|---|---|
| Backend rama QA | `qa/lab-server` |
| Backend HEAD tras I1-B | `e020cd6082a4bcf7d8f57766e15e7b324c860394` |
| Commit I1-A | `063a3ca8f58e3fac4fd2fb0e0b5b7203961c38af` |
| Baseline backend y `main` | `78cfbd19605493a4607baebc93fba96648ec8eeb` |
| Baseline frontend `main` | `bd6e7931b03004384ae14fd6116dabe46f766d80` |
| Push/merge de QA | No autorizados |

I1-A: 15 suites, 57 PASS, evidencia sellada y commit local. I1-B: 3 suites, 25 PASS, evidencia sellada y commit local. Estos son **universos unitarios distintos**, no una medición de cobertura global.

## D. Documentación y jerarquía de verdad

1. Código productivo real y configuración ejecutable, contrastados con pruebas y ejecución observada: describen el sistema implementado.
2. Plan académico (DOCX) y criterio CR-01…CR-09 / tareas TP-01…TP-15: normativos del trabajo QA; no cambiarlos para ajustarlos al código.
3. Documentación técnica interna: corregible cuando diverge del código, con changelog y evidencia.
4. ZIP inicial de documentos `.md` y guía Windows: **material histórico/de preparación**, no descripción garantizada de la máquina KDE neon.
5. Informes y manifiestos I1-A/I1-B: evidencia inmutable.

Estado conocido del diagnóstico I2 (requiere reconfirmación): 46 operaciones HTTP en routers vs 35 en OpenAPI; prefijo administrativo por defecto `/ops`, no `/admin`; Prisma schema con 16 modelos/tablas en baseline, sin carpeta de migraciones versionadas; Prisma 7.10.1 CLI con dependencia transitiva `@prisma/streams-local` que declara Node >=22 aunque cliente Prisma declara Node 20 compatible; Supertest aún no instalado. Revisar código real antes de actualizar información.

## E. Identidades y credenciales: distinguir roles

| Dato | Naturaleza | Política |
|---|---|---|
| `emma3tc` | usuario del servidor Linux, NO usuario de aplicación | solo referencia de ruta, no fixture |
| `randomfates` | usuario PostgreSQL **de ejemplo en la guía** (confirmar real) | no usar su contraseña de `infra/.env` en nuevas pruebas I2 |
| `qa.integrante01@example.test` | **ejemplo documental** de correo de registro QA, NO cuenta cuya existencia esté confirmada | se puede usar como fixture sintético si no colisiona; preferir sufijos únicos por corrida |
| `USER`, `PREMIUM`, `ADMIN` | roles que aparecen en pruebas I1-B/código reportado | verificar enums productivos antes de generar fixtures |
| Premium/suscripciones mock | escenarios QA mencionados en sesiones | no suponer registros existentes, recrear sintéticamente en I2 |

**No existe un inventario confirmado de contraseñas de cuentas de la aplicación en la guía adjunta.** La guía genera contraseñas PostgreSQL y secretos JWT/OTP aleatorios en cada equipo; muestra nombres de variables, no las contraseñas reales. La conversación ChatGPT **no está disponible automáticamente para Codex CLI**; solo estarán accesibles los datos que el usuario copie al workspace o que existan en el código/fixtures. No atribuir a este handoff credenciales que no contiene.

### Convención para credenciales/usuarios de prueba I2

- Generar automáticamente nuevas cuentas y contraseñas **sintéticas, exclusivas de I2** mediante fixtures/seed, sin imprimir los valores de secretos en logs, documentación o JUnit. Registrar rol, propósito y email sintético, **nunca** contraseña/OTP/JWT.
- Si se necesita reutilizar credenciales QA proporcionadas por el usuario, este puede introducirlas manualmente en un archivo local **no versionado** `qa/local/qa-accounts.local.env`, permisos 600. Debe comprobarse que esté ignorado por Git; no crear un fichero con claves en texto entregable, no copiar ni registrar su contenido.
- Codex podrá utilizar este archivo privado solo cuando sea indispensable para un caso explícito, sin leerlo en respuestas ni emitirlo en stdout, y únicamente en recursos descartables I2. No usar estas claves contra el backend `randomfates_dev` por defecto.
- Crear para I2 un Postgres con usuario, contraseña, puerto y volumen propios, sintéticos y aislados. Guardar secretos locales dentro de un archivo específico de I2, ignorado por Git y protegido con chmod 600. No convertir la documentación en un almacén de claves.

## F. Regla de destrucción segura para Docker de I2

- El Compose histórico `infra/docker-compose.qa.yml`, `randomfates-postgres`, su volumen y las bases `randomfates_dev`, `randomfates_test`, `randomfates_e2e` son **intocables para resets destructivos**.
- Crear Compose adicional I2 con `project name` único (p. ej. `randomfates-i2`), PostgreSQL separado, volumen específico, puerto de host loopback distinto (p. ej. `127.0.0.1:55432`), BD exclusiva I2, healthcheck contra esa BD, secretos ficticios locales.
- Reiniciar/recrear/quitar únicamente recursos cuyo `com.docker.compose.project` y nombre de volumen/DB coincidan con el proyecto I2. Verificar automáticamente identidad y conexión destino antes de operaciones que afecten datos. No usar `docker system prune`, `docker volume prune` ni `down -v` contra Compose histórico.
- Si no puede demostrar que el recurso pertenece a I2, abortar esa operación. No inferir propiedad por la sola presencia de `test` en el nombre.

## G. Requisitos para I2 y documentación

- Actualizar documentación técnica **derivada del código** (métodos, rutas, validadores, modelo, servicios, errores, integraciones, configuración); conservar fuentes originales y producir un mapa de diferencias con evidencia.
- Definir instalación estricta de Supertest/@types/supertest y Prisma CLI compatible con Node sin actualizar indiscriminadamente dependencias productivas ni cambiar la configuración de I1-A/I1-B.
- Generar y verificar migración inicial desde `schema.prisma` en BD nueva; no ejecutar `prisma db push` o migraciones sobre el Compose/BD histórico.
- Ejecutar integración Supertest+Prisma+PostgreSQL I2 solo bajo guardas; guardar JUnit, cobertura, manifiestos y hallazgos en una nueva corrida.
- No crear commits, push, cambiar rama, iniciar I1-C ni corregir `src/` sin autorización independiente.

## H. Archivos de referencia

- `docs/work/referencias/GUIA_LABORATORIO_QA_RANDOMFATES_WINDOWS_DOCKER.md`: guía original Windows/WSL para **miembros del equipo**, conservada sin modificaciones.
- `docs/work/QA_I2_AUTONOMOUS_CODEX_PROMPT.md`: contrato de ejecución para Codex.
- `docs/work/QA_I2_SERVER_HANDOFF.md`: este documento; el código actual sigue teniendo prioridad para describir funcionalidad.
