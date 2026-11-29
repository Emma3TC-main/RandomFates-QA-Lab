# Evidencias gráficas reales — RandomFates Blackbox QA

Se obtuvieron **12 PNG auténticos organizados en 10 figuras**: una figura de configuración y nueve casos reproducidos en Bruno Desktop. Health y usuario autenticado tienen dos vistas complementarias de la misma respuesta, JSON y resultados de Tests. No son imágenes generadas ni pantallas reconstruidas a partir de reportes.

Corrida: `GUI-BLACKBOX-20261128T234355-0500-3ba79905`. La preparación comenzó el 28 de noviembre de 2026 y la intervención concluyó el 29 de noviembre, hora de Lima (UTC-05:00).

## Entrega para el informe

- [Índice académico con títulos, pies de figura y enlaces a cada PNG](GUI_EVIDENCIAS_INDICE.md).
- [CSV de trazabilidad GUI ↔ BB-API ↔ reportes CLI](GUI_EJECUCION_RESULTADOS.csv).
- [Resultados GUI y metadatos de captura](observations.json).
- `capturas/`: doce imágenes PNG, resolución original **1920 × 1048**, abiertas y revisadas visualmente.
- `SHA256SUMS.txt`: hashes de los PNG archivados; los hashes acompañan las imágenes, no las sustituyen.
- `integrity.json`, `cleanup.json` y `privacy-verification.json`: preservación, limpieza y revisión de privacidad.

## Resultados de esta reproducción GUI

| Figura GUI | Caso | HTTP esperado / observado | Tests aprobados | Asserts aprobados | Duración GUI |
|---|---|---|---:|---:|---:|
| GUI-00 | Configuración | No aplica; sin Send para esta figura | — | — | — |
| GUI-01 | BB-API-001 | 200 / 200 | 4/4 | 3/3 | 11 ms |
| GUI-02 | BB-API-002 | 401 / 401 | 3/3 | 3/3 | 8 ms |
| GUI-03 | BB-API-004 | 200 / 200 | 4/4 | 3/3 | 30 ms |
| GUI-04 | BB-API-005 | 403 / 403 | 3/3 | 3/3 | 9 ms |
| GUI-05 | BB-API-006 | 400 / 400 | 3/3 | 3/3 | 8 ms |
| GUI-06 | BB-API-011 | 403 / 403 | 3/3 | 3/3 | 33 ms |
| GUI-07 | BB-API-014 | 403 / 403 | 3/3 | 3/3 | 45 ms |
| GUI-08 | BB-API-015 | 404 / 404 | 3/3 | 3/3 | 17 ms |
| GUI-09 | BB-API-016 | 200 / 200 | 4/4 | 3/3 | 49 ms |

**9 PASS gráficos, 0 FAIL y 0 BLOCKED finales** en los nueve casos seleccionados. Se observaron **30 Tests y 27 aserciones aprobados**, 57 comprobaciones nativas en total. La pestaña Tests de Response muestra ambos grupos y sus contadores; no se confundió su badge combinado con el número de Tests JavaScript.

Los 401/403/404 corresponden a las expectativas negativas definidas en sus YAML. En 006, `id=no-es-uuid` y HTTP 400 documentan validación de entrada con ADMIN autenticado; no se describen como una operación administrativa exitosa. Los Tests se conservaron intactos.

No hubo divergencia funcional con los resultados CLI de referencia para estos casos. Los tiempos son los mostrados por Desktop y no son una evaluación de rendimiento. La fecha inicial local de Send de Health no se registró: el CSV conserva la fecha de observación de su captura y `observations.json` recoge el timestamp visible del JSON real. No se inventó una hora de inicio.

## Ventana, interacción y procedencia de las imágenes

Se identificó primero la ventana existente: PID **18124**, HWND **67350**, título **Bruno**. Su árbol inicial de Windows UI Automation no exponía los controles de solicitudes. La instancia usada efectivamente en todas las figuras fue una instancia real del mismo Bruno **4.4.0**, con perfil temporal aislado:

