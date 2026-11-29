# RandomFates — Calidad web con Lighthouse

Corrida `WEBQ-20261129T171731-0500`. Evaluación de laboratorio del 29/11/2026, America/Lima. **18 mediciones completadas, cero errores de auditoría**, con JSON y HTML nativos por medición.

## Objetivo y alcance

Medir carga, accesibilidad automatizada, buenas prácticas y SEO aplicable de tres páginas anónimas distintas: `/` (página extensa y recursos), `/register` (formulario) y `/contact` (contenido y ayuda). Se excluyeron vistas autenticadas y operaciones de negocio. SEO no se evaluó en registro: la indexación de una entrada de acceso no es el objetivo académico seleccionado. La decisión no afirma que técnicamente no pueda auditarse.

## Entorno y versiones

Chrome **158.0.8127.88**, Lighthouse de medición **13.6.0**, Node **22.23.2**, Windows 10 IoT LTSC build 19044. DevTools incorpora **13.5.0**, identificado por la cabecera de su bundle local; no se mezclan sus resultados con las mediciones Node. Lighthouse incorpora axe **4.14.0**; la fase axe separada usa 4.14.1. `versions.json` registra diferencias y compatibilidad empírica. Se instalaron herramientas solo en el workspace QA, con requisito Node >=22.19 satisfecho.

Frontend local `127.0.0.1:5173`, API `127.0.0.1:13001/v1`, PostgreSQL Blackbox remoto puerto 55434. La aplicación es una compilación de desarrollo servida por túnel SSH. No se construyó una versión productiva ni se cambió el servidor para mejorar puntuaciones.

## Metodología y configuración

Tres repeticiones secuenciales por página/perfil: 3×2×3. Chrome real instalado en modo headless para medición; capturas de reportes en Chrome headed. Cada medición lanzó un perfil temporal nuevo y `disableStorageReset=false`. La caché de navegador se reinicia; las cachés del sistema operativo y del servidor no se consideran frías ni controladas. Sin sesiones o credenciales. Se desactivaron extensiones/sync/background networking y se restringió resolución externa. Los recursos registrados en los informes pertenecen solo a los dos orígenes Blackbox.

Desktop: 1350×940 CSS px, DPR 1, factor CPU 1, RTT simulado 40 ms, throughput 10240 Kbps. Mobile: perfil Lighthouse 412×823, DPR 1.75, CPU ×4, RTT simulado 150 ms y throughput 1638.4 Kbps. Método **simulate**; no es una red física limitada ni un teléfono real. Cada `execution.json` y LHR conserva configuración, user agent efectivo y fecha. Las flags/requestLatency de la configuración móvil se conservan en el JSON aunque el método use simulación.

La batería transcurrió entre **17:20:38 y 17:23:22 UTC−05:00**. No se solaparon pruebas de interfaz activas con esas mediciones; siguieron abiertas aplicaciones normales de Windows, cuya carga no se controló exhaustivamente. No hubo warnings del LHR ni problemas de limpieza de Chrome. Los errores de auxiliares posteriores se documentan en `technical-log.json`; no son fallos Lighthouse ni del producto.

## Resultados por página

| Página | Perfil | Performance mediana (mín–máx) | A11y mediana | Buenas prácticas | SEO |
|---|---|---|---|---|---|
| Inicio | desktop | 99 (97–100) | 93 | 100 | 100 |
| Inicio | mobile | 48 (46–61) | 80 | 100 | 100 |
| Registro | desktop | 100 (100–100) | 91 | 100 | No evaluado |
| Registro | mobile | 69 (65–69) | 82 | 100 | No evaluado |
| Contacto | desktop | 100 (82–100) | 89 | 100 | 100 |
| Contacto | mobile | 65 (63–67) | 74 | 100 | 100 |


Puntuaciones sobre 100; mediana de tres mediciones. El rango es mínimo–máximo observado, no intervalo de confianza. No se publica una media global de calidad. Las categorías son independientes.

## Métricas y dispersión

