# Expediente de rendimiento JMeter — RandomFates

## 1. Propósito, alcance y naturaleza del expediente

Este directorio conserva la evidencia recibida para **TP-10** y los escenarios
**PERF-01** y **PERF-02**. La evidencia caracteriza el comportamiento del
backend en un ambiente local y aislado de QA; no representa capacidad de
producción ni acredita por sí sola el criterio **CR-07**.

El material forma parte de una consultoría académica de aseguramiento de
calidad: el equipo consultor observa, verifica y documenta, pero no desarrolla
ni corrige el producto. Un HTTP exitoso no equivale automáticamente a
cumplimiento de rendimiento.

- **PERF-01:** carga controlada de operaciones de lectura de la API, con
  escalones de 5, 10, 25 y 50 hilos, más una línea base de 1 hilo.
- **PERF-02:** creación y ejecución de sorteos independientes bajo 10, 25 y 50
  hilos, con hasta tres iteraciones por usuario y 10 participantes por sorteo.

Quedaron fuera del alcance producción, servicios externos, PayPal, correo real
y las pruebas especializadas I3 de concurrencia, atomicidad e integridad.

Los archivos extraídos se conservan sin modificar. `README.md`,
`provenance-map.csv`, `evidence-index.csv` y `EXTRACTED_SHA256SUMS` son
documentos derivados posteriores a la recepción.

## 2. Ambiente y configuración documentados

La evidencia indica una ejecución en Windows el **26 de noviembre de 2026**, en
hora de Lima (UTC-5), con:

- Apache JMeter 5.6.3 en modo no gráfico;
- backend Express/TypeScript compilado, servido localmente por el puerto 3000 y
  prefijo `/v1`;
- PostgreSQL local mediante Prisma y Docker;
- frontend apagado durante las mediciones;
- JMeter, backend y base de datos compartiendo el mismo equipo;
- pausa aleatoria de 0 a 200 ms entre solicitudes, salvo la línea base;
- JTL en formato CSV y dashboards HTML generados por JMeter.

El paquete no completa el commit exacto del backend usado, la confirmación de
reinicios entre corridas ni las capturas previstas de CPU y memoria. Por ello,
los resultados son comparativos para ese equipo y no cifras absolutas o
extrapolables a producción.

La configuración original está en
[`config/randomfates-perf.jmx`](config/randomfates-perf.jmx). Contiene TG-00
(baseline), TG-01 (PERF-01), TG-02 (PERF-02) y un TG-03 opcional para
concurrencia sobre un sorteo compartido. No se ejecutó JMeter durante esta
integración documental.

## 3. Estructura física y navegación

```text
jmeter/
├── config/                         plan JMeter original
├── execution/{context,logs,scripts}/
├── results/
│   ├── valid/{baseline,perf01,perf02}/
│   ├── discarded/<corrida>/        seis corridas excluidas
│   └── aggregate/                  resúmenes CSV
├── integrity/                      SQL y resultados históricos
├── evidence-index.csv              catálogo por corrida
├── provenance-map.csv              correspondencia archivo a archivo
├── EXTRACTED_SHA256SUMS             hashes de evidencia organizada
├── SHA256SUMS                       hash del ZIP
└── performance.zip                 paquete original recibido
```

Cada carpeta de corrida contiene su JTL y `dashboard/index.html`, junto con
todos los CSS, JavaScript, fuentes e imágenes requeridos. El punto de entrada
para localizar evidencia es [`evidence-index.csv`](evidence-index.csv). Los
dashboards deben abrirse en un navegador local; el JTL es la evidencia primaria.

**Limitación del material recibido:** determinados CSS originales referencian
recursos gráficos decorativos que no están incluidos en el ZIP fuente. Los
dashboards se conservan sin modificación, exactamente como fueron recibidos.

## 4. Corridas clasificadas

### Corridas válidas

| Corrida | Escenario | Hilos | Duración observada | Errores JTL |
|---|---|---:|---:|---:|
| `baseline` | línea base de lectura | 1 | 60 s | 0 |
| `perf01-5h` | PERF-01 | 5 | 150 s | 0 |
| `perf01-10h` | PERF-01 | 10 | 150 s | 0 |
| `perf01-25h` | PERF-01 | 25 | 150 s | 0 |
| `perf01-50h` | PERF-01 | 50 | 150.1 s | 0 |
| `perf02-10h` | PERF-02 | 10 | 13.2 s | 0 |
| `perf02-25h` | PERF-02 | 25 | 20.2 s | 0 |
| `perf02-50h` | PERF-02 | 50 | 41.6 s | 0 |

Las fechas y duraciones se contrastaron con los `timeStamp` de los JTL. Los
conteos de
[`resumen-por-corrida.csv`](results/aggregate/resumen-por-corrida.csv)
coinciden con sus archivos fuente. «Válida» significa que la corrida pertenece
al conjunto técnico analizable; no es un veredicto normativo.