- **PID 18404**.
- **HWND 2163990**, hexadecimal `0x210516`.
- **Título: Bruno**.
- Ejecutable instalado: `Bruno.exe`; no se instaló software.

La instancia temporal se lanzó con `--user-data-dir` bajo almacenamiento local protegido, accesibilidad habilitada y control de su renderer exclusivamente por loopback `127.0.0.1:9537`. Se confirmó que su perfil escribía sus propios archivos antes de introducir sesiones. Una primera opción de perfil solo aplicaba en modo de desarrollo de Electron y no se usó para credenciales. También hubo que retirar `ELECTRON_RUN_AS_NODE` del entorno del proceso hijo para iniciar Desktop real; no se cambió esa variable globalmente.

Se emplearon Windows UI Automation y Win32 para localizar ventanas y el selector nativo de carpetas. Donde su patrón Invoke no estaba disponible, se pulsó por coordenadas comprobadas contra el HWND/PID del diálogo. Los controles web reales de Bruno se operaron mediante eventos de entrada del protocolo local del renderer: selección de colección, entorno y caso, **Send**, pestañas Response/Tests y hover del tooltip de `baseUrl`. No se insertaron respuestas ni resultados mediante JavaScript, ni se invocó la campaña CLI.

Cada captura se obtuvo de los píxeles reales del escritorio mediante `PIL.ImageGrab` y las APIs de Windows, verificando previamente que la ventana principal del PID privado era la activa. No se utilizó captura de una página HTML de resultados ni un generador de imágenes. Las únicas modificaciones de imagen fueron rectángulos negros opacos sobre datos que no debían archivarse; no se superpusieron códigos HTTP, textos de aprobación ni contadores.

El tooltip nativo de `baseUrl` en las vistas de Tests muestra `http://127.0.0.1:13001/v1`. Se preservan método, endpoint con variables, HTTP real, duración y resultados. En GUI-00 se abrió el menú nativo de entorno para que su nombre completo y la selección fueran legibles.

## Colección, entorno y autenticación

Se utilizó una copia privada byte a byte del marcador de colección y de los 25 casos con sus carpetas: **29 YAML de origen**, verificados antes de eliminarlos. La colección mantuvo el nombre RandomFates Backend API y la organización BB-API, 01-Lectura y 02-QA-aislado. No se añadieron 46 solicitudes ni se rediseñó la suite. La copia, el perfil y los entornos temporales se encontraban fuera de OneDrive y del repositorio, bajo LOCALAPPDATA con ACL sin herencia y permisos para el usuario y SYSTEM.

Los entornos eran YAML nativos de Desktop, separados por ID y con `bbRunCase` correspondiente. Sus valores temporales se protegieron mediante esa ACL y se eliminaron al finalizar; no se trató un JSON CLI como almacén seguro de Desktop ni se guardaron secretos en YAML versionables. No se abrió el editor de valores secretos para tomar capturas. El perfil privado también contenía el historial/cache de estas respuestas y fue retirado completo.

Se comprobó brevemente `/health` por 13001, HTTP 200. No se volvió a auditar la infraestructura ni se usó 13000 para peticiones de esta fase. Credenciales y referencias se recuperaron exclusivamente de los archivos privados blackbox previamente autorizados. USER A y ADMIN completaron login, OTP por `runtime/api.private.log` y `/auth/me`, con roles y cuentas confirmados. Se reutilizaron únicamente funciones de recuperación/autenticación del controlador anterior; **no se llamó a sus métodos de ejecución CLI**.

ADMIN se renovó justo antes de la ejecución efectiva de 006; su antigüedad de MFA al iniciar el caso fue aproximadamente **2,831 segundos**, menor que 15 minutos. Hubo una autenticación ADMIN anterior que no llegó a ejecutar 006 por la dificultad de navegación indicada abajo. Estas autenticaciones se registran sin valores en `observations.json`. No se fabricaron JWT, se modificaron roles o contraseñas, ni se prepararon nuevos fixtures.

