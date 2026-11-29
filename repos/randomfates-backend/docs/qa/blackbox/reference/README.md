# RandomFates — pruebas funcionales de caja negra en Bruno 4.4.0

Diseño: 2026-11-28. Estado de los 25 casos: **NOT_EXECUTED**. No se ha enviado ninguna petición a la API durante esta preparación. El 200 de `/health` comunicado previamente por el equipo es antecedente del entorno, no evidencia de ejecución de BB-API-001.

## Colección original identificada

La raíz contiene `opencollection.yml`, diez carpetas de módulos con `folder.yml`, 46 solicitudes HTTP `.yml` y `environments/Environment 1.yml`. Se usa **OpenCollection 1.0.0, YAML no empaquetado** (`bundled: false`), no el DSL `.bru`. Cada solicitud contiene `info`, `http`, `settings`, ejemplos de respuesta y `docs`. Los ejemplos no son aserciones ejecutables ni respuestas reales.

La colección original hereda bearer `{{token}}`. El entorno original define `baseUrl=http://127.0.0.1:13000{{apiPrefix}}` y `apiPrefix=/v1`; no contiene tokens en el archivo inspeccionado. Se conservaron ambos archivos y las 46 solicitudes sin modificaciones. `originales-sha256.json` registra los hashes previos de los 58 YAML originales, incluidos los diez `folder.yml`.

El inventario completo está en [inventario-original.csv](inventario-original.csv): método, URL, parámetros de ruta y consulta, campos deshabilitados, cuerpo disponible, autenticación, códigos de ejemplo y observaciones de cada operación. Los valores vacíos y `0` de los cuerpos importados son plantillas; no prueban obligatoriedad ni límites válidos. En `Listar sorteos` hay cuatro parámetros `state` deshabilitados que representan valores alternativos; no deben habilitarse simultáneamente sin revisar el contrato.

## Archivos añadidos y organización

```text
RandomFates Backend API/
├── opencollection.yml                    original, conservado
├── Health/, Auth/, Users/, ...           46 solicitudes originales
├── environments/
│   ├── Environment 1.yml                original, conservado
│   ├── BB-API - Lectura local.yml        nuevo; misma URL y convención
│   └── BB-API - QA aislado.yml           nuevo; URL vacía y escrituras bloqueadas
├── BB-API/
│   ├── folder.yml
│   ├── 01-Lectura/                       BB-API-001 a BB-API-017
│   │   ├── folder.yml
│   │   └── BB-API-xxx.yml                17 GET
│   └── 02-QA-aislado/                    BB-API-018 a BB-API-025
│       ├── folder.yml
│       └── BB-API-xxx.yml                7 POST y 1 GET posterior
└── QA-BB/
    ├── README.md                        esta guía y cobertura
    ├── casos.md                         fichas completas y aserciones
    ├── matriz-caja-negra.csv             25 filas; resultados observados vacíos
    ├── inventario-original.csv          46 operaciones
    ├── originales-sha256.json           referencia de integridad
    ├── validacion-estatica.md           verificaciones locales, sin ejecutar HTTP
    └── evidencias/README.md             convención de evidencias; sin capturas
```

Se añadieron únicamente escenarios prioritarios a la colección existente; no se importó OpenAPI ni se duplicaron las 46 operaciones. Cada caso tiene su ficha en la pestaña **Docs**, además de [casos.md](casos.md) y la [matriz CSV](matriz-caja-negra.csv). Los archivos Markdown y CSV son documentación, no solicitudes.

## Cobertura