| Página | Perfil | FCP s | LCP s | TBT ms | CLS | Speed Index s |
|---|---|---|---|---|---|---|
| Inicio | desktop | 0.190 | 0.190 | 11.5 | 0.000 | 0.868 |
| Inicio | mobile | 15.676 | 19.627 | 389.0 | 0.000 | 15.676 |
| Registro | desktop | 0.210 | 0.210 | 10.5 | 0.000 | 0.666 |
| Registro | mobile | 0.647 | 19.492 | 281.0 | 0.000 | 1.335 |
| Contacto | desktop | 0.199 | 0.208 | 13.0 | 0.000 | 0.814 |
| Contacto | mobile | 0.626 | 19.427 | 414.0 | 0.000 | 1.868 |


`lighthouse/measurements.csv` conserva los 18 valores; `medians-dispersion.csv` incluye mediana, mínimo, máximo y rango de cada puntuación y métrica. En desktop Contacto varió de 82 a 100; Inicio móvil de 46 a 61. No se eliminó la corrida baja ni se eligió la mejor. Las figuras desktop/móvil muestran corridas cercanas a la mediana Performance; una captura individual no equivale a todas las medianas por métrica.

TBT es tiempo de bloqueo del hilo principal en laboratorio y **no es INP**. No se consultaron datos de campo/CrUX ni existen aquí mediciones de usuarios reales de Core Web Vitals. CLS cero significa que el trazado observado no midió desplazamientos relevantes, sin garantizar todos los estados de la aplicación.

## Diagnósticos y oportunidades

En Inicio móvil r1, la transferencia total fue **3 732 136 bytes**. `bundle.js` representó aproximadamente **3 041 156 bytes** y el logo **677 933 bytes**. Lighthouse estimó **1 358 586 bytes** de JavaScript sin uso en esa carga, **706 233 bytes** por minificación y **71 770 bytes** de CSS sin uso. Son oportunidades estimadas y parcialmente superpuestas: no se suman como ahorro garantizado. El bundle de desarrollo y código de bibliotecas/rutas no visitadas son visibles en el diagnóstico, sin atribuir causalidad exclusiva a una ruta.

La mediana LCP móvil ronda 19.4–19.6 s en las tres páginas con el modelo de red/CPU elegido. El informe identifica el logo como elemento LCP en la muestra móvil y presenta descubrimiento tardío/imagen sobredimensionada como puntos de revisión. `render-blocking-insight` no identificó recursos bloqueantes en la muestra analizada; no se inventa ese problema por estar en la lista de objetivos. `diagnostics.csv` y `network-resources.csv` conservan auditorías y tamaños disponibles.

Las puntuaciones de accesibilidad y SEO no acreditan conformidad WCAG ni eficacia de indexación real. Buenas prácticas 100 no certifica ausencia de vulnerabilidades; esta fase no repite ZAP o Trivy.

## Limitaciones, recomendaciones y conclusión

El servidor de desarrollo, el túnel, Windows, CPU y cachés afectan estos resultados. No representan producción ni son comparables directamente con otro sitio público. La emulación móvil no sustituye un dispositivo físico. La muestra de tres repeticiones describe variabilidad local; no estima una distribución poblacional.

Se recomienda revisar el empaquetado productivo, división de código, minificación y tamaño/carga de imágenes en un trabajo posterior autorizado. No se implementó ninguna optimización. La conclusión verificable es una diferencia sustancial desktop/móvil en este laboratorio y oportunidades concretas de transferencia y carga, con originales completos preservados.

## Evidencias y reproducción

Figuras `03-lighthouse-desktop.png`, `04-lighthouse-mobile.png`, `05-performance-diagnostic.png`; panel real en `02-devtools-blackbox.png`. Originales: `../lighthouse/<página>-<perfil>-rN/report.json` y `report.html`. `scripts/lighthouse_batch.mjs` usa el módulo oficial y chrome-launcher, sin Playwright. `package.json/package-lock.json` reproducen las dependencias QA; usar un RUN_ID nuevo en una repetición autorizada. No relanzar sobre los directorios existentes.

Se conservaron intactos 513 archivos locales preexistentes, 2242 archivos versionados backend y 147 frontend. Ambos repositorios siguen limpios en los mismos commits; API PID 188046 y frontend PID 184265 mantienen sus destinos Blackbox. No se consultó PostgreSQL directamente, no se modificó producto, no hubo commits/push ni reinicios. Las lecturas de página pueden tener efectos internos no auditados; no se declara inmutabilidad absoluta de la DB.
