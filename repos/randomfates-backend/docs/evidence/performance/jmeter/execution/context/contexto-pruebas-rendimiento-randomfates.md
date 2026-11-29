# Pruebas de rendimiento con JMeter — RandomFates

Documento de contexto para quien arme el informe final. Resume qué se probó, cómo, con qué parámetros, qué archivos hay y cómo leerlos.

> Los puntos marcados **COMPLETAR** son datos que hay que rellenar desde los CSV, los dashboards o la base de datos antes de entregar.

---

## 1. Objetivo y alcance

- **Tarea del plan:** TP-10, preparar y ejecutar una prueba de carga/estrés controlada, registrar métricas y cuellos de botella. Entregable: *Reporte de rendimiento* (APF2).
- **Escenarios cubiertos:**
  - **PERF-01:** carga controlada de la API (lecturas) con subida por escalones.
  - **PERF-02:** ejecución de sorteos bajo carga, con un sorteo independiente por solicitud.
- **Criterio relacionado:** CR-07 (sin caída sostenida ni corrupción de datos). La parte de 200 ms es de tiempo real (WebSockets, RT-02, no implementado), así que se marca **No aplicable**.
- **Fuera de alcance:** producción, infraestructura de terceros, PayPal y envío real de correos. Solo se probó en entorno **local y aislado**.

## 2. Entorno de prueba

| Elemento | Valor |
|---|---|
| Sistema operativo | Windows (equipo personal) |
| Backend | Express 5 + TypeScript, compilado y arrancado con `npm start` (`node dist/server.js`), puerto 3000, prefijo `/v1` |
| Base de datos | PostgreSQL vía Prisma, local en Docker: contenedor `randomfates-postgres`, base `randomfates_dev`, puerto 5432 |
| Herramienta | Apache JMeter 5.6.3, ejecución en modo consola (`-n`) |
| Frontend | Apagado durante las mediciones, para no consumir recursos |
| Commit del backend | **COMPLETAR** |
| Fecha de las corridas | 26/11/2026 (hora de Lima, UTC-5) |

**Limitación importante:** JMeter, el backend y la base de datos comparten la misma máquina. Los resultados son **relativos** a ese equipo y sirven para comparar escalones y ubicar el punto de saturación, no como cifras absolutas de producción.

## 3. Diseño de la prueba (cómo está construido el plan)

Archivo: `randomfates-perf.jmx`. Tiene cuatro grupos de hilos. Cada uno solo corre si se le pasa su propiedad (`-Jrun_tgXX=true`).

| Grupo | Propiedad | Qué hace |
|---|---|---|
| TG-00 Baseline | `run_tg00` | 1 hilo, 60 s, sin pausas: flujo de lectura. Es la referencia del mejor caso. |
| TG-01 PERF-01 | `run_tg01` | Cada hilo registra su usuario una vez, prepara 1 sorteo (participantes, premio, publicación, ejecución) y repite lecturas: `health`, `health/db`, listar sorteos, listar participantes, vista pública, resultado público. |
| TG-02 PERF-02 | `run_tg02` | Cada hilo registra su usuario una vez y hace hasta 3 iteraciones: crear sorteo, crear participantes uno a uno, crear premio, publicar, ejecutar, consultar ejecución y consultar resultado. |
| TG-03 | `run_tg03` | Opcional: concurrencia sobre un mismo sorteo (3 a 5 ejecuciones simultáneas) para revisar el control de ejecución única (EXE-03). |

### Decisiones de diseño que explican el plan

