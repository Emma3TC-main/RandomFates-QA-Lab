# Plan mínimo de desbloqueo BB-API-004 a 017

Estado: **planificación; 14 casos BLOCKED**. No autoriza preparación de cuentas, sesiones, datos ni entornos. No se ejecutaron HTTP ni Bruno CLI en esta reconciliación. Solo se añadieron este plan y `precondiciones-004-017.csv`.

## Fuentes y reconciliación

Se leyeron los 14 YAML completos de `../BB-API/01-Lectura/`, sus aserciones y Tests, la matriz vigente `matriz-caja-negra.csv` y las fichas de `casos.md`. El inventario original se consultó únicamente para identificar operaciones de preparación ya documentadas. No se revisó código productivo ni se abrió otra auditoría.

Se toman como hechos del análisis remoto comunicados por el equipo: no existen cuentas, sesiones ni fixtures reutilizables confirmados; no hay ADMIN confirmado; los fixtures I2 se eliminaron; la base de desarrollo contiene datos históricos y no es descartable. No se vuelven a comprobar esos hechos mediante acceso a servicios o datos. Una cuenta nombrada en documentación no acredita existencia, actividad, rol ni sesión vigente.

La matriz vigente conserva 001–003 PASS y 004–017 BLOCKED. Las etiquetas NOT_EXECUTED de `casos.md` y de Docs en los YAML pertenecen al diseño inicial; no sustituyen la matriz y los reportes de ejecución. No se modificó ninguna de estas fuentes ni los resultados históricos.

Los identificadores `REQ-BB-*` del manifiesto son referencias locales de consultoría. No se recibieron IDs oficiales ni se considera que el análisis remoto haya ratificado los límites funcionales propuestos. Se conserva exactamente cada HTTP esperado del YAML: no se rebajan expectativas para desbloquear casos.

## Manifiesto

[precondiciones-004-017.csv](precondiciones-004-017.csv) contiene 14 filas, una por ID, con método, endpoint, HTTP esperado, requisito local, rol, autenticación, nombres de variables, fixture, propiedad, estado previo, dependencias, categorías, bloqueo y condición concreta de desbloqueo. CSV UTF-8 con BOM, delimitador coma; listas internas separadas por punto y coma.

No contiene valores de contraseñas, OTP, JWT, hashes de resultados ni tokens. Las referencias a variables son solo nombres. `ejecutable_sin_autenticacion=SI` significa que la petición del caso es anónima; no significa que pueda prepararse sin cuentas ni fixtures.

## Clasificación operativa

Las categorías se superponen. B significa que el caso consume una sesión USER; no garantiza que esa sesión sea su única dependencia.

| Categoría | Casos | Cantidad | Dependencia principal |
|---|---|---:|---|
| A. Sin cuentas ni fixtures adicionales | Ninguno | 0 | Ninguno de 004–017 está listo en esas condiciones |
| B. Con sesión sintética USER autorizada | 004, 005, 007–014, 016, 017 | 12 | Cuenta A USER activa y sesión legítima; según caso, también C/E/F |
| C. Dos cuentas para propiedad/autorización | 011, 014 | 2 | A solicita; B es propietario confirmado y distinto |
| D. ADMIN real y MFA reciente | 006 | 1 | ADMIN persistido y sesión legítima con MFA vigente |
| E. Recursos sintéticos de sorteo/ejecución/resultado | 011–015 | 5 | Sorteos A/B y cadena de ejecución/resultado B |
| F. Regla funcional pendiente de ratificación | 007–009, 012, 013 | 5 | Paginación mínima y, en 013, cantidad de premio |

015 es anónimo, pero necesita un resultado privado existente: un 404 con una referencia inventada no comprueba privacidad. 010 necesita un UUID válido **confirmado ausente**, que es un dato controlado de entrada, no un sorteo que deba crearse; por eso no se cuenta como recurso existente en E. 006 necesita ADMIN, pero no un usuario objetivo existente: su parámetro de ruta ya es deliberadamente malformado.

F incluye tanto el rechazo de cero en 008/009 como la aceptación y estructura de `page=1, limit=1` en 007/012/013. La guía inicial describía el mínimo como propuesto. Además, el Test de 013 recorre los premios y exige `quantity` entero y al menos 1; esa regla no está explícitamente definida por el importado. La guarda de confirmación de cantidad añadida a 021/022 no existe en 013: el control pendiente de 013 es operativo, sin modificar el YAML. No se debe elegir una lista vacía para ocultar esta incertidumbre.

