# Índice académico de evidencias GUI

Corrida `GUI-BLACKBOX-20261128T234355-0500-3ba79905`. Fuente: elaboración propia, capturas auténticas de Bruno Desktop 4.4.0 mediante Win32. Son **10 figuras y 12 PNG**: Health y USER A requieren dos vistas complementarias. No se reconstruyeron pantallas a partir de HTML ni se generaron imágenes con IA.

Las observaciones GUI son nuevas y se registran separadamente de CLI. Los contadores proceden de la pestaña Tests de Response de Bruno; su badge agrupa Tests y Assertions. Las cifras de este índice los separan. La ejecución abarcó el cambio de fecha del 28 al 29 de noviembre de 2026 en Lima (UTC-05:00).

## Figura 1 — Organización de la colección y entorno de captura

- Identificador: GUI-00; sin caso HTTP ejecutado para esta figura.
- Objetivo: mostrar RandomFates Backend API, BB-API, 01-Lectura, 02-QA-aislado, IDs y entorno blackbox seleccionado.
- Técnica/HTTP/veredicto: no aplica; evidencia de configuración, no PASS de una petición.
- Precondición: copia privada byte a byte de los 25 casos y entorno nativo temporal fuera de OneDrive.
- Captura: [GUI-00_COLECCION.png](capturas/GUI-00_COLECCION.png).
- Sección sugerida: Diseño y entorno de las pruebas funcionales.

**Pie sugerido:** Figura 1. Organización de los casos funcionales de caja negra en Bruno Desktop y selección del entorno temporal blackbox. La imagen documenta la configuración de la reproducción gráfica; no representa ejecución de la colección. Fuente: elaboración propia.

## Figura 2 — Disponibilidad pública y sobre JSON de Health

- Identificador GUI: GUI-01; caso: BB-API-001.
- Método y endpoint: `GET /health`.
- Objetivo: Confirmar disponibilidad HTTP pública y respuesta JSON.
- Técnica de caja negra de la ficha: Partición válida.
- Precondiciones: Túnel activo; no necesita sesión.
- HTTP esperado / observado en Desktop: **200 / 200**; resultado GUI **PASS**.
- Validaciones visibles: Tests 4/4 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 11 ms; fecha de observación: 2026-11-28T23:56:02.845292-05:00.
- Sección sugerida: Resultados funcionales: disponibilidad y estructura JSON.
- Reporte CLI histórico: [HTML](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-001/results.html), [JSON](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-001/results.json), [JUnit](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-001/results.xml); destino histórico `http://127.0.0.1:13000/v1`.
- Captura 1: [GUI-01_BB-API-001_HEALTH_JSON.png](capturas/GUI-01_BB-API-001_HEALTH_JSON.png).
- Captura 2: [GUI-01_BB-API-001_HEALTH_TESTS.png](capturas/GUI-01_BB-API-001_HEALTH_TESTS.png).

La respuesta muestra success=true y data.status="ok". La vista complementaria demuestra cuatro Tests y tres aserciones aprobados. Esta reproducción en blackbox es una observación nueva; el PASS CLI anterior se obtuvo en el túnel de desarrollo y no se reutiliza como resultado GUI.

**Pie sugerido:** Figura 2. Disponibilidad pública y sobre JSON de Health mediante Bruno Desktop. La reproducción del caso BB-API-001 devolvió HTTP 200, conforme a la expectativa definida, con 4 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 3 — Rechazo de identidad privada sin credenciales

- Identificador GUI: GUI-02; caso: BB-API-002.
- Método y endpoint: `GET /auth/me`.
- Objetivo: Rechazar acceso anónimo a identidad privada.
- Técnica de caja negra de la ficha: Partición inválida: credencial ausente.
- Precondiciones: Sin Authorization; auth:none impide heredar el bearer.
- HTTP esperado / observado en Desktop: **401 / 401**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 8 ms; fecha de observación: 2026-11-28T23:59:35.751773-05:00.
- Sección sugerida: Resultados funcionales: autenticación.
- Reporte CLI histórico: [HTML](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-002/results.html), [JSON](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-002/results.json), [JUnit](../../RUN-20261128T225035-0500-2a6df7f9/BB-API-002/results.xml); destino histórico `http://127.0.0.1:13000/v1`.
- Captura 1: [GUI-02_BB-API-002_AUTH_401.png](capturas/GUI-02_BB-API-002_AUTH_401.png).

HTTP 401 es la respuesta esperada a la ausencia de Authorization del caso. Las comprobaciones aprobadas acreditan el rechazo y el sobre de error, sin clasificar ese 401 como defecto.

**Pie sugerido:** Figura 3. Rechazo de identidad privada sin credenciales mediante Bruno Desktop. La reproducción del caso BB-API-002 devolvió HTTP 401, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 4 — Identidad de USER A autenticado

