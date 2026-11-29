# Nota de entorno local

Usa únicamente una instancia aislada de PostgreSQL para QA. No copies credenciales
ni valores del `.env` de producción a este plan, JMX, logs o reporte.

## Variables sugeridas para la corrida

- `DATABASE_URL`: conexión local/de QA y datos desechables.
- `PORT=3000` y `API_PREFIX=/v1`: deben corresponder al destino por defecto
  configurado en el plan JMeter.
- `JWT_EXPIRES_IN=1h`: opcional para que el access token de cada hilo no expire
  durante pruebas más largas; el valor de código por defecto es `15m`.
- `NODE_ENV=development`: apropiado para el entorno local.
- `FORCE_REAL_EMAIL_IN_DEV=false`: evita forzar envío real de correo en dev.
- `BCRYPT_SALT_ROUNDS`: déjalo con el valor normal para medir el coste real de
  registro; solo considera bajarlo si la corrida busca aislar la carga de API
  y deja constancia del cambio. No uses ese ajuste en producción.

Configuración confirmada para la corrida local:

- PostgreSQL: contenedor Docker `randomfates-postgres`, base `randomfates_dev`,
  puerto `127.0.0.1:5432`.
- Backend compilado: `node dist/server.js` en `http://localhost:3000/v1`.
- `JWT_EXPIRES_IN=1h` se usó para evitar que los tokens expiren durante las
  corridas.

No uses valores secretos reales en archivos de rendimiento. La ruta de registro
genera sus propios correos únicos y no necesita `/auth/login`.

## Levantar y detener los servicios

Levanta Docker Desktop y la base aislada:

```powershell
docker compose -f C:\RandomFatesQA\infra\docker-compose.qa.yml up -d postgres
docker inspect --format '{{.State.Health.Status}}' randomfates-postgres
```

Compila y levanta el backend desde su carpeta:

```powershell
Set-Location C:\RandomFatesQA\repos\randomfates-backend
npm run build
npm start
```

Para apagar el backend, presiona `Ctrl+C` en la terminal que ejecuta `npm start`
o detén el proceso `node` que muestre el comando explícito del puerto 3000:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen |
  ForEach-Object {
    Get-CimInstance Win32_Process -Filter ("ProcessId = " + $_.OwningProcess)
  } |
  Select-Object ProcessId, Name, CommandLine
```

No detengas ni elimines el contenedor PostgreSQL si quieres conservar los datos
de las corridas. Para detenerlo al terminar completamente:

```powershell
docker compose -f C:\RandomFatesQA\infra\docker-compose.qa.yml stop postgres
```

## Backend compilado

Según los scripts del `package.json` del backend:

- `npm run dev` inicia `ts-node-dev --respawn --transpile-only src/server.ts`.
- `npm run build` ejecuta `prisma generate && tsc`.
- `npm start` ejecuta `node dist/server.js`.

Para medir el backend compilado, desde `repos\randomfates-backend` ejecuta:

```powershell
npm run build
if ($LASTEXITCODE -ne 0) { throw "Falló npm run build" }
npm start
```

Mantén la misma configuración local de puerto, prefijo y base de datos que
utiliza el plan. `npm start` es un proceso en primer plano; deténlo con `Ctrl+C`
al terminar la prueba.
