# QA_SEGURIDAD_TRIVY_REPORT — RandomFates

Las rutas de archivos de evidencia se refieren a la entrega saneada en `public/` de esta corrida.

Corrida: **TRIVY-20261129T151051-0500**. Evaluación real del 29 de noviembre de 2026, zona America/Lima. Consultoría académica QA.

## 1. Objetivo

Identificar vulnerabilidades conocidas de dependencias y desviaciones de configuración mediante Trivy, complementando las campañas QA ya realizadas. La detección es estática: no se enviaron solicitudes a la API, payloads ni exploits. No se repitieron I1/I2/I3, Bruno, JMeter ni ZAP.

## 2. Alcance

Cuatro evaluaciones sobre manifiestos y locks reales: backend producción, backend producción y desarrollo, frontend producción, frontend producción y desarrollo. Se examinaron también el Dockerfile del frontend y, como entrada candidata de configuración, Compose blackbox. No se escanearon node_modules, dist, build, backups, evidencias históricas, archivos .env ni datos de laboratorio.

Los insumos se copiaron a una carpeta de la corrida con SHA-256 coincidente y solo se suministraron esos archivos a Trivy. No se escaneó una imagen, el contenido del contenedor o los paquetes realmente instalados en ejecución. Los hallazgos de configuración históricos de I2/I3 quedaron fuera del alcance.

## 3. Herramienta, procedencia y base

Aqua Security **Trivy 0.76.2**, ejecutable Linux x86_64. No estaba instalado. Se descargó el archivo oficial `trivy_0.76.2_Linux-64bit.tar.gz` desde el release de Aqua y se contrastó su SHA-256 con `trivy_0.76.2_checksums.txt`, obtenido por HTTPS del mismo release. Se instaló en `~/.local/share/randomfates-tools/trivy/0.76.2/trivy`, con enlace en `~/.local/bin/trivy`, sin sudo ni cambios en repositorios.

- SHA-256 del archivo distribuido: `bc0fc726e017b8927a62b2d3531d7a84ee01769daf5c99ed866dced54089fdbf`.
- SHA-256 del binario: `6a972c69606c7b3ea4c6bdcc6fc9332ea9ad38381624310c1e85cc77345909f3`.
- Base de vulnerabilidades, UpdatedAt UTC: **2026-11-29T19:07:16.832978601Z**.
- Base descargada, DownloadedAt UTC: **2026-11-29T20:11:58.566164739Z**.
- NextUpdate UTC informado: `2026-11-30T19:07:16.8329783Z`.
- Repositorio de descarga de la base según log: `mirror.gcr.io/aquasec/trivy-db:2`.
- Se verificó checksum, pero no se efectuó verificación independiente de firma Sigstore. Se conserva la versión, ayuda real, checksums y metadatos de instalación en `tool/`.

## 4. Metodología y comandos ejecutados

Se consultaron `--version`, `--help`, `filesystem --help`, `config --help` y `convert --help` de la versión instalada antes de construir los comandos. Se descargó una vez la base; los cuatro análisis reutilizaron la misma base mediante `--skip-db-update`. Los metadatos indican su fecha, no una fecha supuesta de actualidad.

Se utilizaron `--scanners vuln`, todas las severidades, `--offline-scan`, `--ignorefile ""`, telemetría deshabilitada y ninguna supresión o filtro de vulnerabilidades sin parche. La exclusión de archivos se reforzó con skip-dirs/skip-files, aunque el staging solo contenía manifiesto y lock. El escáner secret nunca se habilitó. No se ejecutó npm install aunque el log sugiera instalar para obtener licencias; no se evaluaron licencias.

`commands.json` conserva **los argumentos efectivos completos, fechas y códigos de salida**, incluidas descarga, cuatro escaneos, revisión de configuración y cinco conversiones HTML. Los siguientes bloques son sus variantes de alcance; los paths se expresan por las variables `${RUN_DIR}` y `${LAB}` para no publicar el home del usuario.