## Conjunto mínimo compartido

Se propone un único QA aislado, con custodio e inventario de recursos de la fase. No se crea aquí ni se presupone vacío. Su URL deberá confirmarse antes de usarla; el túnel actual a desarrollo no pasa a ser QA por cambiarle el nombre a un entorno.

Con `bbTokenUser` asociado siempre a A durante los casos, el mínimo previsto es:

| Elemento lógico | Cantidad mínima | Reutilización y restricciones |
|---|---:|---|
| Cuenta A | 1 | USER activa; sin suscripción activa vigente; solicitante en 004/005/007–014/016/017 |
| Cuenta B | 1 | USER distinta de A; propietaria de los recursos ajenos de 011/014 y resultado de 015 |
| Cuenta administrativa | 1 | ADMIN real separado; solo necesario para 006 y para preparación que legítimamente lo requiera |
| Sorteo A | 1 | Propio, DRAFT recomendado; compartido por 012/013 mediante `bbOwnRaffleId` |
| Sorteo B | 1 | Ajeno a A; privado al consultar 011 y al evaluar 015; compartido por 011/014/015 |
| Participante B | 1 | Mínimo candidato para publicar/ejecutar el sorteo B con un ganador |
| Premio B | 1 | Mínimo candidato compatible con configuración y regla de cantidad ratificada |
| Ejecución B y resultado B | 1 de cada uno | Producidos por un flujo de estado válido; reutilizables en 014/015 |
| UUID ausente controlado | 1 dato, cero recursos | Para 010; reserva y confirmación de ausencia por custodio |

**Mínimo previsto: tres cuentas, dos sorteos, un participante, un premio, una ejecución y su resultado**, más el dato ausente. Es una estimación de preparación condicionada a permisos, entitlements y flujo de privacidad admitidos; no confirma que esos datos existan ni que una configuración arbitraria sea válida. B debe poder realizar el flujo con su rol autorizado; si sus entitlements no lo permiten, resolverlo con el custodio antes de crear nada. No activar suscripciones, usar proveedores de pago ni cambiar roles para resolverlo sin autorización explícita.

Las fichas admiten sorteo A sin participantes y lista de premios vacía. Ese mínimo puede comprobar conjunto vacío y sobre paginado, pero la búsqueda sobre un sorteo ya vacío no discrimina el filtro y el `forEach` de 013 no verifica propiedad/cantidad de ningún elemento. Para evidencia más sustantiva se recomienda **un participante A no coincidente y un premio A**, además de los de B: dos participantes y dos premios en total. Es preparación adicional de los mismos casos, no una ampliación de suite; necesita inclusión expresa en la autorización de escrituras.

No hace falta una cuenta distinta para cada caso. No se reutiliza A como ADMIN ni se le activa una suscripción: 004 exige rol USER y 016 ausencia de suscripción vigente. Las dos cuentas USER y ADMIN son tres identidades diferentes; no se infiere el rol a partir de campos de un JWT sin contrastarlo con la identidad persistida observada mediante HTTP.

## Dependencias de preparación

Los nombres P-* siguientes son actividades propuestas, no casos nuevos ni solicitudes creadas.

| Dependencia | Preparación o decisión pendiente |
|---|---|
| P-REGLAS-PAGINA | Responsable ratifica mínimos, rechazo de cero y estructura/tipos de `meta.pagination` usados en 007/008/009/012/013 |
| P-REGLA-CANTIDAD | Responsable ratifica `quantity` entero >=1 ya exigido por 013; no modificar expectativas para aprobarlo |
| P-SEGMENTO | Custodio confirma disponibilidad de rutas administrativas y que KPIs está en `/ops`; no lanzar 017 sobre una ruta desconocida |
| P-USER-A | Crear/proveer A en QA autorizado, confirmar actividad y USER, obtener sesión real y vincular `bbUserId` |
| P-SIN-SUSCRIPCION | Registrar procedencia de A sin suscripción y no realizar altas/activaciones Billing sobre A; verificar estado mediante lectura autorizada |
| P-USER-B | Crear/proveer B distinto de A y obtener sesión de propietario para preparar y comprobar sus recursos |
| P-ADMIN | Custodio provee ADMIN persistido mediante mecanismo oficial autorizado en QA; sesión con MFA reciente |
| P-AUSENTE | Custodio reserva UUID válido que no corresponda a recursos del inventario QA controlado; no inferir ausencia del mismo 404 que se evalúa |
| P-SORTEO-A | Crear un sorteo propio de A; mantener estado estable y, si se autoriza, participante no coincidente y premio A |
| P-SORTEO-B | Crear un único sorteo propio de B; documentar titularidad y privacidad; preparar participante y premio |
| P-EJECUCION-B | Ejecutar B desde un estado válido; conservar referencia de la ejecución y comprobarla como B |
| P-RESULTADO-B | Obtener referencia real del resultado por canal HTTP del propietario y confirmar `isPublic=false` en el sorteo asociado |

