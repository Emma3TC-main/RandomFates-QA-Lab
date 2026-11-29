# RandomFates — Informe de ejecución E2E con Playwright

**Estado: E2E EJECUTADO.** Corrida `E2E-PW-20261129T153317-0500`. Fecha: 29 de noviembre de 2026, America/Lima (UTC−05:00).

Se ejecutaron 18 escenarios distintos y 20 invocaciones de prueba. El resultado final es **18 PASS, 0 FAIL, 0 BLOCKED y 0 NOT_EXECUTED**. La corrida inicial produjo 16 PASS y dos fallos del script; la repetición exclusiva de esos dos escenarios produjo 2 PASS. Los resultados iniciales se conservan y no se han reclasificado como aprobados.

## 1. Objetivo y alcance

Evaluar mediante un navegador real los flujos existentes de navegación, autenticación, consulta y control de acceso de RandomFates en Blackbox. La observación combina interfaz, URL, almacenamiento de sesión y respuestas HTTP reales del navegador. No se modificó el producto ni se implementaron funcionalidades.

Se excluyeron pagos, suscripciones, ejecución de juegos/sorteos, creación o eliminación de datos sintéticos, cambios de perfil y cambios administrativos. No se ejecutaron campañas anteriores ni herramientas de otras fases.

## 2. Entorno y aislamiento

| Componente | Configuración comprobada |
|---|---|
| Windows | Windows 10 IoT Enterprise LTSC, 10.0.19044, 64 bits |
| Frontend desde Windows | `http://127.0.0.1:5173` |
| API desde el navegador | `http://127.0.0.1:13001/v1` |
| Backend remoto | Proceso del puerto 3001, PID 188046 |
| Frontend remoto | Proceso del puerto 5173, PID 184265 |
| Destino DB del proceso Blackbox | `127.0.0.1:55434/randomfates_blackbox` |
| Backend | Rama `qa/lab-server`, commit `48bf31ee32752bf9d6b7505928738b0c0cafc8aa` |
| Frontend | Rama `main`, commit `bd6e7931b03004384ae14fd6116dabe46f766d80` |

Se comprobó la configuración efectiva de los procesos antes de autenticar. El preflight abrió la aplicación y observó `/v1/health` en el puerto 13001 con HTTP 200. Las 67 respuestas API registradas durante las pruebas provienen del mismo origen Blackbox. La validación final de disponibilidad devolvió 200 para frontend, health y health/db. No se abrieron consultas directas a PostgreSQL.

El destino de PostgreSQL se verificó en la configuración del proceso API, sin exportar su cadena de conexión. Esta es evidencia de configuración y disponibilidad; no constituye una inspección de filas de la base de datos.

## 3. Herramientas y compatibilidad

| Herramienta | Versión/decisión |
|---|---|
| Node.js | 22.23.2 |
| npm y npx | 10.9.8; se utilizaron los ejecutables `.cmd` en PowerShell |
| Playwright Test | 1.55.1, versión fijada en workspace QA independiente |
| Navegador | Google Chrome 158.0.8127.88, canal `chrome`, modo headed |
| Edge | No encontrado en las ubicaciones habituales consultadas |
| Navegadores descargados en esta fase | Ninguno |

El workspace es `%LOCALAPPDATA%\RandomFates-QA\playwright-e2e`. La instalación de tres paquetes QA no modificó dependencias del producto.

