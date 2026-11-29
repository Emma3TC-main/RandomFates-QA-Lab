# Índice de capturas reales Trivy

Corrida: `TRIVY-20261129T151051-0500`. **8 PNG**, tomados de la ventana real de Google Chrome, PID **21656**, HWND **67452** (`0x1077c`). Título: `RandomFates · Trivy · TRIVY-20261129T151051-0500 - Google Chrome`.

Método: navegación local de HTML saneados mediante el protocolo loopback de Chrome; verificación de ventana activa por Win32; captura de píxeles con ImageGrab. Las imágenes son capturas del informe académico derivado de JSON reales. No representan una interfaz nativa de Trivy; los cinco reportes oficiales HTML se conservan en native-html/.

Las ocho imágenes se abrieron, revisaron visualmente y conservaron sin edición de píxeles. No contienen contraseñas, OTP, JWT ni datos de fixtures. La ruta local temporal visible en la barra de direcciones no contiene credenciales. Los conteos, nombres y CVE proceden de los reportes reales; no se inyectaron resultados en la página durante la captura.

## Figura 1. Identificación de herramienta y versión

[Abrir PNG](capturas/01_HERRAMIENTA.png) · [Abrir vista HTML](index.html#herramienta)

**Pie académico:** Metadatos reales de Trivy 0.76.2, fecha de base, procedencia e identidad Git; no representa una GUI nativa de Trivy. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:43.154826-05:00.
- SHA-256: `677de56b60343683d1441c3670529b6db0648a9dc7be649b7dc60c2468463929`.
- Sección sugerida del informe: Herramienta y metodología.

## Figura 2. Backend: producción

[Abrir PNG](capturas/02_BACKEND_PRODUCCION.png) · [Abrir vista HTML](index.html#backend-production)

**Pie académico:** El análisis de producción detectó 61 ocurrencias, con 1 crítica, 13 altas, 42 medias y 5 bajas; no son explotaciones demostradas. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:43.820265-05:00.
- SHA-256: `6d9af21aa9953624f6daa8b491af1c49aa6b3f12b6a12649fe57cbf51a79afa7`.
- Sección sugerida del informe: Resultados por repositorio y alcance.

## Figura 3. Backend: producción y desarrollo

[Abrir PNG](capturas/03_BACKEND_DESARROLLO.png) · [Abrir vista HTML](index.html#backend-production-development)

**Pie académico:** La inclusión de desarrollo elevó el total a 71, añadiendo cinco ocurrencias altas y cinco medias. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:44.491219-05:00.
- SHA-256: `fc5394f73d532617e52737717c2ad237c8ec7b88a83f3368fee9813087c5aeb9`.
- Sección sugerida del informe: Resultados por repositorio y alcance.

## Figura 4. CVE relevante backend

[Abrir PNG](capturas/04_CVE_BACKEND.png) · [Abrir vista HTML](index.html#cve-backend)

**Pie académico:** proxy-addr 2.0.7 está asociado a CVE-2026-90711; se presenta su ruta desde Express, corrección y precondición no verificada. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:45.174951-05:00.
- SHA-256: `8a8fec5e1fe07dbb488b7c2791c6c92fb106ef69e85e09c928febe0fae6b1f4f`.
- Sección sugerida del informe: Hallazgos prioritarios y aplicabilidad.

## Figura 5. Frontend: producción según lock

[Abrir PNG](capturas/05_FRONTEND_PRODUCCION.png) · [Abrir vista HTML](index.html#frontend-production)

**Pie académico:** Se muestran 128 ocurrencias del grafo de producción declarado, que incluye react-scripts y no acredita inclusión de todas ellas en el bundle. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:45.835328-05:00.
- SHA-256: `042d23d0e0219589224660cbab22633be4b0e227b6939336e0965ea1e57aebc4`.
- Sección sugerida del informe: Resultados por repositorio y alcance.

## Figura 6. Frontend: producción y desarrollo

[Abrir PNG](capturas/06_FRONTEND_DESARROLLO.png) · [Abrir vista HTML](index.html#frontend-production-development)

**Pie académico:** El total de 128 coincide con producción porque el grafo comparte las herramientas de desarrollo; no equivale a ausencia de riesgo adicional en todos los contextos. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:46.511079-05:00.
- SHA-256: `266e292a8cc2b37bcbbf6424db5d365faf6ab9560c0c6ad45d9dd2fa5de5d696`.
- Sección sugerida del informe: Resultados por repositorio y alcance.

## Figura 7. CVE relevante frontend

[Abrir PNG](capturas/07_CVE_FRONTEND.png) · [Abrir vista HTML](index.html#cve-frontend)

**Pie académico:** shell-quote 1.8.3 y CVE-2026-9277: se conserva CRITICAL de Trivy y se precisa HIGH del mantenedor, sin demostrar ejecución de comandos. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:47.171334-05:00.
- SHA-256: `d52af4dd448e3ac9ea550c3fda24295585b5c9e3c29cdcae311c299c2c1cdc8d`.
- Sección sugerida del informe: Hallazgos prioritarios y aplicabilidad.

## Figura 8. Comparación, configuración y conclusiones

[Abrir PNG](capturas/08_COMPARACION_CONFIGURACION.png) · [Abrir vista HTML](index.html#comparacion)

**Pie académico:** Resultados de cuatro evaluaciones y dos incumplimientos Dockerfile. Compose queda explícitamente no evaluado por tipo no admitido. Fuente: elaboración propia con resultados reales de Trivy, visualizados en Chrome.

- Fecha y hora: 2026-11-29T15:19:47.875838-05:00.
- SHA-256: `b5290b9e1c30bcf5c32b4241528dd49feade0d6f4c97abbf125343088e97a287`.
- Sección sugerida del informe: Comparación y configuraciones.

