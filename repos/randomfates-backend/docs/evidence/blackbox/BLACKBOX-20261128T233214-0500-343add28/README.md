# Corrida controlada Blackbox QA — nueve casos

Corrida: `BLACKBOX-20261128T233214-0500-343add28`. Entorno exclusivo: `http://127.0.0.1:13001/v1`. Bruno CLI **4.4.0**, sandbox safe, solicitudes individuales y secuenciales.

**9 casos previstos, 9 ejecutados, 9 PASS, 0 FAIL y 0 BLOCKED dentro del alcance autorizado.** Pasaron **27 aserciones declarativas y 29 Tests**, equivalentes a 56 comprobaciones JUnit. Los nueve procesos terminaron con código de salida **0**. No se cambiaron expectativas ni se corrigió el producto.

| Caso | HTTP esperado/real | Aserciones | Tests | Respuesta |
|---|---|---|---|---:|
| [BB-API-004](BB-API-004/results.html) | 200 / 200 | 3/3 PASS | 4/4 PASS | 18 ms |
| [BB-API-005](BB-API-005/results.html) | 403 / 403 | 3/3 PASS | 3/3 PASS | 23 ms |
| [BB-API-006](BB-API-006/results.html) | 400 / 400 | 3/3 PASS | 3/3 PASS | 25 ms |
| [BB-API-010](BB-API-010/results.html) | 404 / 404 | 3/3 PASS | 3/3 PASS | 41 ms |
| [BB-API-011](BB-API-011/results.html) | 403 / 403 | 3/3 PASS | 3/3 PASS | 29 ms |
| [BB-API-014](BB-API-014/results.html) | 403 / 403 | 3/3 PASS | 3/3 PASS | 59 ms |
| [BB-API-015](BB-API-015/results.html) | 404 / 404 | 3/3 PASS | 3/3 PASS | 38 ms |
| [BB-API-016](BB-API-016/results.html) | 200 / 200 | 3/3 PASS | 4/4 PASS | 28 ms |
| [BB-API-017](BB-API-017/results.html) | 403 / 403 | 3/3 PASS | 3/3 PASS | 22 ms |

Los 403 de rol/propiedad y el 404 de privacidad son resultados esperados, no fallos. Los tiempos proceden de `responseTime` de Bruno, no del arranque del proceso. No constituyen una prueba de rendimiento.

## Aislamiento y precondiciones

Antes de autenticar se comprobó por SSH a `neon` que el proceso API del puerto 3001 usa la base `randomfates_blackbox` en `127.0.0.1:55434`. La configuración coincide con el contenedor `randomfates-blackbox-postgres`, etiqueta Compose `randomfates-blackbox` y publicación local del puerto 55434. Windows mantiene un proceso SSH escuchando en 13001, cuya configuración de lanzamiento incluye 13001 y 3001 y no 13000. `/health` y `/health/db` dieron HTTP 200 por 13001. El controlador volvió a verificar destino y salud antes del login. Véase [isolation.json](isolation.json).

Se recuperaron exclusivamente los archivos de `/home/emma3tc/lab/randomfates/infra/blackbox`: manifiesto y variables privadas del laboratorio y las credenciales sintéticas necesarias de USER A/ADMIN. Se verificó modo 0600. No se recuperó la contraseña de B ni se autenticó B. La existencia y relación de sus fixtures se basan en la preparación confirmada por el equipo y en la coherencia del manifiesto privado, no en consultas nuevas a la base de datos.

Se contrastaron nombres exactos de variables, tres cuentas distintas, propietarios, sorteo ajeno privado y cadena sorteo–ejecución–resultado. El manifiesto confirma el UUID ausente reservado para 010. No se sustituyeron identificadores por valores aleatorios. El registro público de estas comprobaciones contiene solo booleanos, sin valores privados: [fixture-checks.json](fixture-checks.json).

USER A y ADMIN completaron `POST /auth/login`, recuperación del OTP por el canal privado autorizado, `POST /auth/otp/verify` y `GET /auth/me`. La identidad recibida coincidió con la cuenta preparada; ambos estaban activos y sus roles observados fueron USER y ADMIN. No se fabricaron JWT ni se usaron claves internas para autenticación. ADMIN se autenticó inmediatamente antes de 006; al iniciar ese caso habían transcurrido aproximadamente **0,489 segundos** desde la verificación OTP, dentro de los 15 minutos autorizados. Estados HTTP y fechas están en [summary.json](summary.json), sin credenciales.

## Canal privado, saneamiento y limpieza

El README del laboratorio prescribe `runtime/api.private.log`, local y 0600, como único canal de recuperación OTP. Se leyó únicamente el fragmento generado por cada login y se correlacionó con su cuenta, dentro del proceso controlador. Conforme a ese README, el log se truncó después de cada autenticación y antes de producir evidencia. La comprobación final confirmó que está vacío y conserva 0600. No se utilizaron canales alternativos, claves JWT, OTP inventados ni cambios de MFA.

Los datos recuperados, el entorno JSON externo, stdout/stderr brutos y los reportes nativos brutos se mantuvieron en un directorio temporal bajo LOCALAPPDATA, fuera de OneDrive y del repositorio, con herencia ACL deshabilitada y permisos explícitos para el usuario actual y SYSTEM. No se volcaron secretos a la terminal, conversación ni argumentos de proceso. `--env-var` se usó únicamente para el ID no secreto `bbRunCase`. Las contraseñas se enviaron solo en el cuerpo HTTP de autenticación; el entorno privado suministró los tokens a Bruno mediante `--env-file`.