1. **No se usa `/auth/login`.** Tiene rate limit (10 intentos/15 min por IP) y todo sale de la misma IP. Se usa `POST /v1/auth/register`, que devuelve el token directamente y no tiene rate limit.
2. **Un usuario nuevo por hilo** (`perf-<uuid>@example.test`, contraseña de prueba). El registro usa bcrypt, así que es una operación costosa a propósito; se hace una sola vez por hilo.
3. **Límites del plan Free** que condicionan el diseño: máximo 3 sorteos por usuario, 25 participantes por sorteo, sin carga por lotes. Por eso PERF-02 hace como máximo 3 iteraciones por hilo y crea los participantes uno a uno.
4. **Un sorteo ejecutado queda `FINISHED` y no se reutiliza.** Cada iteración crea un sorteo nuevo.
5. **Validaciones en cada paso:** código HTTP esperado, `success=true` y, en la ejecución, `status=SUCCESS` con hash de verificación presente; el hash del resultado debe coincidir con el de la ejecución.

## 4. Cómo se ejecutó

Corridas con scripts de PowerShell que lanzan JMeter en consola y generan CSV crudo (`.jtl`) y dashboard HTML:

```powershell
& <ruta-a-jmeter>\bin\jmeter.bat -n -t randomfates-perf.jmx `
  -Jrun_tg01=true -Jthreads=10 -Jrampup=30 -Jduration=150 -Jthink=200 `
  -l resultados\perf01-10h.jtl -e -o resultados\reporte-perf01-10h
```

Parámetros comunes: `think=200` (pausa aleatoria de 0 a 200 ms entre peticiones; en el baseline es 0).

### Corridas realizadas (26/11/2026, hora de Lima)

| Corrida | Grupo | Hilos | Rampa (s) | Duración | Vueltas | Inicio |
|---|---|---|---|---|---|---|
| baseline | TG-00 | 1 | – | 60 s | – | 21:13:40 |
| perf01-5h | TG-01 | 5 | 30 | 150 s | – | 21:15:02 |
| perf01-10h | TG-01 | 10 | 30 | 150 s | – | 21:18:41 |
| perf01-25h | TG-01 | 25 | 30 | 150 s | – | 21:21:59 |
| perf01-50h | TG-01 | 50 | 30 | 150 s | – | 21:27:08 |
| perf02-10h | TG-02 | 10 | 3 | ~14 s | 3 | 23:42:02 |
| perf02-25h | TG-02 | 25 | 5 | ~21 s | 3 | 23:43:11 |
| perf02-50h | TG-02 | 50 | 10 | ~43 s | 3 | 23:43:54 |

PERF-02 usa 10 participantes por sorteo. Las corridas son cortas porque cada hilo solo puede hacer 3 sorteos con una cuenta Free.

**COMPLETAR:** si se reinició el backend entre corridas y en cuáles (anotar también en la hoja de control).

## 5. Archivos entregados

```
resultados/
  <corrida>.jtl                 CSV crudo, una fila por petición (uno por corrida)
  reporte-<corrida>/index.html  dashboard HTML de JMeter
  resumen-por-corrida.csv       filas, hilos, duración y errores por corrida
  resumen-por-label.csv         muestras, errores, promedio, p95 y máximo por petición
  capturas/                     recursos (CPU/RAM), dashboards y resultado del SQL
  descartados/                  corridas inválidas (no usar)
randomfates-perf.jmx            plan de JMeter
correr-todo.ps1, correr-perf02.ps1   scripts de ejecución
verificacion-integridad.sql     consultas de integridad (solo SELECT)
```

## 6. Cómo leer los CSV (importante)

1. **Dos tipos de filas.** En los `.jtl` hay filas de peticiones sueltas (`Create raffle`, `Execute raffle`, ...) y filas de transacciones (`Read flow transaction`, `PERF-02 create and execute one raffle`, `Register user transaction`). **No sumes todo junto**, porque cuenta cada petición dos veces. Analiza por `label` y trata la transacción como la métrica de "flujo completo".
2. **Registro lento.** `Register unique test user` es lento por bcrypt. No lo mezcles con el análisis de las demás peticiones.
3. **Columnas útiles:** `label`, `elapsed` (ms), `success`, `responseCode`, `threadName`, `timeStamp`.
4. **La línea `summary =` de la consola no sirve** para validar: solo cuenta las preparaciones por hilo. La fuente de verdad es el `.jtl` y el dashboard.
5. **Los `StackOverflowError` en la consola** pertenecen a los grupos *inactivos* (no activados con `-Jrun_tgXX`). Mueren al instante y no afectan a las mediciones. No son errores de la API.
6. Los percentiles de `resumen-por-label.csv` se calcularon por rango (p95 = valor en la posición 95 %). El dashboard de JMeter puede dar diferencias mínimas.
7. Cada iteración de PERF-02 completa deja 17 filas por hilo con 10 participantes, más 2 del registro (≈ 53 filas por hilo con 3 vueltas).