## Privacidad y limpieza

Las capturas brutas y datos recuperados se conservaron únicamente en el directorio privado temporal. Antes de archivar se revisaron las copias redactadas. Se ocultaron el ID y correo sintéticos en el JSON de USER A y la referencia innecesaria del directorio privado en GUI-00. El hash de resultado no aparece en GUI-08: la interfaz muestra `{{bbPrivateResultHash}}`, su nombre de variable, no el valor.

No se muestran contraseñas, OTP, JWT, challengeToken, accessToken, refreshToken ni cabeceras Authorization resueltas en los PNG archivados. Se usaron detección de valores privados y rangos de texto visibles para determinar las áreas opacas, además de revisión visual de las doce imágenes. Los campos funcionales y contadores permanecen visibles. Los PNG se volvieron a abrir con un decodificador y no incluyen EXIF añadido.

Tras cada autenticación se vació el log OTP privado según el procedimiento blackbox. La comprobación final por SSH confirmó log vacío y modo 0600. La instancia temporal se cerró antes de eliminar su perfil, colección, credenciales, sesiones locales, imágenes brutas y demás archivos privados. Se retiraron también los cachés Python nuevos de esta intervención. Bruno generó una colección de ejemplo al estrenar el perfil; se verificaron su nombre y creación durante esta preparación y se retiró solo esa carpeta autogenerada, preservando la colección de ejemplo original del usuario.

La ventana original de Bruno se conservó y se devolvió al primer plano al terminar, sin enviar solicitudes desde ella. Las sesiones de autenticación creadas en la base blackbox son parte del flujo autorizado; no se realizaron escrituras de fixtures, operaciones Billing, migraciones ni limpiezas de bases históricas.

## Limitaciones y resolución

El árbol inicial de accesibilidad de la ventana existente era insuficiente; se resolvió con una instancia temporal con accesibilidad y control local. El selector de carpeta requirió un clic por coordenadas validado porque el patrón de accesibilidad esperado no estaba disponible.

Cinco solicitudes quedaron inicialmente detenidas **antes de Send** porque el texto Params incluía un badge de cantidad y el selector esperaba una etiqueta sin badge. Se corrigió únicamente la navegación y se continuó con esos cinco casos. Los cuatro casos ya observados no se reenviaron; no se alteró ningún Test para obtener PASS. No quedaron bloqueos gráficos finales.

Los textos de algunas pestañas y del árbol lateral se truncan por el diseño de Bruno. Las figuras de ejecución conservan el ID completo en las filas de Tests, el endpoint, los valores de entrada pertinentes y los contadores aprobados. Se archivaron dos vistas para Health y USER A para mostrar el JSON y los resultados sin reconstruir la interfaz. Los 12 PNG corresponden a 10 figuras, evitando repetir imágenes de un mismo estado sin aportar evidencia.

## Preservación de resultados y alcance

La matriz histórica `QA-BB/matriz-caja-negra.csv` y los reportes CLI previos permanecen intactos. No se suman estas reproducciones a los doce casos CLI como si fueran casos nuevos. El CSV de esta carpeta es la fuente independiente de observaciones GUI. Health y autenticación negativa enlazan a sus reportes CLI históricos del túnel anterior; su reproducción aquí se efectuó en blackbox y queda separada.

No se ejecutaron 007–009, 012, 013 ni 018–025. 003, 010 y 017 no fueron seleccionados para esta reproducción gráfica; conservan sus resultados CLI. La matriz CLI sigue en **12 PASS, 0 FAIL, 5 BLOCKED y 8 NOT_EXECUTED**.

Los **88 YAML**, las aserciones, scripts históricos, backend, frontend, Prisma y reportes anteriores se preservaron. No hubo commits, push, instalaciones, reinicios de infraestructura ni I3. `integrity.json` compara todos los archivos existentes al comienzo con sus hashes; el CSV GUI no modifica ni sustituye esos resultados históricos.