**database-download** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy filesystem --cache-dir /home/emma3tc/.cache/randomfates-trivy --scanners vuln --disable-telemetry --download-db-only --no-progress
```

**backend-production** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy filesystem --cache-dir /home/emma3tc/.cache/randomfates-trivy --scanners vuln --disable-telemetry --offline-scan --skip-db-update --ignorefile '' --list-all-pkgs --format json --output '${RUN_DIR}/results/backend-production.json' --exit-code 0 --timeout 10m --no-progress --skip-dirs '**/node_modules,**/dist,**/build,**/backups,**/evidence,**/reports' --skip-files '**/.env,**/.env.*,**/*.private.*' '${RUN_DIR}/inputs/backend'
```

**backend-production-development** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy filesystem --cache-dir /home/emma3tc/.cache/randomfates-trivy --scanners vuln --disable-telemetry --offline-scan --skip-db-update --ignorefile '' --list-all-pkgs --format json --output '${RUN_DIR}/results/backend-production-development.json' --exit-code 0 --timeout 10m --no-progress --skip-dirs '**/node_modules,**/dist,**/build,**/backups,**/evidence,**/reports' --skip-files '**/.env,**/.env.*,**/*.private.*' --include-dev-deps '${RUN_DIR}/inputs/backend'
```

**frontend-production** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy filesystem --cache-dir /home/emma3tc/.cache/randomfates-trivy --scanners vuln --disable-telemetry --offline-scan --skip-db-update --ignorefile '' --list-all-pkgs --format json --output '${RUN_DIR}/results/frontend-production.json' --exit-code 0 --timeout 10m --no-progress --skip-dirs '**/node_modules,**/dist,**/build,**/backups,**/evidence,**/reports' --skip-files '**/.env,**/.env.*,**/*.private.*' '${RUN_DIR}/inputs/frontend'
```