| Módulo | Operaciones originales | Casos nuevos | IDs | Enfoque |
|---|---:|---:|---|---|
| Health | 2 | 1 | 001 | Disponibilidad y sobre JSON público |
| Auth | 7 | 5 | 002–004, 018–019 | Ausencia/formato de token, identidad, campo requerido y email inválido |
| Users | 4 | 2 | 005–006 | Rol USER rechazado y UUID administrativo inválido |
| Raffles | 8 | 9 | 007–011, 020, 023–025 | Paginación, inexistencia, propiedad, título y publicación |
| Participants | 4 | 1 | 012 | Búsqueda sin coincidencias y paginación |
| Prizes | 3 | 3 | 013, 021–022 | Lista propia y límite de cantidad 0/1 |
| Executions | 3 | 1 | 014 | Acceso a ejecución ajena |
| Results | 3 | 1 | 015 | Resultado privado inaccesible por ruta pública |
| Billing | 10 | 1 | 016 | Ausencia de suscripción vigente |
| Audit | 2 | 1 | 017 | KPIs administrativos rechazados a USER |
| **Total** | **46** | **25** | **BB-API-001 a BB-API-025** | **10 módulos; 17 operaciones distintas** |

Esto representa selección funcional de 17/46 operaciones, no cobertura exhaustiva del sistema. Incluye particiones válidas/inválidas, pares límite de página/tamaño 1/0, cantidad 0/1 pendiente de ratificación, omisión de campos, decisiones de acceso y transición DRAFT → ACTIVE. No se conocen longitudes máximas ni máximos de paginación: no se inventaron esos límites.

## Requisitos y oráculos

Los IDs `REQ-BB-*` son **trazabilidad local propuesta por la consultoría**, no requisitos oficiales recibidos. El único contrato de RandomFates disponible en esta carpeta son los YAML importados y sus descripciones. No se proporcionaron OpenAPI fuente, catálogo oficial de requisitos ni suite I2 completa. La columna `fuente_oraculo` distingue el contrato disponible de las suposiciones pendientes.

| Requisito local | Comportamiento a evaluar | Fuente y estado |
|---|---|---|
| REQ-BB-HEALTH-01 | Health público con estado y timestamp | Docs y ejemplo de Health |
| REQ-BB-AUTH-01 | Identidad requiere credencial válida | 401 de Consultar identidad |
| REQ-BB-AUTH-02 | Identidad corresponde a USER activo y no expone secretos | Docs y campos de identidad; no exposición como criterio QA |
| REQ-BB-AUTH-03 | Registro requiere email | Cuerpo de registro y 400; obligatoriedad a ratificar |
| REQ-BB-AUTH-04 | Login rechaza email malformado | Cuerpo de login y 400; formato a ratificar |
| REQ-BB-USERS-01 | Listado administrativo inaccesible a USER | Docs de Users y 403 |
| REQ-BB-USERS-02 | UUID administrativo malformado devuelve 400 | Docs: UUID validado, más 400 |
| REQ-BB-PAGE-01 | page/limit enteros con mínimo 1 | Campos de paginación y 400; mínimo propuesto pendiente de ratificación |
| REQ-BB-RAFFLES-01 | UUID válido inexistente devuelve 404 | Docs y 404 de Consultar sorteo |
| REQ-BB-RAFFLES-02 | Crear sorteo requiere title | Cuerpo y 400; obligatoriedad a ratificar |
| REQ-BB-RAFFLES-03 | Publicar requiere participantes/premios y produce ACTIVE público | Docs y 200/409 de Publicar sorteo; el ejemplo genérico DRAFT no sustituye la regla descrita |
| REQ-BB-OWNER-01 | USER no consulta recursos privados de otro usuario | Docs de propiedad y 403 |
| REQ-BB-PARTICIPANTS-01 | Búsqueda ausente devuelve conjunto vacío | Docs de búsqueda y esquema paginado |
| REQ-BB-PRIZES-01 | Lista de premios propios paginada | Docs y esquema paginado |
| REQ-BB-PRIZES-02 | quantity entero con mínimo 1 | **Propuesto, no definido en el importado**; 021/022 bloqueados hasta confirmación |
| REQ-BB-RESULTS-01 | Ruta pública excluye resultados privados | Docs de Consultar resultado público y 404 |
| REQ-BB-BILLING-01 | Sin suscripción vigente se devuelve data:null | Docs de Consultar suscripción activa |
| REQ-BB-AUDIT-01 | KPIs requieren rol administrativo | Docs y 403 de KPIs; confirmar segmento `/ops` |

