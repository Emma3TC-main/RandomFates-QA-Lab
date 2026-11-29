# Validación local de preparación

Fecha: 2026-11-28. Esta validación inspecciona archivos y compila sintaxis JavaScript sin ejecutar los scripts, la colección ni solicitudes HTTP. **No constituye evidencia de PASS funcional.**

| Comprobación | Resultado observado |
|---|---|
| Integridad SHA-256 de originales | 58 YAML coinciden con la referencia previa: 46 solicitudes, 10 carpetas, colección y entorno |
| Lectura YAML local | 88 archivos analizados: 58 originales y 30 nuevos |
| Casos y matriz | 25 IDs únicos, BB-API-001 a BB-API-025, rutas/métodos/endpoints/códigos concordantes |
| Estado inicial | 25 NOT_EXECUTED; HTTP, resultado, fecha y evidencia observados vacíos |
| Aserciones preparadas | 75 declarativas y 86 Tests definidos; ninguno ejecutado contra una respuesta |
| Sintaxis JavaScript | 50 scripts compilados con `node:vm.Script`, sin invocarlos: 25 guardas y 25 bloques Tests |
| Cuerpos JSON | Los cinco cuerpos configurados son JSON válido; las dos solicitudes POST de publicación no llevan cuerpo |
| Secretos | Entornos nuevos declaran dos nombres de token con `secret: true`, sin valores en archivo |
| Control de ejecución | Los 25 casos contienen guarda por ID, skipRequest y error; ocho contienen además controles QA |
| Valores predeterminados | bbRunCase y bbAllowWrites vacíos; URL QA vacía |
| Cobertura preparada | 10 módulos, 17 operaciones distintas; 17 lecturas y 8 casos QA, de los cuales 7 escriben |
| Texto | Textos generados corregidos y guardados en UTF-8; CSV con BOM |
| Red/API | Ninguna solicitud enviada; no se ejecutó la colección |

Herramientas locales usadas: Python y PyYAML previamente disponibles, Node.js y lectura del paquete de Bruno instalado. No se instalaron dependencias. El código del lector YAML y API de scripts de Bruno 4.4.0 se consultó en `resources/app.asar` en modo lectura. El parser de Desktop no se ejecutó y no se abrió ni verificó visualmente la interfaz de Bruno durante la preparación.

Se comprobaron ausencia de llamadas `bru.sendRequest`, `bru.runRequest`, `fetch`, carga de módulos externos y registro por consola en los scripts nuevos. Esto confirma el alcance del código preparado; no prueba permisos, fixtures, aislamiento ni respuestas del backend. Las guardas no sustituyen la autorización del custodio ni protegen las 46 solicitudes originales.