**frontend-production-development** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy filesystem --cache-dir /home/emma3tc/.cache/randomfates-trivy --scanners vuln --disable-telemetry --offline-scan --skip-db-update --ignorefile '' --list-all-pkgs --format json --output '${RUN_DIR}/results/frontend-production-development.json' --exit-code 0 --timeout 10m --no-progress --skip-dirs '**/node_modules,**/dist,**/build,**/backups,**/evidence,**/reports' --skip-files '**/.env,**/.env.*,**/*.private.*' --include-dev-deps '${RUN_DIR}/inputs/frontend'
```

**configurations-compatible** — exit code `0`.

```sh
/home/emma3tc/.local/share/randomfates-tools/trivy/0.76.2/trivy config --cache-dir /home/emma3tc/.cache/randomfates-trivy --disable-telemetry --ignorefile '' --format json --output '${RUN_DIR}/results/configurations.raw.json' --exit-code 0 --timeout 10m --include-non-failures '${RUN_DIR}/inputs/configurations'
```

Las cuatro evaluaciones de vulnerabilidades terminaron con código **0**. Se configuró expresamente `--exit-code 0`: significa ejecución completada, **no ausencia de vulnerabilidades ni PASS de seguridad**.

La primera invocación de `config` no llegó a escanear porque `--no-progress` no está admitido por ese subcomando (exit 1). Se corrigió solo ese flag de presentación y la revisión terminó con exit 0. El error original y la repetición compatible están conservados. Las cinco conversiones `convert --format template --template @.../contrib/html.tpl` terminaron 0 y no reescanean el proyecto.

## 5. Identidad Git y archivos efectivos

| Repositorio | Rama observada | Commit evaluado | Lock | Estado inicial/final |
|---|---|---|---|---|
| backend | `qa/lab-server` | `48bf31ee32752bf9d6b7505928738b0c0cafc8aa` | package-lock.json v3 | limpio / limpio |
| frontend | `main` | `bd6e7931b03004384ae14fd6116dabe46f766d80` | package-lock.json v3 | limpio / limpio |

No se asumió que el backend siguiera en main ni se sustituyó su commit por el baseline de documentación anterior. Los package.json coinciden con las dependencias raíz del lock respectivo. Hashes de entradas y comprobación de todos los archivos tracked figuran en `repository-identity.json` y `repository-integrity.json`.

## 6–9. Resultados backend, frontend y severidades

| Evaluación | Paquetes analizados | CRITICAL | HIGH | MEDIUM | LOW | UNKNOWN | Total ocurrencias | Advisories distintos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| backend-production | 208 | 1 | 13 | 42 | 5 | 0 | 61 | 61 |
| backend-production-development | 598 | 1 | 18 | 47 | 5 | 0 | 71 | 69 |
| frontend-production | 1248 | 3 | 60 | 50 | 15 | 0 | 128 | 103 |
| frontend-production-development | 1248 | 3 | 60 | 50 | 15 | 0 | 128 | 103 |

**Unidad de conteo:** una ocurrencia Trivy es advisory/CVE asociado a paquete y versión. Un advisory puede repetirse en versiones distintas; no son 388 CVE únicas. El CSV tiene 388 filas porque conserva los cuatro alcances, que se solapan. No sumar producción y producción+desarrollo como riesgos independientes.

Backend: 61 ocurrencias en producción, 71 con desarrollo; diferencia **10**, distribuidas en **5 HIGH y 5 MEDIUM**. Los adicionales corresponden a brace-expansion 1.1.14, glob 10.5.0 y 13.0.7, y minimatch 10.2.6 y 9.0.9. Trivy analizó 208 y 598 paquetes, respectivamente. Hay 11 y 16 versiones de paquete vulnerables. Todos los hallazgos backend tienen alguna versión corregida indicada, sin que ello garantice compatibilidad de actualización.

Frontend: **128 ocurrencias en ambos alcances**, 103 advisories distintos y 43 versiones de paquete vulnerables, sobre 1248 paquetes analizados. La igualdad no significa que las dependencias de desarrollo estén libres de riesgo. `react-scripts@5.0.1` y librerías de testing están en dependencies. El grafo JSON demuestra rutas de producción hacia autoprefixer, eslint, postcss y tailwindcss, aunque también estén declarados como devDependencies raíz; el lock no los marca dev porque se comparten. `dependency-classification.json` conserva esas rutas.

**Producción según el lock no equivale al runtime del navegador.** El Dockerfile usa una fase builder Node y una fase final `nginx:stable-alpine` que copia `/app/build`. Las herramientas CRA/webpack y sus dependencias pueden afectar build/dev-server, sin que su sola presencia en el lock pruebe que están en el bundle servido o en nginx. No se construyó ni escaneó esa imagen; tampoco se comprobó cuál es el despliegue final efectivo.

Trivy informa una ocurrencia frontend HIGH sin versión corregida: **CVE-2026-85393, node-forge 1.4.0**, relacionada con verificación RSA PKCS#1 v1.5. Registrar seguimiento del advisory; la falta de FixedVersion no demuestra imposibilidad de mitigación.

## 10. Hallazgos prioritarios y aplicabilidad

Las versiones siguientes son las resueltas en package-lock, no una inspección del node_modules en ejecución. Se conserva la severidad de Trivy. El CSV consolidado incluye todos los hallazgos, su referencia, alcance, corrección y limitaciones.

### backend: CVE-2026-90711 — proxy-addr

- Versión en lock: **2.0.7**; severidad Trivy **CRITICAL**.
- Alcance: `PRODUCCION_SEGUN_LOCK`; relación `indirect`.
- Versiones corregidas reportadas: `2.0.8`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `express@5.2.1 → proxy-addr@2.0.7`.
- Advisory oficial: [CVE-2026-90711](https://github.com/jshttp/proxy-addr/security/advisories/GHSA-jqcg-44mw-7w3h).
- Aplicabilidad: Versión afectada presente en el lock. El advisory exige una configuración concreta de trust proxy/subred IPv6; no se verificó esa precondición ni se probó suplantación de IP.
- Evidencia de explotación: **no realizada**.

### backend: CVE-2026-111181 — body-parser

- Versión en lock: **2.2.2**; severidad Trivy **HIGH**.
- Alcance: `PRODUCCION_SEGUN_LOCK`; relación `indirect`.
- Versiones corregidas reportadas: `2.4.0, 1.20.9`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `express@5.2.1 → body-parser@2.2.2`.
- Advisory oficial: [CVE-2026-111181](https://github.com/expressjs/body-parser/security/advisories/GHSA-27r3-jxmh-p828).
- Aplicabilidad: Presencia transitiva confirmada mediante Express. El impacto depende del parser y de aceptar cuerpos comprimidos; no se enviaron payloads ni se demostró caída del proceso.
- Evidencia de explotación: **no realizada**.

### backend: CVE-2026-102276 — brace-expansion

- Versión en lock: **1.1.14**; severidad Trivy **HIGH**.
- Alcance: `DESARROLLO_ADICIONAL`; relación `indirect`.
- Versiones corregidas reportadas: `5.0.10, 3.0.7, 2.1.5, 1.1.19`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `No hay ruta en el grafo de producción; apareció solo al incluir desarrollo`.
- Advisory oficial: [CVE-2026-102276](https://github.com/juliangruber/brace-expansion/security/advisories/GHSA-6j4f-fj2g-mc7p).
- Aplicabilidad: Solo apareció al incluir desarrollo. Riesgo a valorar para herramientas/CI y entradas no confiables; no equivale a exposición del servicio desplegado.
- Evidencia de explotación: **no realizada**.

### frontend: CVE-2026-9277 — shell-quote

- Versión en lock: **1.8.3**; severidad Trivy **CRITICAL**.
- Alcance: `PRODUCCION_SEGUN_LOCK`; relación `indirect`.
- Versiones corregidas reportadas: `1.8.4`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `react-scripts@5.0.1 → react-dev-utils@12.0.1 → shell-quote@1.8.3`.
- Advisory oficial: [CVE-2026-9277](https://github.com/ljharb/shell-quote/security/advisories/GHSA-w7jw-789q-3m8p).
- Aplicabilidad: En frontend llega por react-scripts → react-dev-utils. La inyección requiere objetos .op influenciables y pasar la salida a un shell; no se demostró alcanzabilidad de esa ruta.
- Evidencia de explotación: **no realizada**.

### frontend: CVE-2026-54466 — websocket-driver

- Versión en lock: **0.7.4**; severidad Trivy **CRITICAL**.
- Alcance: `PRODUCCION_SEGUN_LOCK`; relación `indirect`.
- Versiones corregidas reportadas: `0.7.5`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `react-scripts@5.0.1 → webpack-dev-server@4.15.2 → sockjs@0.3.24 → websocket-driver@0.7.4`.
- Advisory oficial: [CVE-2026-54466](https://github.com/faye/websocket-driver-node/security/advisories/GHSA-xv26-6w52-cph6).
- Aplicabilidad: Llega por react-scripts → webpack-dev-server → sockjs. El advisory trata encabezados de longitud del protocolo WebSocket antiguo; exposición/configuración no verificadas.
- Evidencia de explotación: **no realizada**.

### frontend: CVE-2026-90711 — proxy-addr

- Versión en lock: **2.0.7**; severidad Trivy **CRITICAL**.
- Alcance: `PRODUCCION_SEGUN_LOCK`; relación `indirect`.
- Versiones corregidas reportadas: `2.0.8`. Las listas incluyen ramas distintas; no implican actualizar ciegamente a cualquiera de ellas.
- Ruta confirmada desde producción: `react-scripts@5.0.1 → webpack-dev-server@4.15.2 → express@4.22.1 → proxy-addr@2.0.7`.
- Advisory oficial: [CVE-2026-90711](https://github.com/jshttp/proxy-addr/security/advisories/GHSA-jqcg-44mw-7w3h).
- Aplicabilidad: Versión afectada presente en el lock. El advisory exige una configuración concreta de trust proxy/subred IPv6; no se verificó esa precondición ni se probó suplantación de IP.
- Evidencia de explotación: **no realizada**.

Para proxy-addr, el advisory del mantenedor precisa un trust subnet IPv4 mapeado en IPv6 con prefijo inadecuado (u otra subred IPv6 equivalente); no basta con la presencia de Express. Para body-parser, el advisory describe cuerpos comprimidos con bytes sobrantes y tratamiento de errores; no se enviaron esos cuerpos para validarlo.

**Diferencia de severidad documentada:** Trivy clasifica **shell-quote CVE-2026-9277 como CRITICAL**, mientras el advisory oficial GHSA-w7jw-789q-3m8p lo presenta como **HIGH, CVSS 8.1**. Se mantienen ambas atribuciones; no se ajustan los conteos del JSON para forzar coincidencia. La condición depende de objetos `.op` influenciables pasados a quote() y posterior uso en shell.

## 11. Configuraciones

Se proporcionaron solo el Dockerfile del frontend y Compose de blackbox, sin expandir .env ni iniciar contenedores. Trivy reconoció **un archivo Dockerfile**, con **25 controles exitosos y 2 fallidos**.

| Control | Severidad | Resultado real | Interpretación acotada |
|---|---|---|---|
| DS-0002 — Image user should not be root | HIGH | FAIL | No se declara USER no root en el Dockerfile. Se requiere valorar compatibilidad de nginx/puertos y privilegios; no se demostró escape de contenedor. |
| DS-0026 — No HEALTHCHECK defined | LOW | FAIL | Falta HEALTHCHECK en el Dockerfile; no demuestra por sí solo caída ni invalida otros controles externos de salud. |

Referencias de controles: [DS-0002](https://avd.aquasec.com/misconfig/ds-0002), [DS-0026](https://avd.aquasec.com/misconfig/ds-0026).

**Compose blackbox: NOT_EVALUATED_UNSUPPORTED_TYPE.** Se suministró una copia del archivo pero no apareció como target reconocido. Hay cero hallazgos reportados para ese archivo y **no se concluye que sea seguro**. Los Compose I2/I3 quedaron excluidos como históricos. La revisión no abarcó Docker daemon, exposición real, permisos de contenedores en ejecución ni secretos.

## 12. Interpretación de riesgos

Prioridad de análisis humano: revisar los críticos/altos alcanzables en backend de servicio y los riesgos de cadena de herramientas frontend. La presencia en lock es evidencia suficiente para inventariar una versión afectada y planificar triage; no acredita por sí misma control de entradas, ruta vulnerable activa, superficie publicada o explotación. El mayor total frontend no es una comparación normalizada de inseguridad entre productos, porque sus grafos y contextos de uso difieren.

## 13. Limitaciones

- Snapshot de advisories del 29/11/2026. Nuevas CVE y correcciones pueden cambiar el resultado posterior.
- Coincidencia de versiones npm según lock y metadatos del escáner; potenciales falsos positivos/negativos, falta de reachability y contexto.
- Se omitió instalación de paquetes, análisis de bundle y escaneo de imágenes/base OS; no hay conclusión sobre vulnerabilidades de Node/nginx/Alpine desplegados.
- El modo offline-scan evita consultas para resolver dependencias; se usaron únicamente las relaciones ya presentes. La base y checks sí se descargaron previamente.
- Secret scanner deshabilitado; no es una certificación de ausencia de secretos en el producto. Los reportes compartidos se sanearon para no publicar código de configuración, home del usuario, credenciales o JWT.
- Compose no reconocido; no hay cobertura de configuración para ese target.
- No se contrastaron ni forzaron equivalencias con npm audit, ZAP o campañas anteriores.
- Checksum HTTPS verificado, firma Sigstore no validada de forma independiente.
- Las capturas muestran informes reales en Chrome, no una GUI de Trivy. El panel comparativo está identificado como visualización derivada de los JSON; los cinco HTML nativos se generaron con la plantilla oficial incluida en el release.

## 14. Recomendaciones sin implementación

1. Triar proxy-addr y body-parser del backend con el responsable: verificar configuración/uso, priorizar ramas corregidas compatibles y planificar pruebas de regresión.
2. Revisar la sostenibilidad de react-scripts/webpack-dev-server y las rutas de shell-quote/websocket-driver; restringir exposición de herramientas de desarrollo y confirmar qué alcanza el artefacto servido.
3. Gestionar actualizaciones mediante cambios revisados y pruebas autorizadas; no aplicar npm audit fix de forma automática.
4. Revisar USER no root y HEALTHCHECK con quienes operan la imagen, preservando compatibilidad y controles de salud del despliegue.
5. Dar seguimiento a node-forge sin FixedVersion y a diferencias de severidad entre fuentes.
6. Incorporar más adelante un gate SCA con política de aceptación documentada, deduplicación y excepciones justificadas; esa plataforma no se implementó en esta fase.

## 15. Conclusiones

Se completaron cuatro análisis reales con una única base de vulnerabilidades y una revisión de configuración compatible, conservando sus códigos de salida y hallazgos. Backend: 61/71 ocurrencias según alcance; frontend: 128/128. El Dockerfile produjo dos incumplimientos; Compose no estuvo cubierto. Se aportan datos para remediación futura, no una explotación demostrada ni una aprobación global de seguridad. Los repositorios permanecieron limpios y sin modificaciones.

## 16. Índice técnico de evidencias

- `tool/install.json`, `tool/checksums-official.txt`, ayudas y `tool/db-metadata.json`: herramienta/base/procedencia.
- `repository-identity.json`, `repository-integrity.json`: commits, ramas, hashes de inputs y preservación.
- `commands.json`, `logs/`: comandos efectivos, tiempos, salidas y el error de flag compatible documentado.
- `json/`: cuatro resultados de vulnerabilidades y configuración en copias saneadas. Los cuatro JSON originales sin modificación permanecen en el directorio remoto `results/`; sus hashes están en el manifiesto remoto.
- `severity-summary.json`, `TRIVY_HALLAZGOS_CONSOLIDADOS.csv`, `relevant-findings.json`, `dependency-classification.json`: consolidación reproducible.
- `native-html/`: cinco reportes Trivy convertidos con contrib/html.tpl oficial; no se reejecutó el escáner para generarlos.
- `index.html`: panel académico derivado, con enlaces a los JSON y HTML nativos. No representa una interfaz de Trivy.
- `capturas/`, `CAPTURAS_INDICE.md`, `capturas.csv`, `SHA256SUMS.txt`: evidencias gráficas reales y trazabilidad cuando se complete la captura en Windows.
- Ruta canónica remota: `~/lab/randomfates/reports/security/trivy/TRIVY-20261129T151051-0500/`.
- Copia local saneada: `QA-BB/evidencias/security/trivy/TRIVY-20261129T151051-0500/`.
- `SHA256SUMS.txt` es el manifiesto de entrega; no sustituye los archivos de evidencia.

## 17. Pies académicos de las figuras

Las figuras siguientes corresponden a la visualización derivada abierta en Chrome real. El archivo CAPTURAS_INDICE.md registra PID, HWND, fechas, rutas y hashes de los PNG realmente obtenidos; si una captura no se obtiene, debe quedar pendiente y no atribuirse un resultado visual inventado.

**Figura 1. Identificación de herramienta y procedencia.** Versión Trivy 0.76.2, snapshot de base y commits evaluados, presentados a partir de metadatos reales. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/01_HERRAMIENTA.png`.