El sobre JSON se comprueba con tipos reales (`success` booleano, `message` string, `data` o `error.code` según el caso). Los strings vacíos de los ejemplos no se copiaron como expectativas. El responsable debe ratificar estos criterios antes de emitir conclusiones de conformidad.

Se evitó repetir los recorridos completos de OTP, rotación de sesiones, PayPal, ejecución/ganadores y comprobación criptográfica. Los hallazgos citados por los originales permanecen pendientes de su gestión en I2: I2-F-001 (UUID malformado en sorteo), I2-F-002 (ejecución en DRAFT), I2-F-003/I2-F-006 (verificación), I2-F-004 (sesión tras desactivación), I2-F-005 (Premium expirado). Ningún caso nuevo espera un 500 ni da por correcta una conducta defectuosa. La deduplicación con I2 es preliminar porque no se entregó esa suite.

## Abrir y revisar en Bruno Desktop

1. En Bruno 4.4.0, usar **Open Collection** y seleccionar esta carpeta, la que contiene `opencollection.yml`. Si ya está abierta, comprobar que aparece `BB-API`; si el árbol no se actualiza, cerrar y reabrir la colección.
2. Abrir `BB-API / 01-Lectura` o `BB-API / 02-QA-aislado`. No importar de nuevo el contrato.
3. Abrir cualquier `BB-API-xxx`: revisar **Docs**, **Params**, **Body**, **Auth**, **Assert** y **Tests**. Los scripts de control están en **Script / Pre Request**.
4. Seleccionar `BB-API - Lectura local` para preparar lecturas. Replica la URL existente y añade solo variables de casos. También se puede usar `Environment 1` añadiendo los mismos nombres desde la interfaz, pero el archivo original se deja intacto en esta entrega.
5. Mantener `bbRunCase` vacío durante la revisión. Abrir archivos o cambiar de entorno no ejecuta la API.

## Variables, datos y precondiciones

Los dos entornos nuevos contienen todas las variables con valores vacíos salvo URL de lectura, prefijo y clasificación. Los tokens `bbTokenUser` y `bbTokenAdmin` se declaran con `secret: true`, sin valor en disco. Introducirlos únicamente en la pestaña **Secrets** del entorno desde Bruno. No copiarlos a Markdown, CSV, headers literales, capturas o comandos. No hay scripts que inicien sesión, capturen tokens ni los impriman.

| Variable | Dato que debe preparar el custodio mediante HTTP autorizado o proporcionar como fixture |
|---|---|
| bbTokenUser / bbUserId | Access token y UUID de USER activo; para 016, sin suscripción vigente |
| bbTokenAdmin | ADMIN activo, MFA reciente y acceso administrativo habilitado para 006 |
| bbOwnRaffleId | Sorteo propio existente para listar participantes/premios |
| bbMissingRaffleId | UUID válido confirmado inexistente; no basta con suponer que uno aleatorio no existe |
| bbForeignRaffleId | Sorteo privado existente de USER B, ajeno al token de USER A |
| bbForeignExecutionId | Ejecución existente de USER B, ajena al token de USER A |
| bbPrivateResultHash | Hash de resultado existente cuyo sorteo permanece privado; sin recomputación interna |
| bbPrizeRaffleId | Sorteo propio DRAFT editable, reservado para 021/022 |
| bbEmptyRaffleId | Otro sorteo propio DRAFT con cero participantes y cero premios para 023 |
| bbPublishRaffleId | Tercer sorteo propio DRAFT con participante, premio, configuración y permisos válidos para 024/025 |

La búsqueda de 012 usa `BB_API_NO_MATCH_20261128`; confirmar que no coincide con nombre, identificador o correo de ningún participante de ese sorteo. La preparación de datos no está automatizada y no se ha realizado: debe acordarse con el custodio. No se permiten consultas Prisma ni acceso directo a la base de datos.

Las guardas verifican presencia de variables y habilitación; no prueban por sí mismas rol, propiedad, estado, suscripción ni aislamiento real. Confirmar estas precondiciones antes de cada ejecución. Evitar variables globales, de colección, solicitud o runtime con los mismos nombres: podrían alterar la interpolación de los valores del entorno.

## Ejecutar individualmente, solo cuando exista autorización