Se eligió Playwright 1.55.1 porque su [documentación de la versión](https://raw.githubusercontent.com/microsoft/playwright/v1.55.1/docs/src/intro-js.md) incluye Windows 10 y Node 22. Las versiones actuales documentan Windows 11 o posterior. El Chrome instalado es posterior al Chrome 140 contemplado por la [versión 1.55](https://playwright.dev/docs/release-notes#version-155): se verificó empíricamente el arranque y los escenarios, pero no se afirma que la pareja Playwright 1.55.1 / Chrome 158 esté certificada por el proveedor. Esta diferencia limita la generalización de compatibilidad.

## 4. Metodología y privacidad

Se inspeccionaron las rutas y los componentes existentes para seleccionar controles reales. Los localizadores usan roles, texto visible, tipos de entrada y etiquetas. El KPI usa su tarjeta contenedora real; no se compara con un valor fijo. No hay esperas arbitrarias con `waitForTimeout` ni reintentos automáticos.

Las pruebas corrieron con un worker, `fullyParallel: false`, `retries: 0`, contextos aislados, timeout de escenario de 65 segundos y expectativas de 10 segundos. Se utilizaron esperas por respuesta, URL y elementos visibles.

El laboratorio limita login a 10 peticiones por 15 minutos y OTP a 5 por 10 minutos. Las consultas reutilizan mediante `storageState` las sesiones legítimas obtenidas en la UI de E2E-007 (USER A) y E2E-015 (ADMIN). No se fabricaron JWT ni se inyectaron sesiones inventadas. Los contextos son independientes; la preparación de sesión es una precondición compartida explícita. E2E-009 utilizó otra sesión para cerrar sesión sin invalidar la de consulta. Este patrón coincide con la [reutilización de estado autenticado documentada por Playwright](https://playwright.dev/docs/auth).

Las credenciales sintéticas se recuperaron de forma filtrada desde el archivo privado Blackbox autorizado. Los OTP se correlacionaron por cuenta y por desplazamiento del log privado `0600`; nunca se enviaron a la consola. El log se truncó después de recuperar el OTP y antes de producir evidencia, conforme al README del laboratorio. Se confirmó su limpieza final.

No hubo mocks ni respuestas exitosas simuladas. Un control preventivo solo habría abortado escrituras ajenas a login/verify/logout/refresh o solicitudes hacia otra API local. **Se registraron cero abortos de ese control.** Las únicas escrituras observadas fueron cuatro login, tres verificaciones OTP y un logout, todas HTTP 200.

Los originales del runner, las sesiones, las trazas y los vídeos permanecen en una carpeta con ACL restringida fuera de OneDrive y del repositorio. Las capturas publicables se tomaron con máscaras de Playwright para entradas, correos e identidades visibles; las tablas de usuarios se enmascararon. Las copias JSON/JUnit/HTML conservan estados y tiempos reales, con identificadores y argumentos de campos ocultos. El HTML nativo publicable omite referencias a adjuntos privados; las capturas seguras se consultan mediante el índice de figuras.

## 5. Requisitos, casos y resultados

Las referencias funcionales son los contratos observables de `AppRouter.jsx`, `ProtectedRoute`, `AdminGuard`, `useStartNow`, las pantallas citadas y las respuestas REST. La trazabilidad QA previa está en `docs/work/QA_I2_REQUIREMENTS_TRACEABILITY.md`: CR-06 agrupa autenticación, RBAC, MFA y propiedad; CR-09 trata evidencias. No se atribuyen nuevos requisitos formales al producto ni se repite I2.

| Caso | Contrato y verificación principal | Resultado final |
|---|---|---|
| E2E-001 | Inicio 200, health Blackbox 200, `success=true`, `data.status=ok`, encabezado visible | PASS |
| E2E-002 | Navbar: Acerca y Contacto navegan y muestran contenido real | PASS |
| E2E-003 | `useStartNow`: Empezar ahora lleva al registro de un visitante; no enviar formulario | PASS, repetido |
| E2E-004 | Ruta desconocida muestra NotFound; Reiniciar la suerte vuelve al inicio | PASS |
| E2E-005 | ProtectedRoute redirige dashboard anónimo a login y no presenta el resumen | PASS |
| E2E-006 | Login USER A 200, desafío OTP y ausencia de access token final | PASS |
| E2E-007 | OTP real 200, sesión de rol USER y dashboard | PASS |
| E2E-008 | Dashboard autenticado y lista real de sorteos HTTP 200 | PASS |
| E2E-009 | Logout 200, eliminación de tokens locales y dashboard nuevamente protegido | PASS |
| E2E-010 | Cuenta consulta `/auth/me` 200; ID y correo coinciden con USER A y con la UI | PASS |
| E2E-011 | USER navega por Sorteos y catálogo de Minijuegos sin ejecutar juegos | PASS |
| E2E-012 | Lista incluye sorteo propio A, excluye privado B; URL ajena recibe 403 | PASS |
| E2E-013 | Login con campos vacíos muestra validación y no envía petición de login | PASS |
| E2E-014 | USER redirigido desde consola ADMIN; no se solicitan KPI administrativos | PASS |
| E2E-015 | ADMIN real, OTP y MFA reciente; `/ops/kpis` 200 y dashboard visible | PASS |
| E2E-016 | ADMIN consulta `/users` 200; aparecen las cuentas sintéticas A y B | PASS |
| E2E-017 | KPI Sorteos totales coincide con longitud de la respuesta API real | PASS, repetido |
| E2E-018 | Flujo representativo: sin errores JS, errores console, recursos fallidos ni HTTP inesperados | PASS |

La [matriz CSV](matriz-resultados.csv) conserva fecha UTC por escenario, duración, HTTP observados, precondiciones de sesión mediante el historial y enlace al registro por caso. [aserciones-nativas.csv](aserciones-nativas.csv) contiene **132 pasos `Expect` registrados**: 130 PASS y dos FAIL en todo el historial. Seleccionando el intento final de cada caso quedan **126 pasos Expect, todos PASS**. Los grupos de verificación en los JSON por caso complementan ese detalle. Los tiempos nativos y los del registro auditado pueden diferir por el teardown.

## 6. Datos sintéticos y precondiciones

Se usaron USER A y ADMIN para autenticación, USER B como referencia de propiedad ajena, el sorteo propio A, el privado B y sus recursos ya existentes. El manifiesto privado confirmó sus identificadores, sin publicarlos. No se autenticó USER B porque el control de acceso se evalúa desde USER A; no hizo falta obtener su contraseña.

E2E-008/010/011/012/014/017/018 requieren la sesión obtenida por E2E-007; E2E-016 requiere la obtenida por E2E-015. Si esas precondiciones no están disponibles en otra corrida, el helper marca BLOCKED mediante skip con razón explícita. En esta corrida no hubo bloqueos ni escenarios no aplicables.

## 7. Procedimiento y cronología comprobable

1. Verificar Windows, herramientas, navegador e identidad Blackbox, sin recrear túneles.
2. Instalar Playwright únicamente en el workspace QA y realizar preflight headed.
3. Enumerar 18 escenarios con el CLI antes de ejecutarlos.
4. Ejecutar la primera corrida con `npx.cmd playwright test`, guardando stdout y reportes en el área privada.
5. Diagnosticar dos errores del script y preservar sus versiones y resultados.
6. Ejecutar exclusivamente E2E-003 y E2E-017 con el entrypoint oficial Node del mismo Playwright.
7. Sanear copias, capturar reportes reales, verificar el alcance y archivar con SHA-256.

| Ejecución | Inicio America/Lima | Duración nativa | PASS | FAIL | Exit |
|---|---|---:|---:|---:|---:|
| attempt1, 18 escenarios | 2026-11-29 15:41:35.598 −05:00 | 59.776 s | 16 | 2 | 1 |
| attempt2, solo 003/017 | 2026-11-29 15:44:02.900 −05:00 | 5.676 s | 2 | 0 | 0 |

Un lanzamiento intermedio con `npx.cmd --grep` terminó en 255 porque `cmd` interpretó el carácter `|` como pipe. No inició tests. Se conserva `attempt2-launcher-exit.json`; el lanzamiento efectivo utilizó `node.exe .\node_modules\@playwright\test\cli.js`, evitando esa interpretación. Esto es un problema del lanzador, no del producto.

## 8. Análisis de fallos y observaciones

**AUT-01, E2E-003:** el script esperaba `/login`, pero el botón llegó a `/register`. Se contrastó el hook existente `src/hooks/useStartNow.js`, que prescribe registro para visitantes. Se corrigió la premisa del script, sin cambiar la regla del producto ni aprobar una expectativa fallida. Se conserva el FAIL inicial y la captura de registro observada; la nueva verificación comprueba registro y no envía datos.

**AUT-02, E2E-017:** la API devolvió un sorteo, pero el selector buscaba el valor del KPI dentro del contenedor del rótulo. El `h2` es hermano de ese contenedor en `KpiCard`. Se cambió únicamente el alcance del localizador al ancestro inmediato que contiene ese encabezado. La comparación dinámica con la respuesta real se mantuvo.

**Defectos funcionales confirmados en esta batería: ninguno.** Esto no acredita ausencia general de defectos. E2E-012 observó tres HTTP 403 legítimos para detalle, participantes y premios ajenos; los correspondientes mensajes console de recurso denegado se conservaron como resultado esperado del caso negativo. E2E-018 utilizó un flujo positivo separado y no tuvo esos errores.

Se observaron advertencias de React Router sobre futuros cambios de v7. No fueron excepciones JavaScript ni errores de red. Se documentan como mantenimiento pendiente; no se modificaron flags ni dependencias.

## 9. Evidencias gráficas

Hay **24 PNG publicables**: 21 capturas de aplicación y tres de reportes reales. Las máscaras se aplicaron durante la captura; no se reconstruyeron pantallas. El preflight y los screenshots automáticos de fallo permanecen privados y no se suman a esas 24 figuras.

El [índice de figuras](indice-figuras.csv) relaciona caso, acción, resultado esperado, observado, intento y archivo. Figuras principales:

| Figura | Archivo |
|---|---|
| Inicio | `artifacts/attempt1/E2E-001-home.png` |
| Navegación pública | `artifacts/attempt1/E2E-002-public-navigation.png` |
| Inicio del flujo OTP | `artifacts/attempt1/E2E-006-otp-challenge.png` |
| Área autenticada | `artifacts/attempt1/E2E-008-dashboard.png` |
| Cuenta | `artifacts/attempt1/E2E-010-account.png` |
| Control de propiedad | `artifacts/attempt1/E2E-012-foreign-denied.png` |
| Control USER/ADMIN | `artifacts/attempt1/E2E-014-user-admin-denied.png` |
| Dashboard ADMIN | `artifacts/attempt1/E2E-015-admin-dashboard.png` |
| Lectura ADMIN | `artifacts/attempt1/E2E-016-admin-users.png` |
| Resultado corregido del KPI | `artifacts/attempt2/E2E-017-api-kpi.png` |
| Resumen consolidado | `report-captures/reports-summary.png` |
| HTML nativo con fallos iniciales | `report-captures/native-attempt1.png` |
| HTML nativo de repetición | `report-captures/native-attempt2.png` |

## 10. Reportes, logs y trazas

| Artefacto | Ruta dentro de esta entrega |
|---|---|
| Resumen consolidado derivado de resultados reales | [index.html](index.html) |
| HTML nativo inicial saneado, 16 PASS / 2 FAIL | [reports/attempt1/html/index.html](reports/attempt1/html/index.html) |
| JSON inicial saneado | [reports/attempt1/results.json](reports/attempt1/results.json) |
| JUnit inicial saneado | [reports/attempt1/junit.xml](reports/attempt1/junit.xml) |
| HTML nativo repetición, 2 PASS | [reports/attempt2/html/index.html](reports/attempt2/html/index.html) |
| JSON repetición saneado | [reports/attempt2/results.json](reports/attempt2/results.json) |
| JUnit repetición saneado | [reports/attempt2/junit.xml](reports/attempt2/junit.xml) |
| Red, consola y verificaciones por escenario | `artifacts/attempt1/E2E-xxx.json`, `artifacts/attempt2/E2E-xxx.json` |
| Estado de archivos y servicios | [scope-verification.json](scope-verification.json) |
| Integridad de entrega | `SHA256SUMS.txt`, `transfer-verification.json` |

Originales privados en `%LOCALAPPDATA%\RandomFates-QA\playwright-e2e\runs\E2E-PW-20261129T153317-0500\private\`: dos `trace.zip`, dos `video.webm` y dos screenshots automáticos de fallo en `attempt1/test-results`. El HTML privado puede contener copias de esos mismos adjuntos; no se cuentan como trazas o vídeos adicionales. No hubo fallos en attempt2 que conservaran nuevos traces/vídeos. Las trazas autenticadas y estados de sesión no se transfieren. Para análisis autorizado local, usar el Trace Viewer del mismo workspace QA y mantener sus datos privados.

## 11. Repetibilidad

La carpeta `scripts/` contiene los tests finales, helpers, configuración, manifiesto de dependencias y scripts de preflight, transporte privado OTP, publicación y verificación. `scripts/attempt1/` conserva el script anterior a las dos correcciones.

Requisitos: servicios y túneles existentes, cuentas/fixtures Blackbox válidos, acceso SSH `neon`, Python existente, Node 22, Chrome existente y Playwright 1.55.1 ya instalado en el workspace QA con ACL privada. No ejecutar scripts directamente desde la colección Bruno ni desde el repositorio productivo.

Para otra corrida autorizada, desde PowerShell:

```powershell
# Elegir un RUN_ID nuevo y verificar antes que los servicios apuntan a Blackbox.
& '.\scripts\run-e2e.ps1' -RunId 'E2E-PW-AAAAMMDDTHHMMSS-0500'
```

El wrapper comprueba la versión y la ACL, crea otra carpeta, obtiene solo las credenciales sintéticas autorizadas, ejecuta preflight y lanza los tests. No instala herramientas, reinicia servicios, publica ni repite automáticamente. El orden del archivo establece las precondiciones de sesión sin multiplicar OTP. Antes de repetir una autenticación fallida, revisar límites y causas; no insistir para lograr PASS.

El comando exacto utilizado en la repetición de esta corrida fue:

```powershell
Set-Location "$env:LOCALAPPDATA\RandomFates-QA\playwright-e2e"
$env:RF_RUN_ID='E2E-PW-20261129T153317-0500'
$env:RF_ATTEMPT='attempt2'
node.exe '.\node_modules\@playwright\test\cli.js' test --grep 'E2E-003|E2E-017'
```

Ese ejemplo documenta el historial; no debe reutilizarse contra el mismo directorio de evidencias, pues sobrescribiría reportes del runner. Abrir reportes publicados no ejecuta tests. Puede usarse el `show-report` oficial sobre una carpeta HTML o abrir el resumen local; no requiere acceder a originales privados.

## 12. Riesgos y límites de interpretación

La muestra cubre 18 escenarios con un solo navegador, versión, viewport y entorno. No mide concurrencia, carga, accesibilidad exhaustiva, rendimiento bajo carga ni seguridad general. Los reportes console/red cubren el intervalo observado, no todas las rutas o peticiones posibles.

La pantalla NotFound pertenece a una SPA: se valida su contenido y retorno, no un HTTP 404 del servidor estático. La prueba de propiedad compara los fixtures A/B definidos; no demuestra ausencia de filtraciones en toda la API. No se probaron cambios de rol, MFA vencido, refresh por expiración, recuperación de contraseña ni login de USER B.

La ejecución excluye operaciones de negocio con escritura. Los flujos normales de login, OTP y logout sí generan registros de autenticación; no se afirma que la DB sea inmutable. No se consultaron tablas para intentar demostrarlo ni se limpiaron sesiones o fixtures. Las lecturas automáticas del frontend incluyen `/billing/plans` y `/billing/account`; sus efectos internos no se auditaron en esta fase.

La ACL privada protege los originales locales, pero estos requieren custodia y una política de retención del laboratorio. El saneado elimina adjuntos del HTML publicable para evitar divulgar datos de sesión; las evidencias de aplicación y los resultados numéricos se conservan por separado.

## 13. Recomendaciones sin implementar

Mantener un entorno Windows/navegador con combinación de versiones oficialmente soportada en una próxima campaña. Conservar el uso de sesiones reales reutilizables y contexto aislado para respetar límites OTP. Si el producto evoluciona, ofrecer etiquetas asociadas y regiones semánticas de KPI para reducir dependencia de la estructura del DOM. Revisar las advertencias de migración de React Router cuando exista una tarea de mantenimiento del producto.

Las escrituras y otros estados funcionales excluidos requieren alcance y autorización propios. No se inicia una fase adicional con esta entrega.

## 14. Conservación del alcance e integridad

Se verificaron por SHA-256 **314 archivos locales preexistentes**, **2242 archivos versionados del backend** y **147 del frontend**, sin cambios. Los estados Git de ambos repositorios siguen limpios y los commits no cambiaron. Se mantuvieron los mismos PID y destinos de servicio; no se hicieron commits, push, reinicios, migraciones o modificaciones de túneles. Los archivos nuevos pertenecen a QA; los originales Bruno permanecieron intactos.

Entrega local: `QA-BB/evidencias/e2e/playwright/E2E-PW-20261129T153317-0500/`.

Archivo remoto: `~/lab/randomfates/reports/e2e/playwright/E2E-PW-20261129T153317-0500/`.

La copia por SCP y la comparación remota de SHA-256 se documentan en `transfer-verification.json`. `SHA256SUMS.txt` cubre los archivos publicables de esta entrega salvo el propio manifiesto. Los metadatos de línea base guardados inicialmente en el directorio remoto son adicionales al paquete publicable.

## 15. Conclusión

Se completó la batería de consulta y autenticación autorizada con evidencias reales de navegador. Los 18 escenarios cumplieron sus expectativas finales; los dos problemas iniciales fueron errores de automatización identificados y preservados. El resultado permite sostener únicamente el comportamiento observado en estos escenarios y este entorno.

## 16. Anexos e índice

Anexo A: `matriz-resultados.csv`. Anexo B: `aserciones-nativas.csv`. Anexo C: `indice-figuras.csv` y sus PNG. Anexo D: HTML/JSON/JUnit de ambos intentos. Anexo E: scripts finales y snapshot inicial. Anexo F: verificaciones de entorno, privacidad, alcance y transferencia. Anexo G: `SHA256SUMS.txt`.