## 7. Resultados

### 7.1 Baseline y PERF-01 (0 errores en todas las corridas)

| Corrida | Filas | Duración (s) | Filas/s aprox. | Errores |
|---|---|---|---|---|
| baseline (1 hilo) | 13,766 | 60 | ≈ 229 | 0 |
| perf01-5h | 7,611 | 150 | ≈ 51 | 0 |
| perf01-10h | 14,879 | 150 | ≈ 99 | 0 |
| perf01-25h | 36,069 | 150 | ≈ 240 | 0 |
| perf01-50h | 32,998 | 150.1 | ≈ 220 | 0 |

**Lectura:** el volumen procesado crece casi linealmente hasta 25 hilos (≈ 10 filas/s por hilo) y **se estanca o baja con 50 hilos**, lo que indica que el techo de este entorno está entre 25 y 50 hilos. Las filas incluyen peticiones y transacciones, así que para el throughput real de flujos conviene usar las filas `Read flow transaction`.

Con 5 hilos las peticiones individuales tardaron entre 0 y 15 ms y el flujo completo entre 30 y 50 ms, con picos aislados de hasta 412 ms.

**p95 (ms) por petición en PERF-01:**

| Petición | 5 hilos | 10 hilos | 25 hilos | 50 hilos |
|---|---:|---:|---:|---:|
| Read API health | 2 | 2 | 5 | 59 |
| Read database health | 5 | 6 | 11 | 224 |
| List raffles | 10 | 12 | 21 | 370 |
| List raffle participants | 10 | 11 | 21 | 351 |
| Read public raffle | 8 | 10 | 18 | 353 |
| Read public result by hash | 11 | 13 | 26 | 506 |

Sí: el p95 de 50 hilos sube frente al de 25 en todas las peticiones; por ejemplo, `Read database health` pasa de 11 a 224 ms y `Read public result by hash` de 26 a 506 ms.

### 7.2 PERF-02

Corridas completadas en 14, 21 y 43 s con 10, 25 y 50 hilos. En `perf02-10h` el filtro de errores no devolvió filas (0 errores).

| Corrida | Filas | Filas/hilo | Errores | `Execute raffle`: muestras | p95 (ms) | máx (ms) |
|---|---|---|---|---|---|---|
| perf02-10h | 530 | 53 | 0 | 30 | 650 | 671 |
| perf02-25h | 1,325 | 53 | 0 | 75 | 1,097 | 1,122 |
| perf02-50h | 2,650 | 53 | 0 | 150 | 2,805 | 2,961 |

La métrica central es cuánto sube el p95 de `Execute raffle` al pasar de 10 a 50 hilos.

### 7.3 Integridad de datos (PERF-02)

Se compararon los JTL con PostgreSQL local (`randomfates_dev`) en el contenedor
`randomfates-postgres`. La consulta fue de solo lectura y filtró usuarios por
`email LIKE 'perf-%@example.test'`; las ejecuciones se filtraron por
`executions.started_at` dentro de cada ventana UTC, con 10 segundos de margen
antes y después.