1. Revisar en la matriz el ID, el oráculo y las precondiciones; registrar la autorización de entorno y alcance fuera de los archivos de credenciales.
2. Cargar únicamente los secretos y fixtures necesarios del entorno elegido. Para casos con token inválido o ausente se declara Auth explícita y no se hereda el bearer original.
3. Escribir el ID exacto, por ejemplo `BB-API-001`, en `bbRunCase` del entorno. Solo ese caso nuevo queda habilitado. No usar comodines.
4. Revisar método, URL resuelta y cuerpo. Pulsar **Send** en esa solicitud individual.
5. Leer el status y el JSON de respuesta; revisar **Assert/Assertions** y **Tests** en los resultados de la respuesta. Todas las filas deben quedar PASS para aprobar el caso; una sola FAIL impide aprobarlo. Los nombres de pruebas incluyen el ID del caso en las comprobaciones comunes.
6. Si hay error de precondición/guarda o no se envió la petición, conservar `NOT_EXECUTED` y registrar el motivo. Un PASS aislado de Assert no prueba que todos los Tests pasaron. No usar ejemplos guardados como evidencia.
7. Si la petición se envió y hay una divergencia funcional con precondiciones confirmadas, registrar FAIL y el HTTP real, incluso 500. Un fallo de conexión requiere registrar el bloqueo; no inventar un código HTTP ni resultado funcional.
8. Guardar evidencia saneada y completar fecha/hora, HTTP observado, resultado observado y ruta de evidencia en la fila del caso. Volver a dejar `bbRunCase` vacío al terminar.

No ejecutar la raíz de la colección ni las carpetas originales: conservan sus operaciones productivas y no tienen las guardas nuevas. Incluso un runner de los casos nuevos debe seleccionarse con cuidado: todos salvo el ID habilitado quedarán sin ejecutar. Para una primera ronda se recomienda Send individual.

## QA aislado: BB-API-018 a BB-API-025

Estos ocho casos se reservan para QA aislado; 018–024 envían POST y 025 consulta la transición persistida. Las solicitudes negativas también pueden causar efectos si hay un defecto, por eso no se ejecutan sobre el desarrollo actual.

Seleccionar `BB-API - QA aislado` y, solo tras autorización, completar:

- `baseUrl`: URL completa del QA aislado, terminada en `/v1`, o URL que use `{{apiPrefix}}`.
- `bbQaBaseUrl`: la misma URL completa y literal, terminada en `/v1`.
- `bbTargetClass=QA_ISOLATED`.
- `bbAllowWrites=AUTHORIZED_QA_ONLY`.
- `bbRunCase`: un único ID autorizado.
- Para 021/022 únicamente, `bbQuantityRuleConfirmed=INTEGER_MIN_1`, después de que el responsable ratifique esa regla.

Las guardas llaman `bru.runner.skipRequest()` y lanzan error cuando falta habilitación o datos. Para QA también exigen coincidencia de URL y bloquean `127.0.0.1:13000`, `localhost:13000` y `[::1]:13000`. No basta con renombrar un entorno: un puerto distinto solo es válido si el custodio confirma que conduce realmente a una instancia QA aislada. No se crea ese entorno ni su túnel en esta entrega.

Antes de 024, confirmar mediante `GET /raffles/:id` original, con autorización de lectura, que `bbPublishRaffleId` está DRAFT y preparar participante/premio mediante las operaciones HTTP existentes autorizadas. Registrar esa evidencia previa. Ejecutar 024 y luego cambiar `bbRunCase` a `BB-API-025`; la nueva consulta debe devolver ACTIVE, `isPublic=true` y `publicToken` no vacío. Si 024 falla, 025 queda NOT_EXECUTED por dependencia. El ejemplo genérico DRAFT de la importación no se acepta como éxito de publicación.

Después de 023, comprobar mediante consulta original autorizada que el estado sigue DRAFT y guardar esa evidencia complementaria; la aserción automática de 023 verifica HTTP 409 y estructura del error. Antes/después de 021 se puede listar premios para confirmar ausencia de creación; esa comprobación complementaria no está automatizada. 022 crea un premio real: guardar su ID en el registro QA y acordar su eliminación posterior mediante la solicitud DELETE original, solo con autorización. 024 hace público un sorteo sintético: acordar restablecimiento o retiro de los datos por el custodio. No hay limpieza automática ni encadenamiento de escrituras.

