# Procedimiento y reproducción

Esta corrida ya está cerrada. No ejecutar los auxiliares sobre estas carpetas: varios se detienen si ya existe una salida para evitar sobrescribir evidencias.

Se utilizó Node 22.23.2, Lighthouse 13.6.0 y axe-core 4.14.1, instalados únicamente en `%LOCALAPPDATA%\RandomFates-QA\web-quality`, con el lock adjunto. Chrome instalado fue 158.0.8127.88. Python y sus módulos auxiliares preexistentes controlaron Chrome mediante CDP y capturaron píxeles Win32; no se ejecutaron suites Playwright/Selenium.

La ejecución efectiva de Lighthouse fue mediante su API oficial Node: `lighthouse_batch.mjs`, copiado al workspace QA para resolver las dependencias allí instaladas. Variables de proceso `RF_WEB_PUBLIC` y `RF_WEB_PRIVATE` especificaron las carpetas explícitas de esta corrida. Se lanzó con `node.exe`, salida a log privado y exit code guardado en `lighthouse/batch-exit.json`. No contenían secretos. Las 18 configuraciones efectivas y horas figuran en cada `execution.json` y LHR original. Tres páginas × dos perfiles × tres repeticiones, cada medición con un Chrome temporal nuevo.

`browser_control.py` implementa controles puntuales CDP, limitación de peticiones de inspección a GET/HEAD/OPTIONS de las dos direcciones locales y capturas originales con PID/HWND. `accessibility_review.py` y `resume_accessibility.py` contienen la secuencia real, incluidas las incidencias de auxiliares; `settled_axe.py` conserva la única comprobación adicional de cuatro estados afectados por animación. No se descartaron los JSON iniciales. No se solicitaron usuarios ni sesiones.

`consolidate.py` deriva CSV y estadísticos exclusivamente de salidas originales. `write_reports.py` produce los informes con resultados de esta corrida. `finalize_delivery.py prepare` indexa capturas, valida originales, comprueba patrones sensibles, revalida archivos preexistentes y construye hashes; `transfer` copia solo el paquete público mediante SCP y verifica cada SHA-256 remoto. Los perfiles y logs privados no se transfieren.

Para otra evaluación autorizada hay que elegir RUN_ID y rutas nuevos, actualizar las constantes explícitas de los auxiliares, revisar los límites de seguridad y el alcance y conservar el mismo lock/configuración si se pretende comparar. Ninguna reproducción forma parte de esta entrega.

Los archivos de datos permiten revisar los resultados sin ejecutar herramientas. Abrir un `lighthouse/<medición>/report.html` local en Chrome presenta el reporte nativo. No requiere modificar el producto ni iniciar otra auditoría.