- Identificador GUI: GUI-03; caso: BB-API-004.
- Método y endpoint: `GET /auth/me`.
- Objetivo: Devolver la identidad de la cuenta autenticada sin secretos.
- Técnica de caja negra de la ficha: Partición válida.
- Precondiciones: Cuenta QA USER activa; bbTokenUser vigente; bbUserId corresponde a ese token.
- HTTP esperado / observado en Desktop: **200 / 200**; resultado GUI **PASS**.
- Validaciones visibles: Tests 4/4 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 30 ms; fecha de observación: 2026-11-28T23:59:40.728050-05:00.
- Sección sugerida: Resultados funcionales: autenticación e identidad.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-004/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-004/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-004/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-03_BB-API-004_USER_200.png](capturas/GUI-03_BB-API-004_USER_200.png).
- Captura 2: [GUI-03_BB-API-004_USER_200_JSON.png](capturas/GUI-03_BB-API-004_USER_200_JSON.png).

La vista JSON mantiene visibles role=USER, isActive=true y success=true; el ID y el correo se ocultaron con rectángulos opacos. La segunda vista acredita las validaciones de identidad y ausencia de secretos aprobadas.

**Pie sugerido:** Figura 4. Identidad de USER A autenticado mediante Bruno Desktop. La reproducción del caso BB-API-004 devolvió HTTP 200, conforme a la expectativa definida, con 4 Tests y 3 aserciones aprobados en la vista de resultados. Se ocultan únicamente los valores identificadores personales sintéticos; se mantienen los elementos que acreditan la prueba. Fuente: elaboración propia.

## Figura 5 — Rechazo de listado administrativo a USER

- Identificador GUI: GUI-04; caso: BB-API-005.
- Método y endpoint: `GET /users`.
- Objetivo: Impedir listado administrativo a USER autenticado.
- Técnica de caja negra de la ficha: Tabla de decisión: autenticado y rol insuficiente.
- Precondiciones: bbTokenUser de USER activo, sin privilegios ADMIN.
- HTTP esperado / observado en Desktop: **403 / 403**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 9 ms; fecha de observación: 2026-11-29T00:01:08.111481-05:00.
- Sección sugerida: Resultados funcionales: autorización por rol.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-005/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-005/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-005/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-04_BB-API-005_FORBIDDEN_403.png](capturas/GUI-04_BB-API-005_FORBIDDEN_403.png).

USER A autenticado intenta el listado de usuarios reservado a administración. El HTTP 403 y los resultados aprobados son coherentes con la decisión de autorización definida.

**Pie sugerido:** Figura 5. Rechazo de listado administrativo a USER mediante Bruno Desktop. La reproducción del caso BB-API-005 devolvió HTTP 403, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 6 — Validación de UUID malformado con sesión ADMIN

- Identificador GUI: GUI-05; caso: BB-API-006.
- Método y endpoint: `GET /users/:id`.
- Objetivo: Validar UUID administrativo antes de consultar el recurso.
- Técnica de caja negra de la ficha: Partición inválida: identificador.
- Precondiciones: bbTokenAdmin de ADMIN activo con MFA reciente y ruta administrativa habilitada.
- HTTP esperado / observado en Desktop: **400 / 400**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 8 ms; fecha de observación: 2026-11-29T00:01:14.354614-05:00.
- Sección sugerida: Resultados funcionales: validación de entradas.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-006/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-006/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-006/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-05_BB-API-006_ADMIN_400.png](capturas/GUI-05_BB-API-006_ADMIN_400.png).

El parámetro literal id=no-es-uuid se aprecia en Params. La sesión ADMIN con MFA reciente satisface la precondición para evaluar la validación de entrada: HTTP 400 es el rechazo esperado del UUID malformado. No se presenta como acceso administrativo exitoso.

**Pie sugerido:** Figura 6. Validación de UUID malformado con sesión ADMIN mediante Bruno Desktop. La reproducción del caso BB-API-006 devolvió HTTP 400, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. El 400 documenta validación negativa de UUID y no una operación administrativa exitosa. Fuente: elaboración propia.

## Figura 7 — Control de propiedad sobre un sorteo ajeno

- Identificador GUI: GUI-06; caso: BB-API-011.
- Método y endpoint: `GET /raffles/:id`.
- Objetivo: Impedir acceso privado de USER A al sorteo de USER B.
- Técnica de caja negra de la ficha: Tabla de decisión: propiedad ajena.
- Precondiciones: bbForeignRaffleId existe, privado, de otro USER; bbTokenUser es USER A, no ADMIN.
- HTTP esperado / observado en Desktop: **403 / 403**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 33 ms; fecha de observación: 2026-11-29T00:01:18.867361-05:00.
- Sección sugerida: Resultados funcionales: autorización por propiedad.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-011/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-011/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-011/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-06_BB-API-011_PROPIEDAD_403.png](capturas/GUI-06_BB-API-011_PROPIEDAD_403.png).

