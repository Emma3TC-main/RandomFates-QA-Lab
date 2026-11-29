# RandomFates — Evaluación dinámica complementaria con OWASP ZAP

**Estado: ZAP COMPLETADO.** Corrida `ZAP-20261129T160050-0500`, 29 de noviembre de 2026, America/Lima (UTC−05:00).

Se observaron **35 solicitudes HTTP reales dentro de Blackbox** y se completó su análisis pasivo. ZAP produjo **74 instancias de alerta, agrupadas en ocho reglas**: 21 medias, 20 bajas y 33 informativas; cero altas. Las alertas se localizaron en el frontend del puerto 5173. No se demostró una vulnerabilidad explotable. Se conservaron los resultados nativos y ocho capturas auténticas.

## 1. Objetivo

Complementar las evaluaciones anteriores mediante tráfico real de navegador, cabeceras HTTP y alertas pasivas de ZAP Desktop. La intervención no repite la campaña activa del compañero, la composición de dependencias evaluada con Trivy ni los escenarios Playwright.

## 2. Alcance autorizado

Se incluyeron únicamente `http://127.0.0.1:5173` y `http://127.0.0.1:13001`. El contexto excluye cualquier otro destino, incluido el backend de desarrollo del puerto 13000. Se utilizó navegación anónima, consultas GET y preflights OPTIONS. No hubo autenticación, cuentas sintéticas, OTP, compras, sorteos ni cambios de negocio.

No se iniciaron Active Scan, Spider, AJAX Spider, fuzzing, ataques de fuerza bruta, pruebas de XSS ni variaciones de cabeceras para eludir rate limiting. El helper de control admite operaciones de configuración, lectura y exportación; no admite acciones de escaneo activo.

## 3. Entorno y herramientas

| Elemento | Identidad verificada |
|---|---|
| ZAP instalado | `C:\Program Files\ZAP\Zed Attack Proxy`, versión 2.16.0 |
| Instancia existente preservada | `javaw.exe`, PID 15096, HWND 788136, título `ZAP - ZAP 2.16.0` |
| Instancia de esta corrida | `javaw.exe`, PID **18380**, HWND **67850**, clase `SunAwtFrame` |
| Título de esta corrida | `Sesión sin Nombre - session - ZAP 2.16.0` |
| Java utilizado | Instalación existente Eclipse Adoptium JDK 21.0.12.101-hotspot |
| Navegador de navegación | Chrome 158.0.8127.88, perfil temporal privado, control CDP |
| Automatización auxiliar | Python existente, bibliotecas existentes de captura y WebSocket; sin instalaciones |
| Backend remoto | Rama `qa/lab-server`, commit `48bf31ee32752bf9d6b7505928738b0c0cafc8aa` |
| Frontend remoto | Rama `main`, commit `bd6e7931b03004384ae14fd6116dabe46f766d80` |

La configuración efectiva del proceso API confirmó PostgreSQL `127.0.0.1:55434/randomfates_blackbox`. El proceso frontend confirmó `REACT_APP_API_URL=http://127.0.0.1:13001/v1`. No se leyó la contraseña de conexión ni se accedió directamente a la base de datos.

## 4. Identificación e independencia de la sesión

El ZAP anterior estaba abierto y tenía configurado el puerto 8080, ocupado por otro proceso. Se preservó su ventana, sus sesiones y su configuración. Se abrió otra GUI con la misma instalación, directorio privado y sesión nueva, sin reinstalar componentes ni terminar procesos Java.

El directorio privado es `%LOCALAPPDATA%\RandomFates-QA\zap\ZAP-20261129T160050-0500`, con ACL protegida para el usuario y SYSTEM. Allí permanecen la configuración con clave, la sesión ZAP, los cuerpos HTTP originales, los perfiles temporales y las versiones originales de los reportes. No se transfieren esos archivos.

Los archivos anteriores se verificaron por hash: 91 de 92 permanecieron estables. El único cambio fue `session/untitled1.lck`, archivo de bloqueo de la instancia anterior que sigue abierta. No se equipara ese archivo dinámico con una modificación de resultados. La línea base también incluye recursos de plantillas de ZAP; no todos esos archivos son informes de campañas anteriores.

## 5. Metodología pasiva

Se utilizó **Safe mode**, 57 reglas pasivas habilitadas y `scanOnlyInScope=true`. El contexto se comprobó antes de navegar: las dos URLs Blackbox coincidieron con sus expresiones y desarrollo/externos quedaron fuera. Los listados Active Scan y Spider permanecieron vacíos; AJAX Spider estuvo detenido.