### Corridas descartadas

El subdirectorio [`results/discarded/`](results/discarded/) contiene seis JTL y
seis dashboards completos:

- `perf02-5h.jtl`;
- `perf02-10h.jtl` y `perf02-10h-v2.jtl`;
- `perf02-20h.jtl`;
- `perf02-25h-v2.jtl`;
- `perf02-50h-v2.jtl`.

No deben mezclarse con las corridas válidas. La documentación de origen las
atribuye a una versión defectuosa del script de prueba que no repetía la carga
de participantes en las iteraciones segunda y tercera, con errores posteriores
409 y 500. Ese comportamiento no confirma un defecto del producto. También se
documenta como hipótesis pendiente de reproducción manual una respuesta 500 a
un identificador mal formado; no se registra aquí como defecto confirmado.

## 5. Inventario, procedencia y fuentes de verdad

El ZIP contiene 2.213 entradas: **1.804 archivos reales** y 409 directorios.
Los archivos ocupan **70.581.283 bytes** sin comprimir y se agrupan en:

- `randomfates-perf.jmx`: plan JMeter con línea base, PERF-01, PERF-02 y un
  grupo TG-03 opcional;
- `correr-todo.ps1` y `correr-perf02.ps1`: scripts históricos de ejecución;
- 14 JTL: 8 válidos y 6 descartados;
- 14 dashboards HTML: 8 válidos y 6 descartados, con 127 archivos cada uno;
- `resumen-por-corrida.csv` y `resumen-por-label.csv`: resúmenes derivados;
- `verificacion-integridad.sql`: una consulta de solo lectura;
- `verificacion-integridad-resultado.csv` y
  `verificacion-integridad-resumen.md`: contraste JTL/base de datos;
- `jmeter.log` y documentos de contexto y ambiente.

La fuente primaria para resultados temporales y funcionales es cada **JTL**.
Los dashboards y CSV de resumen son productos derivados. Para integridad, la
fuente disponible es el resultado conservado de la consulta SQL junto con su
resumen; esta recepción no volvió a ejecutar PostgreSQL ni JMeter.

[`provenance-map.csv`](provenance-map.csv) tiene una fila por cada archivo y
registra ruta original, ruta definitiva, nombre, tamaño, hashes de origen y
destino, categoría, corrida y observación. Existe correspondencia uno a uno:
1.804 entradas, 1.804 destinos únicos y 1.804 hashes coincidentes. No se
omitieron archivos ni se sobrescribieron nombres.

## 6. Consulta correcta de resultados

1. Verificar el ZIP con [`SHA256SUMS`](SHA256SUMS).
2. Localizar la corrida y sus rutas en
   [`evidence-index.csv`](evidence-index.csv).
3. Consultar [`results/aggregate/`](results/aggregate/) para duración, errores,
   promedio, p95 y máximo, y contrastar cada cifra con su JTL.
4. Abrir el `dashboard/index.html` de la corrida en un navegador local.
5. Para PERF-02 válida, consultar [`integrity/`](integrity/) junto con el JTL.
6. Excluir siempre `results/discarded/` del análisis de aceptación.

Los JTL contienen peticiones individuales y controladores de transacción. No se
deben sumar ambos como muestras independientes. Para un flujo completo se usa
la etiqueta de transacción; para un endpoint, su etiqueta individual.

## 7. Métricas observadas e interpretación técnica

Estas cifras son observaciones, no objetivos ni veredictos de aceptación.

### PERF-01

- La transacción `Read flow transaction` presentó p95 de 42, 47, 82 y 1,441 ms
  con 5, 10, 25 y 50 hilos, respectivamente.
- El volumen total registrado aumentó hasta 25 hilos y se estancó o disminuyó a
  50 hilos.
- Entre 25 y 50 hilos, el p95 de `Read database health` subió de 11 a 224 ms y
  el de `Read public result by hash` de 26 a 506 ms.
- No se registraron muestras fallidas en las corridas válidas de PERF-01.

La combinación evidencia degradación en el entorno local entre 25 y 50 hilos,
aunque no un fallo funcional de las solicitudes medidas. Sin telemetría de CPU,
memoria, event loop, conexiones o PostgreSQL no se puede atribuir el cuello de
botella a un componente específico.

### PERF-02

- La transacción completa `PERF-02 create and execute one raffle` presentó p95
  de 1,747, 4,329 y 10,089 ms con 10, 25 y 50 hilos.
- La petición individual `Execute raffle` presentó p95 de 650, 1,097 y 2,805 ms
  y máximos de 671, 1,122 y 2,961 ms en esos mismos escalones.
- Las corridas válidas registraron 30, 75 y 150 ejecuciones exitosas, sin
  muestras fallidas.

