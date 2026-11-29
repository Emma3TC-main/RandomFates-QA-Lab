# Pruebas de rendimiento RandomFates

Este plan está pensado para el backend local en `http://localhost:3000/v1` y
una base PostgreSQL de QA aislada. No lo apuntes a producción ni a datos reales.

## Preparación de PostgreSQL y backend

Desde PowerShell, inicia Docker Desktop y la base QA del contenedor definido en
`C:\RandomFatesQA\infra\docker-compose.qa.yml`:

```powershell
docker compose -f C:\RandomFatesQA\infra\docker-compose.qa.yml up -d postgres
docker inspect --format 'PostgreSQL: {{.State.Status}} / {{.State.Health.Status}}' randomfates-postgres
```

El contenedor configurado para estas pruebas es `randomfates-postgres`, expuesto
solo en `127.0.0.1:5432`. El backend compilado usa el `.env` de
`C:\RandomFatesQA\repos\randomfates-backend`:

```powershell
Set-Location C:\RandomFatesQA\repos\randomfates-backend
npm run build
npm start
```

Si solo quieres reiniciar el backend sin recompilar, usa `npm start` desde esa
misma carpeta. Deja la terminal de `npm start` abierta y verifica desde otra:

```powershell
Invoke-RestMethod http://localhost:3000/v1/health
Invoke-RestMethod http://localhost:3000/v1/health/db
```

Las comprobaciones anteriores deben devolver `success=true` y los estados
`status=ok` y `database=ok`.

## Requisitos

En PowerShell, desde esta carpeta:

```powershell
java -version
jmeter -v
```

Si `jmeter` no está en `PATH`, usa la ruta completa a `jmeter.bat` o agrega el
directorio `bin` de Apache JMeter a `PATH`. El backend debe estar iniciado y
`GET http://localhost:3000/v1/health/db` debe responder correctamente antes de
la prueba.

## Grupos y parámetros

Los grupos se seleccionan con propiedades, y quedan inactivos si no se elige
ninguno:

- `run_tg00=true`: baseline de lecturas, 1 hilo y 60 segundos.
- `run_tg01=true`: PERF-01; preparación por hilo y lecturas hasta `duration`.
- `run_tg02=true`: PERF-02; registro una vez por hilo y hasta 3 sorteos por hilo.
- `run_tg03=true`: opcional; crea un sorteo compartido y sincroniza 3-5 ejecuciones.

Propiedades del plan: `host=localhost`, `port=3000`, `threads=5`, `rampup=30`,
`duration=120` segundos, `loops=3`, `participantes=10` y `think=200` ms.
`think` es el rango máximo del Uniform Random Timer (retardo uniforme de 0 a
ese valor); baseline usa 0. El JMX limita `loops` a 1-3 y `participantes` a
1-25, conforme a los límites del plan Free. Cada grupo crea cuentas y sorteos
nuevos; deja PostgreSQL de QA en un estado limpio o usa un conjunto de datos
desechable.

El plan no incluye listeners pesados. Los resultados JTL y el reporte HTML se
generan fuera del plan.

Para estas pruebas hay dos scripts disponibles:

- `correr-perf02.ps1`: ejecuta las corridas PERF-02 realizadas de 10, 25 y 50
  hilos y escribe los resultados bajo `resultados\`.
- `correr-todo.ps1`: conserva el conjunto completo anterior de corridas y puede
  generar 8 ejecuciones, incluido baseline y PERF-01. Revisa su contenido antes
  de usarlo: las listas o parámetros de corridas pueden estar desactualizados.

Los resultados activos de PERF-02 están bajo `resultados\`:

```text
perf02-10h.jtl
perf02-25h.jtl
perf02-50h.jtl
verificacion-integridad-resultado.csv
verificacion-integridad-resumen.md
```

## Ejecución no GUI

Ejecuta cada grupo por separado, desde `performance`. Ajusta parámetros solo
para el entorno local:

```powershell
jmeter -n -t .\randomfates-perf.jmx -l .\resultados-tg00.jtl -e -o .\reporte-tg00 -Jhost=localhost -Jport=3000 -Jrun_tg00=true -Jthink=0

jmeter -n -t .\randomfates-perf.jmx -l .\resultados-tg01.jtl -e -o .\reporte-tg01 -Jhost=localhost -Jport=3000 -Jrun_tg01=true -Jthreads=5 -Jrampup=30 -Jduration=120 -Jthink=200

jmeter -n -t .\randomfates-perf.jmx -l .\resultados-tg02.jtl -e -o .\reporte-tg02 -Jhost=localhost -Jport=3000 -Jrun_tg02=true -Jthreads=5 -Jrampup=30 -Jloops=3 -Jparticipantes=10 -Jthink=200
```

El grupo opcional TG-03 ejecuta un sorteo compartido desde un `setUp Thread
Group` y sincroniza los POST de ejecución. Limita la concurrencia a 3-5 hilos:

```powershell
jmeter -n -t .\randomfates-perf.jmx -l .\resultados-tg03.jtl -e -o .\reporte-tg03 -Jhost=localhost -Jport=3000 -Jrun_tg03=true -Jconcurrency=5
```

Si el reporte HTML ya existe, JMeter no lo sobrescribe. Para limpiar solo los
resultados generados por estas pruebas, revisa primero la carpeta actual:

```powershell
Get-ChildItem . -Force
Remove-Item .\resultados-tg00.jtl, .\resultados-tg01.jtl, .\resultados-tg02.jtl, .\resultados-tg03.jtl -Force -ErrorAction SilentlyContinue
Remove-Item .\reporte-tg00, .\reporte-tg01, .\reporte-tg02, .\reporte-tg03 -Recurse -Force -ErrorAction SilentlyContinue
```

No ejecutes la limpieza desde otra carpeta ni cambies esos nombres para apuntar
a datos que quieras conservar.

## Integridad de datos y configuración local

Ejecuta las consultas de [verificacion-integridad.sql](./verificacion-integridad.sql)
contra la base QA después de las corridas PERF-02. El SQL es de solo lectura y
usa el contenedor local directamente:

```powershell
Get-Content .\verificacion-integridad.sql -Raw |
  docker exec -i randomfates-postgres psql `
    -U randomfates `
    -d randomfates_dev `
    -X `
    -v ON_ERROR_STOP=1
```

No pases `DATABASE_URL` ni muestres contraseñas en la terminal o en archivos de
evidencia. Los resultados de esta verificación ya generados están en
`resultados\verificacion-integridad-resultado.csv` y
`resultados\verificacion-integridad-resumen.md`.

Para configuración de `.env`, reinicio de servicios y modo compilado, consulta
[NOTA-entorno-local.md](./NOTA-entorno-local.md).