No hay una dependencia estricta de resultados entre los 14 casos. 004 es un control de identidad recomendado para los casos de A; 012/013 y 011/014/015 comparten fixtures, no se generan datos mutuamente. El PASS de un rechazo 403 no demuestra existencia, titularidad ni privacidad del recurso: esas condiciones deben acreditarse como propietario. Para ADMIN, no usar 004 como control de identidad porque su Test exige `role=USER`; la consulta de identidad ADMIN sería una lectura de preparación autorizada, sin añadir un caso BB.

## Orden propuesto para una única fase posterior

1. **Cerrar condiciones antes de escribir.** Ratificar F, confirmar `/ops`, identificar custodio, URL QA aislada, permisos/entitlements, canal OTP de pruebas y mecanismo de aprovisionamiento ADMIN. Aprobar una sola lista de cuentas/recursos y lecturas/escrituras de preparación, alcance de limpieza y tratamiento de secretos. No acceder a la base histórica ni restaurar fixtures I2 eliminados. Si un punto no está resuelto, conservar bloqueados los casos afectados; no improvisar otra auditoría.
2. **Aprovisionar identidades una vez.** Preparar A/B y ADMIN por medios autorizados en QA. Para A mantener rol USER y ausencia de suscripción. No asumir que el registro público crea ADMIN. Si la única operación de cambio de rol exige otro ADMIN, eso no resuelve el arranque: al no haber ninguno confirmado, el custodio debe proporcionar un mecanismo oficial; en su ausencia 006 sigue BLOCKED y no impide preparar los demás.
3. **Autenticar legítimamente A y B.** `POST /auth/login` crea un desafío; `POST /auth/otp/verify` obtiene los tokens finales. Login sin verificar OTP no satisface las guardas ni las precondiciones. Un token obtenido por otro recorrido no acredita MFA reciente. Identificar cuenta/rol mediante `GET /auth/me`. Una sesión “sintética” es una sesión real emitida para una cuenta sintética: nunca un JWT fabricado. El canal OTP debe ser controlado y autorizado, sin copiar OTP a evidencias.
4. **Ejecutar primero el bloque sin recursos.** En la fase autorizada futura: 004, 016, 005, 017, 007, 008, 009 y 010, cada uno solo cuando su dependencia esté resuelta. Para 005/017, una sesión USER recién verificada permite aislar rechazo por rol de un problema de MFA. 007 admite lista vacía. 008/009 siguen bloqueados si no se ratifica la regla. 010 usa ausencia documentada por el custodio, no creación/eliminación artificial para provocar un 404.
5. **Preparar y compartir A.** Crear sorteo A y los datos A opcionales aprobados mediante operaciones API existentes, invocadas individualmente para preparación. Confirmar titularidad, estado y ausencia del término de búsqueda literal ya definido en 012. Ejecutar 012/013 con el mismo `bbOwnRaffleId` y A, tras ratificar sus reglas. No sustituir la referencia por un sorteo histórico.
6. **Preparar y compartir B.** Crear sorteo B privado con participante/premio y configuración mínima válida confirmada. Documentar existencia/propiedad como B y ejecutar 011 como A. Publicar normalmente cambia a ACTIVE y público según el importado. Para conservar el mismo sorteo privado en 014/015, la ruta candidata es publicar, modificar `isPublic=false` mientras ACTIVE, comprobar privacidad y ejecutar desde ACTIVE. El contrato importado permite cambios en DRAFT/ACTIVE e incluye `isPublic`, pero este recorrido no se ha probado: el custodio debe confirmar que está admitido antes de prepararlo. No explotar la aceptación conocida de ejecución desde DRAFT (I2-F-002), ni usar `force` como atajo. Si no puede producirse un resultado privado mediante un flujo legítimo, 014/015 afectados quedan BLOCKED; no aceptar un resultado público ni crear otro fixture sin revisar el alcance autorizado.
7. **Leer ejecución y resultado sin duplicar datos.** Como B, acreditar la ejecución y el resultado generados y la privacidad actual del sorteo. Configurar únicamente las referencias necesarias por canal seguro. Ejecutar 014 como A y 015 anónimamente. No invocar `/verify`, no crear ejecuciones adicionales por cada caso y no deducir que un hash existe porque la ruta pública devuelve 404.
8. **ADMIN cerca de su uso.** Autenticar la cuenta ADMIN aprovisionada mediante login y OTP inmediatamente antes de 006; confirmar ADMIN activo y MFA reciente, sin inventar una duración de vigencia. Ejecutar 006 con su literal inválido existente. Si caduca MFA, renovar por el flujo legítimo autorizado; no tratar 401/403 como validación exitosa de UUID.
9. **Cerrar una sola corrida controlada.** Cada caso mantiene su ID temporal `bbRunCase`; sin autorizar la raíz ni 018–025. Conservar reportes de casos ejecutados y motivos de los no enviados, sin modificar oráculos. Restablecimiento o eliminación de fixtures solo dentro del alcance de limpieza autorizado sobre QA; no ejecutar limpieza sobre desarrollo ni suponer que DELETE equivale a eliminación física de todos los datos relacionados.