El paquete propone, pendiente de aprobación, errores inferiores al 1 %, p95 de
lecturas inferior a 500 ms y p95 de ejecución inferior a 2 s. Esos valores no
son criterios oficiales acreditados. En particular, el escalón de 50 hilos
supera el objetivo propuesto para `Execute raffle`, aunque termine con HTTP
exitoso.

### Integridad observada

Las fuentes conservadas son el SQL histórico de solo lectura, que no se ejecutó
durante esta integración, el
[`CSV de resultado`](integrity/verificacion-integridad-resultado.csv) y el
[`resumen metodológico`](integrity/verificacion-integridad-resumen.md).

El resultado conservado contrasta 255 muestras `Execute raffle` exitosas con
255 ejecuciones `SUCCESS` en PostgreSQL dentro de las ventanas consultadas. No
registra otros estados, ejecuciones exitosas sin resultado, hashes vacíos,
grupos de hash duplicado ni sorteos con más de una ejecución exitosa dentro de
ese alcance.

La consulta no puede atribuir resultados huérfanos a los usuarios o ventanas de
PERF-02 porque el modelo no ofrece el vínculo requerido. Los campos de huérfanos
y coincidencia total quedaron sin valor; no equivalen a cero. Por ello, la
integridad completa no queda demostrada.

## 8. Evaluación documental y fuentes de trazabilidad

El catálogo [`evidence-index.csv`](evidence-index.csv) permite construir la
matriz sin abrir el ZIP y separa escenario, corrida, hilos, estado técnico,
JTL, dashboard, agregados, integridad, resultado observado, limitaciones y
evaluación normativa.

- **PERF-01:** ejecutado técnicamente; degradación observada a 50 hilos;
  evaluación normativa pendiente.
- **PERF-02:** ejecutado técnicamente en 10, 25 y 50 hilos, con contraste de
  integridad parcial; evaluación normativa pendiente.

- **TP-10:** pruebas ejecutadas y expediente directamente consultable; cierre
  de suficiencia pendiente por ausencia del commit del SUT, telemetría de
  recursos y confirmación de reinicios/condiciones entre corridas.
- **CR-07:** **no aprobado ni reprobado por esta integración**. Requiere
  evaluación formal frente al escenario definido, integridad y ausencia de
  caída sostenida. La referencia de 200 ms aplica al tiempo real solo si esa
  capacidad está habilitada; su aplicabilidad debe confirmarla la autoridad del
  plan.

La evidencia JMeter no sustituye los casos I3 de concurrencia determinista,
atomicidad e integridad. I3-F0 continúa siendo diseño estático sin ejecución y
este expediente no inicia I3-F1.

## 9. Integridad del contenedor y revisión de seguridad

El ZIP superó la prueba CRC y no contiene rutas absolutas de extracción,
componentes `..`, separadores inseguros, enlaces simbólicos ni entradas
cifradas. El mapeo no presenta colisiones exactas, por mayúsculas/minúsculas o
normalización Unicode.

El barrido no detectó claves privadas, JWT, encabezados Bearer/Basic, claves de
proveedores ni credenciales reales. Sí existen rutas locales de Windows,
metadatos locales de ejecución y correos sintéticos de prueba. Su conservación
fue autorizada exclusivamente en este repositorio privado y restringido. No se
autoriza publicación o redistribución sin revisión adicional.

## 10. Integridad criptográfica y preservación

- Original recibido: `incoming/performance.zip` en el workspace de la
  consultoría (almacenamiento privado, fuera del repositorio backend).
- Copia de recepción: `docs/evidence/performance/jmeter/performance.zip`.
- SHA-256 de ambos archivos:
  `59cf8c709000bb74acd9f8f8c43cebda524106ff430f636147f46fe3f0301eb5`.
- Tamaño: 17,424,019 bytes.

La copia es idéntica byte a byte al original. El ZIP no fue modificado,
eliminado ni recomprimido. [`EXTRACTED_SHA256SUMS`](EXTRACTED_SHA256SUMS)
contiene exactamente 1.804 hashes de archivos organizados y se verifica desde
esta carpeta con:

```bash
sha256sum --check EXTRACTED_SHA256SUMS
```

Los documentos derivados indicados en la sección 1 no forman parte de ese
manifiesto, para no confundirlos con evidencia recibida.

## 11. Limitaciones y pendientes

1. Mantener el original y su hash en el repositorio privado autorizado.
2. Completar commit del backend, reinicios entre corridas y evidencia de CPU/RAM.
3. Incorporar, si existe, telemetría sincronizada de aplicación y PostgreSQL.
4. Formalizar los umbrales aplicables y evaluar CR-07 sin equiparar éxito HTTP
   con cumplimiento de rendimiento.
5. Conservar válidas y descartadas separadas, y no sumar transacciones con sus
   peticiones hijas.
6. Resolver metodológicamente la verificación de resultados huérfanos.
7. Mantener TP-10 en revisión de suficiencia e I3 sin ejecutar hasta una
   autorización explícita posterior.
