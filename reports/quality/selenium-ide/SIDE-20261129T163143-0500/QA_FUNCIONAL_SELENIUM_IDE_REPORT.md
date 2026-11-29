# RandomFates — Pruebas funcionales complementarias con Selenium IDE

**ESTADO: SELENIUM IDE COMPLETADO.** Corrida `SIDE-20261129T163143-0500`, 29 de noviembre de 2026, America/Lima (UTC−05:00).

Se planificaron y ejecutaron **12 casos distintos** mediante la GUI real de Selenium IDE. Resultado final: **12 PASS, 0 FAIL, 0 BLOCKED y 0 NOT_APPLICABLE**. Se aprobaron **38 aserciones finales** y 133 comandos. El historial incluye un intento BLOCKED de SIDE-010, detenido y conservado; su única repetición terminó en PASS. Hubo **13 invocaciones nativas**, 12 eventos `finished` y un evento `stopped`. En todo el historial se ejecutaron **41 aserciones, todas aprobadas**; tres pertenecen al intento interrumpido. No se confirmó un defecto funcional de RandomFates.

## 1. Objetivo y alcance

Complementar Playwright con validaciones de registro, corrección y conservación de entradas, transiciones de mensajes, navegación mediante historial, recarga, remontaje de formulario y menú adaptable. Se trabajó con el frontend Blackbox accesible por los túneles existentes.

Las acciones de registro permanecieron en estados inválidos que regresan antes de `registerUser` o son rechazados por la validación HTML. No se completaron registros, login, OTP, pagos, sorteos ni cambios administrativos. No se crearon fixtures ni se accedió directamente a bases de datos. La consulta del flujo OTP sin desafío no equivale a una prueba de autorización del backend.

## 2. Justificación complementaria

La cobertura anterior incluyó navegación general, login/OTP, roles y lectura de datos. Esta batería seleccionó interacciones distintas: Playwright E2E-013 validó login vacío; SIDE-001 valida registro vacío. La recarga, el historial Atrás/Adelante, la limpieza de borradores y el menú adaptable no se habían comprobado allí. `matriz-resultados.csv` incluye una columna de diferencia frente a Playwright para cada caso.

Se seleccionaron 12 de los escenarios candidatos, adaptados a funciones existentes. No se añadieron SIDE-013/014 autenticados: esas variantes de roles ya tenían cobertura y habrían requerido otra preparación de sesiones. No son casos pendientes de esta batería de 12 ni se contabilizan como NOT_APPLICABLE.

## 3. Herramienta, modalidad y compatibilidad

| Elemento | Identificación real |
|---|---|
| Aplicación | Selenium IDE, independiente Electron |
| Instalación | `C:\Program Files\Selenium IDE\Selenium IDE.exe` |
| FileVersion y package.json | **4.1.0-beta.3** |
| ProductVersion / About visible | **4.1.0.0** |
| Proveedor declarado | Repositorio SeleniumHQ/selenium-ide; CompanyName del ejecutable: Todd |
| Proceso | **PID 1764** |
| Ventana del editor | **HWND 1837302**, clase `Chrome_WidgetWin_1` |
| Ventana inicial | Splash HWND 1509498; después se abrió Project Editor |
| Navegador usado | **Electron 45.2.2 / Chromium 156.0.8078.80**, integrado |
| Motor | side-api, side-model y side-runtime 4.1.0-beta.3; selenium-webdriver 4.52.0 |
| Proyecto nativo | **SIDE 3.0** |
| Node del sistema | 22.23.2 |
| Windows | Windows 10 IoT Enterprise LTSC, build 19044 |