El inicio incluyó `-silent` y `-notel`, para evitar solicitudes no solicitadas de ZAP y telemetría. La [ayuda oficial de línea de comandos](https://www.zaproxy.org/docs/desktop/cmdline/) y la ayuda instalada sustentan esas opciones. Los modos y alcance se documentan en [Modes](https://www.zaproxy.org/docs/desktop/start/features/modes/) y [Scope](https://www.zaproxy.org/docs/desktop/start/features/scope/).

La cola pasiva se consultó mediante `pscan/view/recordsToScan` hasta observar cero, y volvió a comprobarse al exportar y cerrar la recolección. `passive-state.json` conserva ese estado. Los reportes nativos se generaron mediante el complemento Reports existente, en formatos `traditional-html` y `traditional-json`.

## 6. Proxy y protección de la API

El proxy principal escucha únicamente en **`127.0.0.1:18080`**. La clave de ZAP se generó y guardó en el directorio privado, manteniendo `api.disablekey=false`. Las llamadas de control la enviaron mediante la cabecera `X-ZAP-API-Key`, nunca mediante argumentos de proceso, parámetros URL o archivos publicables. No se abrieron opciones de API en las capturas.

Chrome utilizó un perfil separado y estos parámetros no secretos:

```text
--proxy-server=http://127.0.0.1:18080
--proxy-bypass-list=<-loopback>
--remote-debugging-address=127.0.0.1
--remote-debugging-port=9540
--disable-background-networking
--disable-sync
```

La excepción `<-loopback>` evita que Chrome eluda el proxy para los destinos locales. No se cambió el proxy global de Windows. El control del navegador permitió solo los dos orígenes autorizados y métodos GET, HEAD u OPTIONS; no simuló respuestas.

## 7. Prueba de interceptación real y desviación acotada

Antes de continuar la navegación se comprobó en la API del propio ZAP un GET del frontend, historial **5**, y un GET de `/v1/health`, historial **12**. El navegador observó también la respuesta de health en el puerto 13001. `interception-proof.json` registra ambos identificadores. Las figuras ZAP-F04 y ZAP-F05 muestran peticiones y respuestas reales.

Se observó una solicitud automática de sincronización horaria de Chrome a `clients2.google.com`, anterior a la conexión del control CDP. No fue una prueba intencional ni se analizó pasivamente, pues estaba fuera del contexto. Su query permanece privada. Se excluyó de inventario, reportes nativos finales y conteos Blackbox; `excluded-traffic.json` conserva solo origen, método, estado y razón de exclusión. El perfil fue cerrado al terminar. Esta petición residual limita la afirmación de aislamiento absoluto del tráfico generado por el proceso Chrome, aunque el alcance de análisis y los resultados entregados sí están restringidos a Blackbox.

Los 48 registros devueltos por ZAP se descomponen en **35 solicitudes Blackbox**, una solicitud automática externa y **12 nodos virtuales del árbol** con tipo 0 y estado 0. Los nodos no son respuestas HTTP y no se contaron como solicitudes. No se ocultó ni borró el historial original privado.

## 8. Procedimiento ejecutado

Se identificaron procesos y puertos; se preparó una sesión aislada con clave privada; se definió y validó el contexto; se navegó por `/`, `/about`, `/contact`, `/login`, una ruta desconocida y `/account` anónimo, que redirigió a login. Después se hicieron cuatro lecturas desde el navegador, con el Content-Type JSON usado por el cliente de la aplicación: health, health/db, auth/me anónimo y una ruta API inexistente fija.

Se verificó la cola, se extrajeron mensajes y alertas, se exportaron HTML/JSON nativos filtrados por los dos sitios, se capturó ZAP Desktop y se abrió el HTML nativo en un visor Chrome separado. Ese visor bloqueó HTTP/S y no navegó por la aplicación ni reutilizó el proxy de la campaña.

Durante la preparación se corrigieron nombres de vistas/parámetros no compatibles y escapes de expresiones, antes de generar tráfico Blackbox. No se ejecutaron peticiones de ataque para resolver esos problemas. Los exportes preliminares y previews se conservaron privados; la copia publicable contiene el alcance final correcto.

## 9. Solicitudes y respuestas

| Métrica | Cantidad |
|---|---:|
| Solicitudes Blackbox reales | 35 |
| GET | 31 |
| OPTIONS | 4 |
| HTTP 200 | 13 |
| HTTP 204 | 4 |
| HTTP 101 | 6 |
| HTTP 304 | 10 |
| HTTP 401 | 1 |
| HTTP 404 | 1 |
| HTTP 5xx | 0 |

Por categoría hubo 6 respuestas 1xx, 17 respuestas 2xx, 10 respuestas 3xx y dos respuestas 4xx. Los HTTP 101 son upgrades WebSocket del servidor de desarrollo; se cuentan sus handshakes HTTP, no todos los mensajes WebSocket. Los 304 son validaciones de caché de recursos.

| Consulta explícita | Observado | Interpretación |
|---|---:|---|
| GET `/v1/health` | 200 | Disponibilidad API |
| GET `/v1/health/db` | 200 | Salud de la conexión Blackbox |
| GET `/v1/auth/me` sin sesión | 401 | Rechazo esperado de acceso anónimo |
| GET `/v1/qa-zap-missing-route` | 404 | Manejo de ruta API inexistente |

Las cuatro consultas tuvieron preflight observable, con HTTP 204. Se registraron 16 intercambios con Origin o preflight. En la API se observó el origen permitido `http://127.0.0.1:5173`, credenciales permitidas y `Vary: Origin`. No se ensayaron orígenes arbitrarios, por lo que no se evalúa toda la política CORS.

No hubo respuestas `Set-Cookie` en esta muestra. Las propiedades de cookies autenticadas quedan **NO EVALUADAS**, sin inferir que sean seguras o inseguras. No se observaron tokens de sesión en el perfil temporal.

`requests.csv` contiene identificador de historial, método, URL, estado, RTT y tiempo. `api-response-evidence.json` conserva los JSON de las cuatro consultas; `response-headers.json` y `cors-observations.json` permiten contrastar las observaciones sin exportar los cuerpos de JavaScript.

## 10. Severidad y confianza

| Severidad ZAP | Instancias | Grupos de regla |
|---|---:|---:|
| Alta | 0 | 0 |
| Media | 21 | 3 |
| Baja | 20 | 3 |
| Informativa | 33 | 2 |
| Total | 74 | 8 |

Por confianza hubo **6 High, 51 Medium y 17 Low**. No hubo confianza Confirmed. Las seis de confianza High corresponden a CSP ausente, de severidad Medium; confianza y severidad son dimensiones diferentes.

| Severidad | High | Medium | Low |
|---|---:|---:|---:|
| Media | 6 | 15 | 0 |
| Baja | 0 | 18 | 2 |
| Informativa | 0 | 18 | 15 |

El sumario del HTML nativo y el pie de ZAP muestran **grupos** (0/3/3/2), mientras que la API de alertas y este informe cuentan también **instancias** (0/21/20/33). Esa diferencia no es una inconsistencia de resultados.

## 11. Alertas y análisis de evidencia

Todas las instancias observadas pertenecen a respuestas del frontend `http://127.0.0.1:5173`. No se generaron alertas para la muestra API; esto no certifica la seguridad de la API.

| Regla | Observación | Riesgo / confianza | Instancias | Valoración |
|---|---|---|---:|---|
| [10038](https://www.zaproxy.org/docs/alerts/10038/) | CSP ausente | Medium / High | 6 | Ausencia comprobada en documentos HTML del frontend; no demuestra XSS |
| [10020](https://www.zaproxy.org/docs/alerts/10020/) | Protección anti-clickjacking ausente | Medium / Medium | 6 | No se observaron X-Frame-Options ni frame-ancestors en esas respuestas; no se intentó clickjacking |
| [10098](https://www.zaproxy.org/docs/alerts/10098/) | Cross-Domain Misconfiguration | Medium / Medium | 9 | Frontend responde `Access-Control-Allow-Origin: *`; no se demostró lectura de datos privados |
| [10021](https://www.zaproxy.org/docs/alerts/10021/) | X-Content-Type-Options ausente | Low / Medium | 9 | Ausencia observable en el frontend de desarrollo |
| [10037](https://www.zaproxy.org/docs/alerts/10037/) | X-Powered-By | Low / Medium | 9 | Divulgación comprobada de `Express`; no prueba una versión vulnerable |
| [10096](https://www.zaproxy.org/docs/alerts/10096/) | Posibles timestamps Unix | Low / Low | 2 | Falsos positivos de interpretación temporal en esta muestra; ver contexto abajo |
| [10027](https://www.zaproxy.org/docs/alerts/10027/) | Comentarios sospechosos | Informational / Medium-Low | 27 | Detección léxica de comentarios; no se confirmó un secreto divulgado |
| [10109](https://www.zaproxy.org/docs/alerts/10109/) | Aplicación web moderna | Informational / Medium | 6 | Caracterización del cliente JavaScript; no constituye un defecto por sí sola |

Las referencias enlazan las reglas oficiales de ZAP. `alerts-consolidated.csv` incluye URL ejemplo, ID de historial, evidencia, referencia e identificador de regla. `alerts.json` conserva las 74 instancias saneadas.

La comparación de cabeceras es específica de las respuestas: la API `/v1/health` sí devolvió CSP, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, política de referrer y otras cabeceras. No se trasladan al backend las ausencias observadas en el servidor frontend. Tampoco se extrapola la configuración del servidor de desarrollo a un despliegue productivo con otra terminación HTTP.

Se verificó el contexto de las dos evidencias de 10096 en el bundle ya recibido: `1836589329` forma parte de un enlace a `issuecomment-1836589329` de React Router; `2080374784` se usa en la operación `lanes & 2080374784 ? "Idle" : "Other"`. No representan fechas de eventos expuestas. `analyst-assessments.json` documenta este análisis. **No se modificó la clasificación original en ZAP**, por lo que el HTML nativo sigue mostrando esas dos alertas bajas y cero alertas marcadas manualmente como False Positive.

Los comentarios de 10027 incluyen palabras genéricas como `user`, `from` o `FIXME`, además de comentarios de bibliotecas y del documento CRA. La regla es informativa; una revisión limitada de coincidencias no acredita exposición de información sensible ni autoriza a descartar todo el código como seguro.

## 12. Comparación acotada con antecedentes

El usuario informó una campaña anterior sobre cabeceras IP reenviadas/rate limiting, posibles XSS/403 y dependencias. Esos temas **no se volvieron a atacar ni se dieron por confirmados**. La ausencia de CSP no confirma el XSS anterior; los 401/404 actuales son lecturas anónimas distintas de un ensayo XSS con respuesta 403.

En la ubicación local de reportes se encontraron cuatro archivos con extensión JSON que resultaron ser plantillas de generación, no exportes de una campaña. No hubo un export anterior utilizable para comparar IDs de reglas. La entrega remota examinada tampoco aportó una campaña previa en esa ubicación. `previous-comparison.json` registra la clasificación **UNKNOWN** por regla, en lugar de inventar una diferencia histórica.

Son observaciones nuevas documentadas por esta corrida la configuración HTTP efectivamente recibida, sus alertas pasivas y sus identificadores de evidencia. No se afirma que los ocho tipos sean descubrimientos inéditos respecto del compañero. Las dependencias quedan referidas a la fase Trivy ya cerrada; ZAP no sustituye ese análisis ni acredita sus CVE.

## 13. Alerta frente a vulnerabilidad confirmada

Una alerta pasiva señala una condición o patrón detectado en tráfico observado. La evidencia permite confirmar hechos como una cabecera ausente o un wildcard CORS; para confirmar explotabilidad haría falta un escenario adicional y autorización apropiada. **No se confirmó explotación de XSS, clickjacking, elusión de rate limiting o acceso a datos privados en esta fase.**

La ausencia de alertas altas o de alertas API no equivale a ausencia de vulnerabilidades. Tampoco se suman las 74 instancias como si fueran 74 defectos independientes.

## 14. Limitaciones

La muestra es anónima y acotada, con Chrome y servidor frontend de desarrollo. No cubre usuarios, MFA, sesiones autenticadas, cookies de login, todas las operaciones REST, despliegue productivo, carga o seguridad general. No hubo Spider ni descubrimiento automático de rutas.

Existe una desviación documentada por la petición de reloj automática de Chrome fuera de contexto, excluida del análisis. Los controles CDP se conectan después de iniciar el proceso y no cubren completamente su tráfico interno inicial. Para otra campaña, un bloqueo de salida a nivel de proceso o proxy podría mejorar ese aislamiento, con autorización y sin cambiar el producto.

ZAP 2.16.0 y sus reglas instaladas no se actualizaron. No se promete cobertura de reglas recientes. La comparación histórica queda limitada por falta del export del compañero. Los archivos `.lck` de una sesión abierta son dinámicos y no sirven como prueba de inmutabilidad del contenido evaluado.

Los cuerpos originales del frontend pueden contener código y datos de depuración; permanecen privados. Las capturas y reportes publicables omiten claves, tokens, cookies y queries del tráfico externo. La revisión no es una certificación exhaustiva de ausencia de secretos en todo el código servido.

## 15. Recomendaciones sin implementación

Revisar cabeceras de seguridad y CORS en la terminación HTTP destinada al despliegue real, diferenciando el servidor frontend de desarrollo y el backend. Evaluar una CSP compatible con el producto mediante una tarea propia y ensayos controlados. Considerar retirar X-Powered-By y añadir nosniff donde proceda.

Tratar las reglas informativas y las dos coincidencias temporales según su contexto, conservando la evidencia original. Obtener el export anterior para consolidar duplicidades de hallazgos antes de atribuir novedades. Mantener las sesiones y la clave de ZAP fuera de repositorios y de almacenamiento compartido. Ninguna recomendación se implementó en esta intervención.

## 16. Conservación, integridad y conclusiones

Se comprobaron sin cambios los **400 archivos locales preexistentes**, incluidos resultados de otras herramientas, y los hashes de **2242 archivos versionados del backend y 147 del frontend**. Los estados Git y commits remotos se mantuvieron iguales y limpios. API y frontend conservaron sus PID 188046 y 184265 y sus destinos Blackbox. No hubo reinicios, migraciones, modificaciones de túneles, commits ni push. No se hicieron consultas directas a la DB ni solicitudes de escritura de negocio; las lecturas automáticas del frontend incluyen `/billing/plans`, cuyos efectos internos no se auditaron aquí.

La instancia ZAP original continuó abierta. La aislada queda en modo seguro, con sesión privada conservada y sin escaneos activos, para revisión local de los resultados. Los navegadores temporales se cerraron. La sesión no se transfiere.

La evaluación complementaria se completó con tráfico real interceptado, análisis pasivo finalizado y evidencia verificable. Confirma configuraciones HTTP específicas de esta muestra y permite priorizar su revisión, sin extender las conclusiones a explotabilidad ni a todo RandomFates.

Entrega Windows: `QA-BB/evidencias/security/zap/ZAP-20261129T160050-0500/`.

Entrega KDE neon: `~/lab/randomfates/reports/security/zap/ZAP-20261129T160050-0500/`.

`SHA256SUMS.txt` cubre los archivos de la entrega excepto el propio manifiesto. `transfer-verification.json` documenta la copia saneada por SCP y los hashes comprobados en destino. Los snapshots remotos creados antes/después se mantienen como metadatos adicionales del directorio de corrida.

## 17. Figuras, anexos y consulta de resultados

| Figura | Archivo | Contenido |
|---|---|---|
| ZAP-F01 | `captures/00-preparation.png` | ZAP Desktop, versión y modo seguro |
| ZAP-F02 | `captures/01-context-scope.png` | Patrones de inclusión Blackbox |
| ZAP-F03 | `captures/02-sites-tree.png` | Árbol con alcance filtrado |
| ZAP-F04 | `captures/03-http-history.png` | Historial HTTP y estados observados |
| ZAP-F05 | `captures/04-http-response.png` | Respuesta real de health y cabeceras API |
| ZAP-F06 | `captures/05-passive-alerts.png` | Panel nativo con ocho grupos |
| ZAP-F07 | `captures/06-alert-detail.png` | Detalle CSP: severidad, confianza y regla |
| ZAP-F08 | `captures/07-native-report.png` | HTML nativo de ZAP abierto en Chrome |

Las primeras siete figuras proceden de la ventana ZAP PID 18380/HWND 67850. La octava procede del visor Chrome PID 7096/HWND 3409836 mostrando el HTML nativo, sin reconstrucción. `capture-index.csv/json` registra acción, resultado observado, fecha, PID/HWND y SHA-256 por imagen.

Anexos principales: [HTML nativo](zap-native.html), [JSON nativo](zap-native.json), [CSV de solicitudes](requests.csv), [CSV de alertas](alerts-consolidated.csv), [alertas por instancia](alerts.json), [resumen](summary.json), [alcance](analysis-configuration.json), [verificación](scope-verification.json), [privacidad](privacy-verification.json) y [procedimiento](PROCEDIMIENTO.md).

Abrir HTML, JSON o capturas no ejecuta pruebas. Los scripts son el registro de esta corrida; no relanzarlos contra su directorio existente. Cualquier repetición debe utilizar nuevos directorios, nuevo contexto y autorización de alcance, evitando sobrescribir sesión o reportes.
