# RandomFates — I2: informe de ambiente

## Preflight observado

| Elemento | Valor |
|---|---|
| Host | KDE neon/Linux remoto |
| Node/npm | `v20.20.2` / `10.8.2` |
| Docker/Compose | `29.1.3` / `2.40.3` |
| Backend rama/HEAD inicial | `qa/lab-server` / `e020cd6082a4bcf7d8f57766e15e7b324c860394` |
| Frontend rama/HEAD | `main` / `bd6e7931b03004384ae14fd6116dabe46f766d80` |
| Prisma resuelto tras lock | CLI/client `7.8.0` |
| PostgreSQL I2 | 16-alpine, healthy |

`nvm current` no estuvo disponible en el shell no interactivo, pero `node -v` confirmó el runtime esperado.

## Preservación

Los recursos históricos `randomfates-postgres`, `randomfates-mailpit` y `randomfates-adminer` siguieron activos y etiquetados con proyecto `infra`. No se reiniciaron, detuvieron ni consultaron sus datos. No se leyó su `.env`.

I2 usa `randomfates-i2-postgres`, proyecto `randomfates-i2`, volumen `randomfates_i2_pgdata` y puerto loopback 55432. `.env.i2` tiene modo 600, está ignorado localmente y sus valores no se imprimen.

R1 valida el archivo sintético con whitelist, formato, propietario, modo, claves únicas y valores esperados; el runner lo carga línea por línea sin `source` ni `eval`. Antes de `compose up` verifica cualquier contenedor/volumen preexistente (nombre, proyecto, servicio, etiquetas, imagen/ID, puerto y mount). Un lock `flock` impide ejecuciones concurrentes y los traps registran salida/señal, limpian fixtures y sellan el estado. `SIGKILL`/caída de host no ejecutan traps; la siguiente invocación registra el estado inicial y hace recuperación protegida.

## Prisma y Node

La instalación exacta de Supertest hizo que `npm ci`/lock resolviera Prisma 7.8.0, que ya era la versión fijada en el lockfile de I1. `@prisma/streams-local@0.1.2` declara Node >=22 y genera `EBADENGINE`, pero bajo Node 20 pasaron `prisma validate`, `prisma generate`, `migrate deploy`, type-checks y la suite. No se cambió el runtime ni se actualizaron dependencias productivas.

## Estado final I2

- Contenedor I2: healthy y disponible para auditoría independiente.
- Esquema: migración aplicada; fixtures borrados; 16 tablas de dominio y `_prisma_migrations` presentes.
- PayPal: mock; Resend/Mailpit/Live: no usados.
- No se expuso ningún servicio en `0.0.0.0`.
- Manifiestos históricos verificados: I1-A 8/8 artefactos OK; I1-B 42/42 artefactos OK.
- Plan baseline e incoming conservan el mismo SHA-256 `0bbee1f7e952fba4ee705f9331d055d3ef759d036f5c592400196a456bc841e2`.

Evidencia canónica: `reports/backend/integration/runs/2026-11-26-i2-formal-02/`.