USER A consulta mediante variable el sorteo privado de USER B preparado en blackbox. El HTTP 403 corresponde al rechazo de propiedad esperado. La pertenencia se basa en el manifiesto confirmado, no se deduce del código HTTP aislado.

**Pie sugerido:** Figura 7. Control de propiedad sobre un sorteo ajeno mediante Bruno Desktop. La reproducción del caso BB-API-011 devolvió HTTP 403, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 8 — Control de propiedad sobre una ejecución ajena

- Identificador GUI: GUI-07; caso: BB-API-014.
- Método y endpoint: `GET /executions/:id`.
- Objetivo: Impedir consultar ejecución privada ajena.
- Técnica de caja negra de la ficha: Tabla de decisión: propiedad ajena.
- Precondiciones: bbForeignExecutionId existente vinculado a sorteo de USER B; token USER A vigente, no ADMIN.
- HTTP esperado / observado en Desktop: **403 / 403**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 45 ms; fecha de observación: 2026-11-29T00:01:23.418253-05:00.
- Sección sugerida: Resultados funcionales: autorización por propiedad.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-014/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-014/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-014/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-07_BB-API-014_EJECUCION_AJENA_403.png](capturas/GUI-07_BB-API-014_EJECUCION_AJENA_403.png).

USER A consulta una ejecución existente de USER B. La respuesta 403 y las comprobaciones aprobadas documentan el control de propiedad de este recurso, sin crear otra ejecución.

**Pie sugerido:** Figura 8. Control de propiedad sobre una ejecución ajena mediante Bruno Desktop. La reproducción del caso BB-API-014 devolvió HTTP 403, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 9 — Protección de un resultado privado en la ruta pública

- Identificador GUI: GUI-08; caso: BB-API-015.
- Método y endpoint: `GET /public/results/:verificationHash`.
- Objetivo: No publicar un resultado de sorteo privado aunque se conozca su hash.
- Técnica de caja negra de la ficha: Tabla de decisión: privacidad y acceso anónimo.
- Precondiciones: bbPrivateResultHash válido existente, de resultado cuyo sorteo sigue isPublic=false; sin sesión. No usa /verify.
- HTTP esperado / observado en Desktop: **404 / 404**; resultado GUI **PASS**.
- Validaciones visibles: Tests 3/3 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 17 ms; fecha de observación: 2026-11-29T00:01:27.936300-05:00.
- Sección sugerida: Resultados funcionales: privacidad y acceso público.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-015/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-015/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-015/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-08_BB-API-015_PRIVACIDAD_404.png](capturas/GUI-08_BB-API-015_PRIVACIDAD_404.png).

La petición es anónima y referencia un resultado existente cuyo sorteo es privado. HTTP 404 es la expectativa de protección. La captura muestra solo el nombre de la variable del hash, nunca su valor. No se invocó /verify ni se evaluó recomputación criptográfica.

**Pie sugerido:** Figura 9. Protección de un resultado privado en la ruta pública mediante Bruno Desktop. La reproducción del caso BB-API-015 devolvió HTTP 404, conforme a la expectativa definida, con 3 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

## Figura 10 — Representación de ausencia de suscripción vigente

- Identificador GUI: GUI-09; caso: BB-API-016.
- Método y endpoint: `GET /billing/subscription`.
- Objetivo: Representar ausencia de suscripción activa mediante data:null.
- Técnica de caja negra de la ficha: Partición válida: ausencia de suscripción.
- Precondiciones: bbTokenUser de USER sin suscripción activa ni vigente; verificar precondición con custodio.
- HTTP esperado / observado en Desktop: **200 / 200**; resultado GUI **PASS**.
- Validaciones visibles: Tests 4/4 y Assertions 3/3 aprobados; cero fallos.
- Duración mostrada por Bruno: 49 ms; fecha de observación: 2026-11-28T23:59:59.626498-05:00.
- Sección sugerida: Resultados funcionales: reglas de negocio y conjuntos ausentes.
- Reporte CLI histórico: [HTML](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-016/results.html), [JSON](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-016/results.json), [JUnit](../../BLACKBOX-20261128T233214-0500-343add28/BB-API-016/results.xml); destino histórico `http://127.0.0.1:13001/v1`.
- Captura 1: [GUI-09_BB-API-016_SUSCRIPCION_AUSENTE_200.png](capturas/GUI-09_BB-API-016_SUSCRIPCION_AUSENTE_200.png).

La partición válida es una cuenta USER sin suscripción activa vigente. El Test nativo “Ausencia explícita de suscripción” aprobó la condición data:null. La figura muestra los resultados de Tests y Assertions, sin inferir la ausencia solo a partir de HTTP 200.

**Pie sugerido:** Figura 10. Representación de ausencia de suscripción vigente mediante Bruno Desktop. La reproducción del caso BB-API-016 devolvió HTTP 200, conforme a la expectativa definida, con 4 Tests y 3 aserciones aprobados en la vista de resultados. Fuente: elaboración propia.

