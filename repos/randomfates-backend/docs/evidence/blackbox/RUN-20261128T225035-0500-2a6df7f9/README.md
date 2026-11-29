# Corrida controlada BB-API

Identificador: `RUN-20261128T225035-0500-2a6df7f9`. CLI 4.4.0, entorno `BB-API - Lectura local`, URL `http://127.0.0.1:13000/v1`.

Inicio: 2026-11-28T22:50:35.8775632-05:00. Fin de consolidación: 2026-11-28T22:53:47.695349-05:00. Hora de Lima (UTC-05:00).

**3 PASS, 0 FAIL, 14 BLOCKED y 8 NOT_EXECUTED.** Se enviaron únicamente tres GET, cada uno mediante una invocación de archivo individual. No se ejecutó la raíz, las solicitudes originales ni BB-API-018 a 025.

| Caso | HTTP | Aserciones | Tests | Respuesta | Salida CLI |
|---|---:|---:|---:|---:|---:|
| BB-API-001 | 200 | 3/3 PASS | 4/4 PASS | 17 ms | 0 |
| BB-API-002 | 401 | 3/3 PASS | 3/3 PASS | 25 ms | 0 |
| BB-API-003 | 401 | 3/3 PASS | 3/3 PASS | 18 ms | 0 |

BB-API-001 devolvió `success=true` y `data.status="ok"`. El Test existente comprueba status string no vacío; el valor exacto `ok` se confirmó adicionalmente sobre la respuesta real de `results.json` y se registró en `BB-API-001/summary.json`. No se modificaron expectativas ni Tests. Los dos 401 son resultados esperados para ausencia de token y token de formato inválido, respectivamente.

Pasaron 9 aserciones declarativas y 10 Tests de Bruno; los JUnit contienen 19 comprobaciones en total. No se obtuvieron fallos funcionales en estos tres escenarios. Esto no demuestra conformidad de los 22 casos pendientes ni de las demás operaciones.

## Reportes y reproducción

Cada carpeta `BB-API-001`, `BB-API-002` y `BB-API-003` contiene `results.json`, `results.xml` (JUnit), `results.html`, `console.txt`, `command.json`, `execution.json` y `summary.json`. `command.json` conserva el ejecutable y argumentos exactos; `execution.json` conserva el código de salida de Bruno, tiempos de proceso y fecha. Los tiempos de respuesta de la tabla proceden del reporte, no del tiempo de arranque del proceso.

Se usó `--env-var bbRunCase=<ID>` temporalmente para cada caso y `--env-var baseUrl=http://127.0.0.1:13000/v1`. No se guardaron autorizaciones en YAML. Se conservan `cli-version.txt` y la ayuda real `cli-run-help.txt`. Para repetir, crear otro directorio nuevo y reutilizar los argumentos del `command.json`, cambiando exclusivamente las rutas de los tres reportes al nuevo directorio; nunca reutilizar rutas históricas ni ejecutar `bru run` sin archivo.

Los reportes omiten todos los headers. 002/003 también omiten cuerpos. Solo 001 conserva su respuesta pública de Health para evidenciar status=ok. No se suministraron tokens reales ni credenciales. La cadena inválida preexistente de 003 no aparece en los reportes JSON/XML/HTML. No se consultaron los secretos de Desktop.

## Compatibilidad y calidad de evidencia

`CLI-WARN-001`: los tres procesos emitieron `toBrunoAuth failed: Unsupported auth type` al cargar YAML. La lectura del código instalado de `@usebruno/filestore/src/formats/yml/common/auth.ts` confirmó que `toBrunoAuth` inicializa `mode: none` y no incluye un case explícito para `auth.type: none`, por lo que avisa y conserva ese modo. `@usebruno/cli/src/runner/prepare-request.js` solo hereda bearer cuando mode es inherit y solo agrega bearer propio cuando mode es bearer. La carga puede inspeccionar otros archivos de la colección, pero el resumen de cada proceso demuestra una única solicitud ejecutada. Se informó al usuario antes de continuar; no se cambiaron YAML ni se ocultó stderr. PowerShell presenta la primera línea de stderr como NativeCommandError; el código real de cada CLI fue 0.

`CLI-REPORT-002`: el campo `response.url` de los JSON omite el puerto 13000; `request.url` y `command.json` contienen la URL de destino completa. Es una discrepancia de metadatos del reporte; no hay evidencia de redirección ni motivo para atribuirla al backend. Usar `request.url` para documentar el destino. No se alteraron los reportes nativos.

## Pendientes y alcance

004 a 017 figuran BLOCKED porque no se suministraron credenciales/fixtures verificables para esta corrida; no fueron enviados ni evaluados. Los motivos específicos están en `matriz-resultados.csv` y `summary.json`. No se sustituyeron tokens válidos por inventados ni hashes existentes por aleatorios. 018 a 025 figuran NOT_EXECUTED por exclusión expresa: requieren QA aislado y autorización separada.

## Archivos y trazabilidad

Se preservan `matriz-antes.csv` (estado previo) y `matriz-resultados.csv` (snapshot inmutable de esta corrida). La matriz vigente `../../matriz-caja-negra.csv` se actualizó con resultados, motivos de bloqueo y rutas de evidencia. Las fichas de diseño y YAML conservan su estado inicial de diseño; para estado de ejecución consultar la matriz y esta corrida.

Se verificaron sin cambios los 88 YAML existentes al inicio, incluidos los 58 originales comparados con la referencia previa. No se modificó ningún YAML, backend, frontend, dato de fixture ni base de datos mediante operaciones de escritura. No se instalaron dependencias ni se crearon commits. No se generaron capturas; las evidencias son los reportes reales de CLI.