Todos los pasos anteriores son propuesta futura. Login, OTP, registro, cambios de rol, sorteo, publicación, cambio de privacidad y ejecución crean/modifican estado; requieren autorización en QA aislado. Las operaciones API existentes sirven como referencia de preparación, no como autorización para ejecutar las 46 solicitudes originales ni la suite 018–025. No se crean comandos ejecutables ni un runner nuevo en esta entrega.

## Variables y evidencia segura

- Variables compartidas de casos: `baseUrl`, `bbRunCase` y los nombres específicos que figuran en cada fila del CSV. `apiPrefix` solo interviene si se mantiene la interpolación del entorno existente. No se añaden ni se rellenan variables ahora.
- `bbTokenUser` queda ligado a A; `bbUserId` es su identidad confirmada. `bbTokenAdmin` pertenece solo a ADMIN. La sesión de B se utiliza únicamente en preparación/control de propietario y no reemplaza silenciosamente a A durante 011/014. El manifiesto no inventa una variable Bruno para B.
- `bbOwnRaffleId` apunta a A; `bbForeignRaffleId`, `bbForeignExecutionId` y `bbPrivateResultHash` se corresponden con la misma cadena B cuando el flujo lo permite. Mantener referencias solo en el ámbito QA autorizado; nunca llenar el manifiesto con valores reales.
- Antes de ejecutar con secretos, acordar una inyección temporal compatible con la CLI sin volcar valores a comandos históricos, logs, archivos de reproducción ni reportes. Los secretos del Desktop no se dan por disponibles automáticamente para CLI. No se proporciona aquí un mecanismo ficticio ni se solicita acceder a esos secretos.
- **015 exige cuidado adicional:** su referencia privada viaja en la URL. Omitir headers y cuerpos del reporte no oculta una URL ni parámetros de ruta; tampoco basta con declarar secreto el bearer. Antes de desbloquearlo debe existir un procedimiento aprobado que redacte esas referencias antes de persistir consola, reportes o metadatos. Si no puede garantizarse, mantener 015 BLOCKED. No publicar la URL resuelta como evidencia.
- Usar IDs lógicos, estado, rol observado, fecha, procedencia de preparación y referencias de evidencias saneadas para probar precondiciones, sin JWT, OTP, contraseñas, hashes privados ni PII. Un secreto omitido no debe sustituirse por un valor inventado para pasar una guarda.

## Criterio de desbloqueo y límites

Un caso se desbloquea solo cuando concurren autorización QA aislada, sesión/rol requeridos, fixture y estado acreditados, oráculo ratificado cuando corresponde y salida de evidencia segura. Las guardas actuales verifican presencia de variables; no certifican todo esto y los casos 004–017 no imponen aislamiento por sí mismos. La fase futura deberá controlar el destino antes de invocarlos, sin alterar sus YAML.

Este plan no confirma que se puedan obtener hoy todos los fixtures ni que exista un mecanismo ADMIN disponible. Si no se resuelve una dependencia, se conserva BLOCKED con motivo concreto. No se cambia ningún PASS/FAIL de 001–003 ni se asigna un resultado observado a 004–017. La matriz, las 25 solicitudes y aserciones, entornos y evidencias históricas quedan intactos.