La [release oficial correspondiente](https://github.com/SeleniumHQ/selenium-ide/releases/tag/v4.1.0-beta.3) identifica esta distribución. La aplicación funcionó en el Windows existente: se verificaron grabación, carga/guardado y reproducción. Esto es comprobación empírica de la combinación instalada, no una certificación de todas sus funciones.

Chrome 158 está instalado en el sistema, pero **no fue el navegador de esta ejecución**. Se utilizó el driver Electron incorporado y no se invocó ChromeDriver externo ni se instaló otra herramienta. Las conclusiones de renderizado corresponden a Chromium 156 integrado. El About muestra ProductVersion sin el sufijo beta; por eso se distinguen ambos metadatos.

## 4. Entorno Blackbox

Frontend: `http://127.0.0.1:5173`. API configurada en el proceso frontend: `http://127.0.0.1:13001/v1`. El proceso API remoto del puerto 3001 estaba configurado contra `127.0.0.1:55434/randomfates_blackbox`.

Backend: rama `qa/lab-server`, commit `48bf31ee32752bf9d6b7505928738b0c0cafc8aa`. Frontend: rama `main`, commit `bd6e7931b03004384ae14fd6116dabe46f766d80`. API y frontend conservaron los PID 188046 y 184265 respectivamente. `scope-verification-remote.json` registra configuración y conservación; no se exportaron cadenas de conexión con credenciales.

## 5. Grabación y reproducción

Se creó un proyecto desde CREATE PROJECT en la instalación existente. Se configuró la URL base Blackbox y se inició el recorder mediante su botón. Se grabaron acciones reales de navegación a registro, clic y desplazamiento, incluida la validación vacía visible. `recording-original.json` conserva los cinco comandos capturados, sin atribuirles un resultado PASS: una grabación sin aserciones no constituye una prueba aprobada.

Antes de la ejecución formal se depuró un clic incidental sobre HTML y se sustituyeron selectores de clase del recorder por atributos estables del formulario. A partir de esa grabación y de la inspección limitada se prepararon 12 casos en formato 3.0 y se cargaron por la función nativa Load Project. La copia final se guardó mediante la función de guardado de Selenium IDE en `RandomFates-Complementaria.side`.

Los auxiliares seleccionaron pruebas y pulsaron **PLAY real en la GUI**. La API instalada `sideAPI` se usó para edición/guardado, selección y observación de eventos `onStepUpdate`/`onPlayUpdate` con `addListener`. No se asignaron resultados de reproducción al estado de la herramienta. Los JSON conservan los estados emitidos por su motor; las capturas proceden de los píxeles Windows del PID/HWND identificado. Playwright no participó en esta fase.

La suite tiene Parallel y Persist Session desmarcados. Se ejecutó de forma secuencial por PLAY individual; cada caso abre explícitamente su ruta inicial. No se presume que cada PLAY cree un contexto de navegador completamente nuevo. La muestra es anónima y las condiciones se establecen en cada caso.

## 6. Selección, precondiciones y datos

Se contrastaron Register.js, las condiciones del flujo OTP y el menú existente, además de la documentación anterior. La batería requiere Blackbox activo y ausencia de sesión. SIDE-011 requiere viewport integrado menor de 1024 px; el observado fue aproximadamente 955 × 449 px, condicionado por los paneles de IDE.

Se usó `side.consultoria@example.invalid` como correo ficticio y cadenas de prueba `Negativa8A`, `Negativa8B`, `1234567` y `7654321`. No son credenciales de una cuenta creada. Se conservaron en el proyecto para que las particiones negativas sean reproducibles. No se obtuvo ninguna contraseña Blackbox, JWT u OTP.

SIDE-012 sustituye el candidato de sesión finalizada por una condición real y disponible: falta de desafío OTP. No se fabricó un desafío ni se afirma haber probado expiración real de una sesión autenticada. El candidato de Atrás/Adelante se adaptó al historial Chromium integrado mediante `executeScript`, porque este IDE independiente no proporciona los botones de la ventana Chrome 158.

## 7. Matriz de casos

La [matriz completa](matriz-resultados.csv) contiene objetivo, precondiciones, pasos con datos, técnica, esperado, observado, estado, evidencia, diferencias de cobertura e historial. `case-design.json` conserva el diseño previo con NOT_EXECUTED; el estado definitivo se encuentra en la matriz y los resultados nativos, no en ese diseño histórico.

| Caso | Verificación principal | Aserciones finales | Resultado |
|---|---|---:|---|
| SIDE-001 | Registro vacío muestra el mensaje propio y permanece en registro | 2 | PASS |
| SIDE-002 | Email incorrecto produce typeMismatch y mensaje HTML nativo | 3 | PASS |
| SIDE-003 | Corrección de email recupera su validez; campos restantes siguen rechazados | 3 | PASS |
| SIDE-004 | Contraseñas distintas: mensaje y conservación de los tres valores | 4 | PASS |
| SIDE-005 | Historial Atrás/Adelante entre Acerca y Contacto | 2 | PASS |
| SIDE-006 | Recarga real conserva ruta y contenido; navigation.type es reload | 2 | PASS |
| SIDE-007 | Regresar a registro desde login reinicia los valores locales | 4 | PASS |
| SIDE-008 | Volver desde NotFound restaura Contacto mediante historial | 2 | PASS |
| SIDE-009 | Longitud 7 rechazada; campos y botón continúan editables/habilitados | 4 | PASS |
| SIDE-010 | Diferencia → longitud → campo vacío; reemplazo de mensajes | 5 | PASS tras una repetición |
| SIDE-011 | Menú compacto abre, navega a Contacto y se cierra | 4 | PASS |
| SIDE-012 | Sin desafío OTP: retorno a login y ausencia del campo OTP | 3 | PASS |
| Total | 12 casos | **38** | **12 PASS** |

## 8. Procedimiento de ejecución y espera

Se guardó primero la grabación original y se cargó la suite. SIDE-001 se reprodujo como comprobación inicial; pasó con dos aserciones nativas. Se continuó secuencialmente hasta SIDE-010. Ante su bloqueo se detuvo el motor desde STOP, se conservaron datos y captura y se corrigió el script. Solo ese caso se repitió. SIDE-011 y SIDE-012 se ejecutaron después por primera vez.

Las esperas se basan en visibilidad, estado o eventos. El proyecto final declara 10000 ms para cada `waitForElementVisible`; no contiene comandos `pause`. El `setTimeout(..., 0)` de SIDE-006 encola una recarga y después se comprueba que sea una navegación de tipo reload; no es una espera fija para dar por terminado el caso. El auxiliar consulta el ciclo nativo nuevo antes de aceptar un resultado terminal.

Se conservaron `.side` original grabado, fuente anterior a la corrección, observaciones intermedias y snapshots completos en el directorio privado. La entrega incluye los resultados por caso, la captura del bloqueo, la observación temprana de la repetición y su finalización, sin borrar el historial.

## 9. Resultados y trazabilidad nativa

| Medida | Resultado |
|---|---:|
| Casos planificados / ejecutados distintos | 12 / 12 |
| PASS finales | 12 |
| FAIL / BLOCKED / NOT_APPLICABLE finales | 0 / 0 / 0 |
| Invocaciones PLAY observadas | 13 |
| Eventos finished / stopped | 12 / 1 |
| Comandos aprobados en los intentos finales | 133 |
| Aserciones finales aprobadas | 38 |
| Aserciones ejecutadas en todo el historial | 41, todas passed |
| Intentos históricos BLOCKED | 1 |

`native-playback-events.json` contiene los eventos observados. `native-final-results.json` conserva el estado nativo. `aserciones.csv` deriva de 41 eventos nativos `onStepUpdate` en estado passed; no cuenta cada espera como si fuera una aserción. `historial-ejecucion.csv` separa los 13 intentos. Los tiempos por caso incluyen la observación del auxiliar y no son una medición de rendimiento de la aplicación.

La GUI dejó todos los casos en verde. En SIDE-010, el objeto combinado de Selenium IDE conserva texto de un aborto anterior aunque su estado final sea passed. No se borró ese metadato: el evento nuevo `finished`, los 18 comandos passed y las cinco aserciones del segundo intento permiten distinguir el resultado final del texto histórico retenido.

## 10. Análisis del bloqueo y de la automatización

**TOOL-SIDE-001 — Borrado vacío con el driver Electron.** En el primer SIDE-010, `type` con cadena vacía dejó el DOM vacío, pero la validación posterior siguió mostrando el error de longitud. El caso esperaba la validación de campos vacíos y no la obtuvo. Se registró BLOCKED y se detuvo; no se aprobó la caracterización del mensaje incorrecto.

El comando nativo `type` hace `clear()` y solo envía teclas cuando el valor no está vacío. Para este campo controlado se sustituyó únicamente ese borrado por End y siete Backspace reales mediante `sendKeys`. La validación esperada permaneció igual. La repetición pasó por los tres mensajes previstos y sus cinco aserciones. Se clasifica como incidencia de automatización/compatibilidad del driver, sin confirmar un defecto funcional de RandomFates.

**TOOL-SIDE-002 — Límite de espera.** El primer proyecto no especificaba el valor individual de timeout en `waitForElementVisible`. En el runtime instalado se convierte mediante parseInt; dejarlo vacío no proporcionó el límite esperado. El watcher del auxiliar alcanzó 80 segundos y el STOP se aplicó posteriormente durante la investigación; los eventos conservan los tiempos reales. Se explicitó 10000 ms en 29 esperas y se mantuvieron las comprobaciones funcionales. No se repitieron los nueve casos ya aprobados porque esas ediciones solo acotan las esperas.

**TOOL-SIDE-003 — Observación temprana de repetición.** El observador leyó inicialmente un estado skipped retenido antes de que terminara el segundo PLAY. Se conservó esa lectura. Sin volver a pulsar PLAY, se observaron su prep/playing/finished nuevos y todos sus comandos aprobados. El auxiliar se corrigió para exigir un ciclo nuevo antes de aceptar un estado final. Hubo exactamente dos prep para SIDE-010, no una tercera repetición para conseguir PASS.

**Defectos funcionales confirmados: ninguno.** El bloqueo y las incidencias de observación quedan visibles como problemas de automatización, no se atribuyen al producto ni se ocultan bajo el resultado final.

## 11. Diferencias con Playwright y límites de permisos

La batería no vuelve a ejecutar E2E-001…018. Reutiliza el conocimiento de rutas, pero prueba otras transiciones y estados. No repite login/OTP real, consultas ADMIN, propiedad A/B ni lectura de sorteos. SIDE-008 usa historial desde NotFound en vez del enlace de retorno inicial; SIDE-011 utiliza el modo compacto que no se probó en el viewport previo de 1440 px.

SIDE-012 comprueba una restricción del flujo de interfaz sin desafío. No demuestra autorización del backend, manejo de JWT vencidos ni seguridad de MFA. El registro negativo tampoco acredita toda la política de contraseñas del backend, porque no se enviaron registros válidos.

## 12. Runner, formatos y limitaciones

Se encontró **selenium-side-runner 4.0.13** global, con requisito Node >=16. Se consultaron `--version` y `--help`, conservadas en los TXT de entrega; esos comandos terminaron en cero y **no ejecutaron tests**. No se instaló otro runner ni se forzó compatibilidad de versión. No se validó por ejecución la compatibilidad de ese CLI con este proyecto SIDE 3.0 y el driver Electron de IDE 4.1.0-beta.3.

Se decidió conservar la GUI como ejecución autoritativa y evitar duplicarla por CLI. La ayuda instalada ofrece salida JSON y no incluye `--output-format` JUnit. No se produjo JUnit ni se atribuyó al runner la ejecución de la GUI. La [documentación genérica del runner](https://www.selenium.dev/selenium-ide/docs/en/introduction/command-line-runner) describe otras versiones; las opciones reales consultadas prevalecen para esta entrega.

En File se verificaron Load Project, Save Project y Save Project As; el guardado `.side` se ejercitó realmente. Los JSON de resultados proceden de la API nativa observada y los CSV se derivan de ellos. No se verificó un exportador JUnit en la GUI ni se promete exportación de código a lenguajes por la mera presencia de paquetes instalados.

La muestra usa el navegador integrado y un viewport condicionado por los paneles. No cubre Chrome 158 externo, otros navegadores, accesibilidad exhaustiva, estados de datos autenticados ni todas las resoluciones. La limpieza y el historial pueden comportarse de otra forma en otras distribuciones de Selenium IDE. La suite final requiere SIDE 3.0; no se convirtió a formatos de extensiones antiguas.

## 13. Recomendaciones sin implementar

Mantener el borrado mediante eventos de teclado para campos controlados cuando `clear()` no sincronice la validación. Especificar timeouts por comando y basar la recolección en eventos nuevos de inicio/finalización. Custodiar el intento bloqueado junto al resultado corregido.

Para una futura ejecución CLI, comprobar primero su versión, formato SIDE y driver, con un RUN_ID nuevo. No actualizar herramientas ni convertir proyectos como parte de la mera consulta de estas evidencias. No se modificó el producto para facilitar localizadores o conseguir aprobaciones.

## 14. Conclusiones y estado del entorno

Se completó una batería complementaria real de 12 casos con Selenium IDE independiente, 38 aserciones finales y 12 PNG auténticas. El único intento detenido se explicó, preservó y resolvió cambiando el script. El resultado permite sostener las transiciones observadas en esta combinación de herramienta y navegador, sin generalizar a seguridad o calidad global del sistema.

Se verificaron por hash los **451 archivos locales preexistentes**, los **2242 archivos versionados del backend** y los **147 del frontend**, sin cambios. Los repositorios remotos conservaron rama, commit y estado limpio; los procesos y destinos Blackbox siguieron iguales. No se reiniciaron servicios, modificaron túneles o dependencias productivas ni se hicieron commits o push.

No se accedió directamente a la DB y no se completaron acciones de negocio. No se afirma inmutabilidad absoluta de la DB: las cargas normales de páginas pueden tener efectos internos que no se auditaron aquí. No se inició Lighthouse ni otra fase.

## 15. Índice de capturas

| Figura | Archivo | Evidencia |
|---|---|---|
| SIDE-F01 | `captures/00-tool-about.png` | About auténtico de Selenium IDE |
| SIDE-F02 | `captures/01-project-suite.png` | Suite, casos y configuración secuencial |
| SIDE-F03 | `captures/02-recording-validation.png` | Grabación de validación vacía |
| SIDE-F04 | `captures/SIDE-001-attempt1.png` | Comandos y aserciones PASS |
| SIDE-F05 | `captures/SIDE-002-attempt1.png` | Formato de email y validación nativa |
| SIDE-F06 | `captures/SIDE-004-attempt1.png` | Conservación tras error |
| SIDE-F07 | `captures/SIDE-005-attempt1.png` | Recuperación de navegación |
| SIDE-F08 | `captures/SIDE-010-attempt1-blocked.png` | Bloqueo original, sin PASS |
| SIDE-F09 | `captures/SIDE-010-attempt2.png` | Única repetición aprobada |
| SIDE-F10 | `captures/SIDE-011-attempt1.png` | Interacción adaptable comprobada |
| SIDE-F11 | `captures/SIDE-012-attempt1.png` | Flujo OTP sin precondición |
| SIDE-F12 | `captures/11-native-results-summary.png` | Resumen nativo de doce casos |

`indice-capturas.csv/json` vincula figura, caso, acción, esperado, observado, fecha UTC, PID, HWND y SHA-256. Las capturas proceden del escritorio Windows; no se reconstruyó una interfaz mediante HTML ni imágenes generadas. Los previews intermedios quedaron privados.

## 16. Anexos, entrega y reproducción

El [proyecto nativo](RandomFates-Complementaria.side), la [matriz](matriz-resultados.csv), el [historial](historial-ejecucion.csv), las [aserciones](aserciones.csv) y [summary.json](summary.json) constituyen la entrega principal. `results/` conserva intentos nativos; `native-playback-events.json` conserva el flujo observado. `script-corrections.json` relaciona cambios del script, no cambios del producto. `runtime-versions.json`, `tool-identification.json`, `runner-help.txt` y `runner-version.txt` identifican el entorno.

Entrega local: `QA-BB/evidencias/functional/selenium-ide/SIDE-20261129T163143-0500/`.

Entrega remota: `~/lab/randomfates/reports/quality/selenium-ide/SIDE-20261129T163143-0500/`.

Los originales completos permanecen bajo `%LOCALAPPDATA%\RandomFates-QA\selenium-ide\SIDE-20261129T163143-0500` con ACL privada. No se transfieren perfiles, sesiones ni referencias privadas. La copia publicable se verifica mediante `privacy-verification.json`, `SHA256SUMS.txt` y `transfer-verification.json`.

Para consultar o repetir con autorización:

1. Abrir la misma instalación de Selenium IDE y usar **File → Load Project** para `RandomFates-Complementaria.side`.
2. Confirmar URL base `http://127.0.0.1:5173`, Blackbox activo y driver integrado Electron. Mantener un viewport menor de 1024 px para SIDE-011.
3. Seleccionar un caso en Tests y pulsar PLAY; inspeccionar colores, mensajes y aserciones. La suite tiene ejecución secuencial.
4. Para otra corrida, usar nuevos directorios de resultados y otro RUN_ID. No sobrescribir este historial ni relanzar los auxiliares contra esta carpeta.
5. Mantener los datos negativos del proyecto: cambiar ambas contraseñas por datos válidos y enviar registro queda fuera del alcance autorizado.

Los auxiliares registran cómo se operó la GUI y cómo se observaron sus eventos. No constituyen una plataforma nueva de pruebas ni sustituyen Selenium IDE. Abrir las evidencias no ejecuta la batería.