Los reportes se generaron con `--reporter-skip-all-headers` y `--reporter-skip-body`. Como esos flags no ocultan parámetros de URL, se reemplazaron también las referencias privadas por etiquetas estables, incluidas ambas URLs del reporte de 015. Se aplicó saneamiento a JSON, XML, HTML y stdout/stderr antes de copiarlos al repositorio. Se omitieron correos, contraseñas, OTP, desafíos, tokens, identificadores privados y hash de verificación reales. Los archivos archivados son **copias saneadas de resultados nativos reales**, no capturas ni respuestas fabricadas.

Se validó que el saneamiento mantuviera los veredictos, estados PASS/FAIL de cada aserción/Test y metadatos/conteos de suite JUnit. Los JSON y JUnit archivados se volvieron a analizar. Se comprobaron ausencia de valores sensibles conocidos y patrones JWT; 015 conserva una etiqueta de referencia privada en lugar del hash. Véase [verification.json](verification.json).

El directorio temporal privado se eliminó al finalizar; una comprobación independiente encontró **cero** directorios temporales de esta corrida. Los archivos privados originales del laboratorio permanecen allí con modo 0600; no se exportaron sus valores al repositorio. Su log OTP es la única escritura de limpieza remota efectuada, además de las sesiones/desafíos de autenticación expresamente autorizados. No se escribieron fixtures ni se consultó la base histórica.

## Reportes y trazabilidad

Cada carpeta de caso contiene:

- `results.json`, `results.xml` (JUnit) y `results.html`: resultados nativos saneados.
- `stdout.txt` y `stderr.txt`: salida de CLI saneada, incluidos avisos no fatales.
- `command-sanitized.json`: argumentos reproducibles con rutas privadas sustituidas por etiquetas.
- `summary.json`: ID, fechas con zona Lima, estado, HTTP, duración, aserciones, Tests y salida CLI.

Hay **27 reportes** de los nueve casos. `cli-version.txt` y `cli-run-help.txt` conservan la versión y ayuda reales. No se generaron capturas.

`matriz-antes.csv` conserva el estado anterior a esta actualización; `matriz-resultados.csv` es el snapshot de esta corrida. La matriz vigente se actualizó en `../../matriz-caja-negra.csv`. Los reportes anteriores no fueron sobrescritos. `source-before.json` permite comparar la colección antes de esta fase, e `integrity.json` registra los cambios autorizados. `sha256.json` verifica los archivos saneados archivados.

Las fechas exactas de autenticación y de cada ejecución figuran en los JSON con offset `-05:00`. La fecha JUnit nativa puede usar UTC sin offset explícito; para correlación académica se deben usar las fechas con zona de los resúmenes, conservando el XML nativo saneado sin reescribir su hora.

## Hallazgos y límites

No se observó una divergencia funcional en los nueve escenarios ejecutados. El resultado no prueba conformidad de los casos excluidos ni del conjunto completo de operaciones.

Persisten dos incidencias de herramienta ya observadas en la corrida previa:

- `toBrunoAuth failed: Unsupported auth type`: aviso no fatal del lector YAML para `auth.type: none`. Su modo predeterminado sigue siendo none; no se cambió el caso. Se conserva stderr y todos los procesos terminaron 0.
- `response.url` omite el puerto en los metadatos del reporte. `request.url` confirma el destino 13001 y se usa como evidencia de URL resuelta. No se atribuye esa diferencia al producto ni se alteró el reporte para ocultarla.

Los fixtures se tomaron de la preparación blackbox confirmada y se reconciliaron mediante referencias; no se autenticó B ni se añadió una ronda de validaciones o auditoría. La ausencia de suscripción de A se mantuvo sin ejecutar ninguna operación Billing de escritura; 016 confirmó HTTP 200 y `data:null` con sus Tests existentes.

## Estado de los demás casos

- 001–003 conservan sus tres PASS y evidencias anteriores; no se repitieron.
- 007–009, 012 y 013 continúan BLOCKED por exclusión expresa y ratificación de expectativas pendiente. No se ejecutaron aunque sus fixtures ya estén preparados.
- 018–025 continúan NOT_EXECUTED y requieren autorización separada. No se activaron sus guardas ni se realizaron escrituras de esas solicitudes.

La matriz acumulada queda en **12 PASS, 0 FAIL, 5 BLOCKED y 8 NOT_EXECUTED**. Los 88 YAML existentes, incluidos los 25 casos y 58 originales, permanecen intactos. No se modificaron backend, frontend ni scripts históricos. No se ejecutó la colección raíz, I1/I2/I3, migraciones, instalación de herramientas, commits ni push. Ninguna petición utilizó 13000.

## Reproducción futura

`control.py` conserva el procedimiento ejecutado, sin valores de secretos. Para una nueva fase autorizada debe ubicarse en un **nuevo** directorio de corrida bajo `QA-BB/evidencias`, conservarse allí una nueva referencia de integridad y verificarse nuevamente el aislamiento. No reutilizar las rutas de salida de esta corrida ni ejecutar su controlador sobre esta carpeta histórica. Requiere las herramientas ya instaladas, alias SSH `neon`, túnel 13001 y archivos privados blackbox válidos; no instala dependencias.

El comando esencial de cada caso fue `bru.cmd run <archivo-del-caso> --env-file <JSON-PRIVADO> --env-var bbRunCase=<ID>`, con sandbox safe y reportes brutos bajo almacenamiento temporal restringido. Las etiquetas de `command-sanitized.json` son intencionales: no se pueden sustituir por secretos en argumentos o archivos públicos. Los valores deben recuperarse y autenticarse de nuevo por el mismo canal privado autorizado, y eliminarse al concluir. No repetir esta corrida sin alcance de ejecución vigente.
