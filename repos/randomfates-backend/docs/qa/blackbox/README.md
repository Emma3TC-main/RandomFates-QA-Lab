# RandomFates — expediente BB-API

Este directorio integra el paquete de pruebas funcionales de caja negra recibido desde Windows el 2026-11-29. La colección y las evidencias fueron producidas con Bruno CLI/Desktop 4.4.0. Durante esta integración no se ejecutaron pruebas, no se modificaron veredictos y no se alteraron los bytes de los artefactos preservados.

## Procedencia y recepción

| Dato | Valor |
|---|---|
| Paquete de origen | `incoming/RandomFates_BB_API_20261129.zip` en el workspace de QA |
| SHA-256 | `139f53406754c9fa331badb48a1266daf277c3ff8cca2c3acfe5f00344dd21fd` |
| Entradas del ZIP | 170 archivos |
| Integridad del ZIP | Verificada sin errores con `unzip -t` |
| Plataforma de origen | Windows; las rutas del ZIP usaban `\` como separador |
| Integración en Linux | 170 rutas validadas, sin rutas absolutas, `..`, colisiones normalizadas ni enlaces simbólicos |
| Archivos recibidos preservados aquí | 169; se omite únicamente el ZIP GUI redundante descrito más adelante |

El ZIP de origen permanece intacto en `incoming/`. La extracción previa se realizó en un directorio temporal vacío, con modo de no sobrescritura y verificación de confinamiento. Los separadores Windows se interpretaron como directorios Linux; no quedaron nombres de archivo con `\` literal.

## Contenido integrado

### Colección y casos

- [`bruno/opencollection.yml`](bruno/opencollection.yml): metadato OpenCollection 1.0.0.
- [`bruno/BB-API/`](bruno/BB-API/): 25 casos nuevos, `BB-API-001` a `BB-API-025`, distribuidos entre lectura y QA aislado.
- [`reference/casos.md`](reference/casos.md): fichas de los casos.
- [`reference/matriz-caja-negra.csv`](reference/matriz-caja-negra.csv): matriz acumulada y fuente del estado final recibido.
- [`reference/precondiciones-004-017.csv`](reference/precondiciones-004-017.csv): manifiesto de precondiciones.
- [`reference/PLAN_DESBLOQUEO.md`](reference/PLAN_DESBLOQUEO.md): plan de desbloqueo.
- [`reference/inventario-original.csv`](reference/inventario-original.csv), [`reference/originales-sha256.json`](reference/originales-sha256.json) y [`reference/validacion-estatica.md`](reference/validacion-estatica.md): inventario, hashes históricos y validación de preparación.
- [`reference/README.md`](reference/README.md): documentación original recibida.

La documentación original de diseño conserva referencias históricas al estado inicial `NOT_EXECUTED`. No se reescribió. Para el estado acumulado posterior se debe usar la matriz recibida y las evidencias de ejecución indicadas en este README.

### Evidencias CLI

Las evidencias están en `../../evidence/blackbox/`:

- `RUN-20261128T225035-0500-2a6df7f9/`: reportes de `BB-API-001`, `002` y `003`.
- `BLACKBOX-20261128T233214-0500-343add28/`: reportes de `BB-API-004`, `005`, `006`, `010`, `011`, `014`, `015`, `016` y `017`.

Cada uno de los 12 casos ejecutados conserva reportes HTML, JSON y XML/JUnit, además de los metadatos y salidas correspondientes a su corrida. Los nombres de corrida y de caso no fueron modificados.

### Evidencias GUI

- Carpeta: `../../evidence/blackbox/gui/GUI-BLACKBOX-20261128T234355-0500-3ba79905/`.
- Capturas: subdirectorio `capturas/`, con 12 PNG auténticos organizados en 10 figuras.
- Índice académico: `GUI_EVIDENCIAS_INDICE.md`.
- Trazabilidad tabular: `GUI_EJECUCION_RESULTADOS.csv`.

La figura `GUI-00` documenta la colección. Las figuras `GUI-01` a `GUI-09` corresponden a nueve reproducciones gráficas exitosas de casos que ya tenían resultado CLI: `BB-API-001`, `002`, `004`, `005`, `006`, `011`, `014`, `015` y `016`. Los casos `003`, `010` y `017` conservan evidencia CLI pero no reproducción GUI. El índice y el CSV GUI son la referencia detallada para la relación figura ↔ caso ↔ reporte CLI.

## Estado recibido

Los resultados se conservan sin reinterpretación:

| Estado | Cantidad | Casos |
|---|---:|---|
| PASS | 12 | 001–006, 010, 011, 014–017 |
| FAIL | 0 | — |
| BLOCKED | 5 | 007–009, 012 y 013 |
| NOT_EXECUTED | 8 | 018–025 |

Nueve de los 12 casos PASS cuentan también con reproducción gráfica PASS. Los cinco casos bloqueados y los ocho no ejecutados no deben presentarse como probados ni aprobados.

## Integridad y preservación

Durante la recepción se recalcularon los hashes disponibles:

- `RUN-20261128T225035-0500-2a6df7f9/sha256.json`: 29 de 29 archivos presentes coinciden.
- `BLACKBOX-20261128T233214-0500-343add28/sha256.json`: 76 de 76 archivos presentes coinciden.
- `GUI-BLACKBOX-20261128T234355-0500-3ba79905/SHA256SUMS.txt`: 12 de 12 PNG coinciden y se decodifican como PNG.

`reference/originales-sha256.json` conserva 58 hashes históricos correspondientes a la colección original. Esos 58 YAML originales no forman parte del paquete transferido, por lo que su manifiesto se preserva pero no puede revalidarse contra archivos ausentes en esta integración.

El paquete incluía además `QA-BB/evidencias/gui/GUI-BLACKBOX-20261128T234355-0500-3ba79905.zip`, con SHA-256 `db4b0557f36dc9f719ca741d04871ba221a90a1f68a00b9ca89a77107961c396`. Su integridad fue verificada y sus 24 archivos resultaron idénticos byte a byte a la carpeta GUI extraída. Para evitar duplicación no se copió ese ZIP interno; permanece recuperable dentro del ZIP de origen en `incoming/`. Se conserva la carpeta extraída completa.

## Privacidad

La acreditación recibida en `privacy-verification.json` se contrastó puntualmente antes de integrar. En `control.py`, `gui_control.py`, `gui_session.py`, `command.json`, `command-sanitized.json`, `observations.json`, `source-before.json`, `stdout.txt`, `stderr.txt` y los reportes HTML, JSON y XML no se identificaron claves privadas, JWT, tokens Bearer residuales, cookies de sesión, claves de proveedor ni credenciales literales.

Las menciones a autenticación en scripts y comandos saneados son nombres de variables, lógica de control o marcadores redactados. Los identificadores de casos, corridas, procesos, ventanas y fixtures son identificadores técnicos o sintéticos, no secretos de autenticación. No fue necesario excluir artefactos del directorio destinado a Git. Las evidencias originales no fueron editadas para producir esta conclusión.

## Alcance de la colección y restricciones de reproducción

El paquete recibido contiene los 25 casos nuevos bajo `BB-API/` y el metadato `opencollection.yml`. No contiene las 46 solicitudes originales importadas de OpenAPI ni los entornos con credenciales. Por ello, este expediente no debe presentarse como una colección autónoma completamente configurada cuando esas solicitudes, entornos, secretos, fixtures o autorizaciones sean necesarios para reproducir un escenario.

Una eventual reproducción deberá reconstruir de forma autorizada la colección base y sus entornos, aportar credenciales mediante el almacén seguro de Bruno y respetar las precondiciones y el plan de desbloqueo. Esta integración no autoriza nuevas ejecuciones, no inicia I3-F1 y no cambia el estado de los cinco casos `BLOCKED` ni de los ocho `NOT_EXECUTED`.