## Reportes y evidencias académicas

La matriz usa CSV UTF-8 con BOM y comas; en Excel, si no separa columnas automáticamente, importar desde **Datos → Desde texto/CSV**, UTF-8 y delimitador coma. La clave de relación es `id`.

Para capturas, seguir [evidencias/README.md](evidencias/README.md). Mostrar el ID, método, ruta, status y resultados Assert/Tests; anonimizar el JSON cuando corresponda. Nunca capturar la pestaña Secrets ni Authorization resuelto. Para 024/025 recoger el estado previo, respuesta de publicación y consulta posterior.

Con autorización de ejecución y exportación, abrir el **Collection Runner** únicamente desde la carpeta de casos seleccionada, comprobar sus solicitudes y el entorno antes de iniciar. Tras una corrida real, usar la opción de exportar/descargar resultados si está disponible en esa instalación/licencia. Elegir el formato ofrecido, guardar en `QA-BB/evidencias/` con fecha e IDs, revisar y sanear el contenido antes de compartir. La exportación YAML de una colección es una exportación de definición, no un reporte de resultados.

No se confirmó visualmente la disponibilidad de exportación de reportes del Runner en esta instalación. Si la interfaz no ofrece esa opción, registrar la limitación y conservar capturas más la matriz. La CLI ofrece generación de reportes según la documentación oficial, pero `bru` no está disponible en PATH en el entorno inspeccionado. No se instaló ni ejecutó y no se requiere para esta entrega. No se incluyen comandos que ejecuten la colección raíz ni que expongan tokens.

Los valores secretos se deben mantener en el almacén local de Bruno; aun así, revisar siempre capturas y reportes por datos personales y secretos. El informe académico debe poder seguir `BB-API-xxx → fila CSV → captura/reporte → incidencia`, sin incluir credenciales.

## Preparación de aserciones y límites

Cada caso incorpora tres aserciones declarativas y al menos tres Tests con Chai. Los Tests comprueban HTTP exacto, `Content-Type` JSON, tipos del sobre y las reglas específicas cuando corresponden. Las aserciones declarativas permiten ver status, éxito/error y mensaje en la interfaz. El Test de `success` exige booleano exacto; no basta con que un valor sea truthy/falsy. No hay mocks, acceso a servicios internos ni consultas directas de datos.

La compatibilidad del formato se contrastó con la documentación oficial y con el código de lectura YAML incluido en la instalación local **Bruno 4.4.0** (`resources/app.asar`, solo lectura): `runtime.scripts` con `before-request` y `tests`, `runtime.assertions`, `auth.type=none`, variables secretas y métodos `bru.getEnvVar`, `bru.interpolate`, `bru.runner.skipRequest`. No se necesita Developer Mode, bibliotecas externas ni dependencias adicionales para estas aserciones.

La [validación local de preparación](validacion-estatica.md) no equivale a ejecución en Bruno ni a aprobación funcional. Pendientes: ratificar requisitos derivados y límites; proporcionar fixtures/tokens; confirmar segmento `/ops`, MFA y permisos; disponer de QA aislado y autorización; validar apertura visual y ejecución real en Desktop; obtener capturas/reportes y comparar detalladamente con I2. No se evaluaron carga, concurrencia, rendimiento, aleatoriedad estadística, cobertura completa de esquema ni recuperación de infraestructura.

Referencias oficiales de sintaxis: [OpenCollection YAML](https://github.com/usebruno/bruno-docs/blob/main/opencollection-yaml/structure-reference.mdx), [variables secretas](https://docs.usebruno.com/secrets-management/secret-variables), [automatización y CLI](https://docs.usebruno.com/testing/automate-test/automate-test). La lectura del paquete local fija las capacidades empleadas a 4.4.0; no se asume que todas las funciones de documentación posterior estén disponibles.