**Figura 2. Backend — dependencias de producción.** Resumen real de 61 ocurrencias: 1 crítica, 13 altas, 42 medias y 5 bajas, según package-lock. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/02_BACKEND_PRODUCCION.png`.

**Figura 3. Backend — producción y desarrollo.** Resumen real de 71 ocurrencias. La inclusión de desarrollo añade 10 ocurrencias respecto del modo producción. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/03_BACKEND_DESARROLLO.png`.

**Figura 4. CVE prioritaria del backend.** proxy-addr 2.0.7 y CVE-2026-90711, ruta desde Express y corrección reportada; la precondición de explotación no fue demostrada. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/04_CVE_BACKEND.png`.

**Figura 5. Frontend — producción según lock.** Resumen de 128 ocurrencias. El alcance incluye herramientas alcanzables desde react-scripts y no certifica el contenido del bundle. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/05_FRONTEND_PRODUCCION.png`.

**Figura 6. Frontend — producción y desarrollo.** Los 128 resultados coinciden con producción por dependencias compartidas; la igualdad no implica ausencia de riesgo de desarrollo. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/06_FRONTEND_DESARROLLO.png`.

**Figura 7. CVE prioritaria del frontend.** shell-quote 1.8.3 y CVE-2026-9277; se documenta CRITICAL de Trivy y HIGH del advisory del mantenedor, sin explotación demostrada. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/07_CVE_FRONTEND.png`.