| Corrida | Ventana inicio UTC | Ventana fin UTC | Execute OK JTL | Execute fail JTL | SUCCESS BD | Otros estados | SUCCESS sin resultado | Resultados sin hash | Grupos hash duplicado | Huérfanos | Sorteos con >1 SUCCESS | Máx. SUCCESS por usuario | Coincide |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| perf02-10h | 2026-11-27T04:41:53.332Z | 2026-11-27T04:42:26.517Z | 30 | 0 | 30 | 0 | 0 | 0 | 0 | No calculable | 0 | 3 | No calculable |
| perf02-25h | 2026-11-27T04:43:02.224Z | 2026-11-27T04:43:42.408Z | 75 | 0 | 75 | 0 | 0 | 0 | 0 | No calculable | 0 | 3 | No calculable |
| perf02-50h | 2026-11-27T04:43:45.402Z | 2026-11-27T04:44:47.016Z | 150 | 0 | 150 | 0 | 0 | 0 | 0 | No calculable | 0 | 3 | No calculable |

En total, las 255 ejecuciones `SUCCESS` de la base coinciden con las 255
muestras exitosas de `Execute raffle` en JMeter. No hubo ejecuciones en otro
estado, ejecuciones sin resultado, hashes vacíos, grupos de hashes duplicados
ni sorteos con más de una ejecución exitosa dentro del alcance consultado.
Cada usuario tuvo como máximo 3 ejecuciones exitosas.

**Limitación de huérfanos:** el modelo `Result` no tiene `userId`. Si falta la
relación con la ejecución o el sorteo, no se puede atribuir ese resultado a un
usuario `perf-%` ni a una ventana basada en `executions.started_at`. No se
consultaron huérfanos globales ni se asumió que su conteo fuera cero. Por eso
`huerfanos` y `coincide` no son calculables y se dejaron vacíos en el CSV.

Archivos: [CSV de resultados](./resultados/verificacion-integridad-resultado.csv),
[resumen de integridad](./resultados/verificacion-integridad-resumen.md) y
[consulta SQL de solo lectura](./verificacion-integridad.sql).

### 7.4 Recursos del equipo

**COMPLETAR:** capturas de CPU y RAM de `node.exe`, `java.exe` y Postgres a mitad de las corridas altas (50 hilos), y mención del momento de saturación si hubo.

## 8. Hallazgos y observaciones

- **Por confirmar:** consultar `GET /v1/executions/<id mal formado>` (por ejemplo `NOT_FOUND`) devolvió **500** en una corrida inválida. Debería ser 400 o 404. Reproducirlo a mano con un token válido antes de reportarlo.
- **No es un hallazgo:** un 409 que apareció al publicar fue un fallo del script (el bucle de participantes no se repetía en las iteraciones 2 y 3). Se corrigió y esas corridas están en `descartados/`. Comprobado a mano: una misma cuenta puede publicar y ejecutar sorteos seguidos sin problema.

## 9. Umbrales usados (propuestos, pendientes de aprobación)

No vienen del documento técnico, que solo fija una meta de 200 ms para tiempo real. Son una propuesta del equipo y deben validarse con el docente o el Tech Lead:

- Errores < 1 %.
- p95 de lecturas < 500 ms.
- p95 de ejecución de sorteo < 2 s.
- Detener la prueba si los errores superan 5 % sostenido o si la máquina se satura.

## 10. Estructura sugerida para el reporte

1. Objetivo y alcance (TP-10, PERF-01, PERF-02, CR-07).
2. Entorno y limitaciones.
3. Diseño de la prueba y decisiones (secciones 3 y 4 de este documento).
4. Resultados por escenario, con tablas y capturas del dashboard (Statistics, Response Times Over Time, Throughput, Errors).
5. Recursos del equipo y punto de saturación.
6. Verificación de integridad.
7. Hallazgos.
8. Evaluación contra CR-07 y conclusiones.
9. Anexos: `.jmx`, CSV, scripts y SQL.


## Campos COMPLETAR pendientes
- Si se reinició el backend entre corridas y cuáles fueron. (Si se hizo, antes de cada corrida)
- Captura de integridad. `huerfanos` y `coincide` no son calculables con el filtro solicitado, porque `Result` no tiene `userId`.