**Figura 8. Comparación y configuración.** Conteos de los cuatro análisis y dos incumplimientos Dockerfile; Compose blackbox queda explícitamente no evaluado. Fuente: elaboración propia con resultados reales de Trivy, visualización derivada en navegador. PNG previsto: `capturas/08_COMPARACION_CONFIGURACION.png`.

## Fuentes primarias

- [Release y binarios oficiales](https://github.com/aquasecurity/trivy/releases/tag/v0.76.2).
- [Cobertura Node.js de Trivy](https://trivy.dev/docs/latest/coverage/language/nodejs/).
- [Misconfiguración y tipos admitidos](https://trivy.dev/docs/latest/scanner/misconfiguration/).
- [Reportes y plantillas](https://trivy.dev/docs/latest/configuration/reporting/).
- Advisories de los mantenedores enlazados en cada hallazgo; se consultaron para precisar condiciones y la diferencia de severidad de shell-quote. Las ayudas locales conservadas fijan los flags realmente usados a 0.76.2.


## Cierre gráfico verificado

Se obtuvieron las **ocho figuras previstas** el 29/11/2026, entre 15:19:43 y 15:19:47, hora de Lima. Chrome PID 21656, HWND 67452. Las ocho imágenes se abrieron y revisaron visualmente; no se modificaron sus píxeles. Los títulos, pies académicos, fechas y hashes efectivos están en [CAPTURAS_INDICE.md](public/CAPTURAS_INDICE.md) y [capturas.csv](public/capturas.csv). Son capturas auténticas del panel derivado de datos reales; no son una GUI de Trivy ni evidencia de explotación.

## Limitación final de limpieza local

Chrome PID 21656 se cerró. Windows denegó retirar un archivo LOCK del perfil temporal incluso con la aplicación cerrada; la inspección de Restart Manager no identificó un proceso que lo retuviera. La eliminación del directorio temporal quedó parcial y se registra en `cleanup.json`. Ese directorio estuvo restringido por ACL y solo contenía informes saneados y el perfil temporal; esta fase no recuperó ni usó credenciales, OTP, JWT o fixtures. No se cerraron procesos ajenos ni se prolongó la fase con cambios de permisos del sistema. Los informes y ocho PNG archivados permanecen válidos.
