# Casos de caja negra RandomFates

Todos los casos están NOT_EXECUTED. Los snippets son las aserciones preparadas, no resultados de ejecución.

# BB-API-001 — Health público

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Health
- Método y endpoint: GET /health
- Objetivo funcional: Confirmar disponibilidad HTTP pública y respuesta JSON.
- Técnica: Partición válida
- Datos de entrada: {"auth": "none", "params": [], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: Túnel activo; no necesita sesión.
- Habilitación: bbRunCase=BB-API-001. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-HEALTH-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-001_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-001.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-001 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-001 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-001 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Estado y timestamp presentes", function () {
  expect(body.data).to.be.an("object");
  expect(body.data.status).to.be.a("string").and.not.empty;
  expect(body.data.timestamp).to.be.a("string").and.not.empty;
  expect(Number.isNaN(Date.parse(body.data.timestamp))).to.equal(false);
});
```

---

# BB-API-002 — Identidad sin token

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Auth
- Método y endpoint: GET /auth/me
- Objetivo funcional: Rechazar acceso anónimo a identidad privada.
- Técnica: Partición inválida: credencial ausente
- Datos de entrada: {"auth": "none", "params": [], "body": null}
- Resultado esperado: HTTP 401; JSON; success=false; error.code no vacío.
- Precondiciones: Sin Authorization; auth:none impide heredar el bearer.
- Habilitación: bbRunCase=BB-API-002. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-AUTH-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-002_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-002.yml

Aserciones declarativas: res.status eq 401; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-002 | HTTP 401", function () {
  expect(res.getStatus()).to.equal(401);
});
const body = res.getBody();
test("BB-API-002 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-002 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-003 — Identidad token inválido

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Auth
- Método y endpoint: GET /auth/me
- Objetivo funcional: Rechazar una credencial que no es JWT.
- Técnica: Partición inválida: formato de token
- Datos de entrada: {"auth": "invalid", "params": [], "body": null}
- Resultado esperado: HTTP 401; JSON; success=false; error.code no vacío.
- Precondiciones: Token sintético no secreto; no depende de cuentas reales.
- Habilitación: bbRunCase=BB-API-003. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-AUTH-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-003_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-003.yml

Aserciones declarativas: res.status eq 401; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-003 | HTTP 401", function () {
  expect(res.getStatus()).to.equal(401);
});
const body = res.getBody();
test("BB-API-003 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-003 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-004 — Identidad válida

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Auth
- Método y endpoint: GET /auth/me
- Objetivo funcional: Devolver la identidad de la cuenta autenticada sin secretos.
- Técnica: Partición válida
- Datos de entrada: {"auth": "user", "params": [], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: Cuenta QA USER activa; bbTokenUser vigente; bbUserId corresponde a ese token.
- Habilitación: bbRunCase=BB-API-004. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-AUTH-02 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-004_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-004.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-004 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-004 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-004 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Identidad corresponde al usuario y no expone contraseña", function () {
  expect(body.data).to.be.an("object");
  expect(body.data.id).to.equal(bru.getEnvVar("bbUserId"));
  expect(body.data.email).to.be.a("string");
  expect(body.data.role).to.equal("USER");
  expect(body.data.isActive).to.equal(true);
  ["password", "passwordHash", "refreshToken"].forEach(function (key) { expect(body.data).not.to.have.property(key); });
});
```

---

# BB-API-005 — Usuarios rol USER

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Users
- Método y endpoint: GET /users
- Objetivo funcional: Impedir listado administrativo a USER autenticado.
- Técnica: Tabla de decisión: autenticado y rol insuficiente
- Datos de entrada: {"auth": "user", "params": [{"name": "page", "value": "1", "type": "query"}, {"name": "limit", "value": "1", "type": "query"}], "body": null}
- Resultado esperado: HTTP 403; JSON; success=false; error.code no vacío.
- Precondiciones: bbTokenUser de USER activo, sin privilegios ADMIN.
- Habilitación: bbRunCase=BB-API-005. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-USERS-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-005_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-005.yml

Aserciones declarativas: res.status eq 403; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-005 | HTTP 403", function () {
  expect(res.getStatus()).to.equal(403);
});
const body = res.getBody();
test("BB-API-005 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-005 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-006 — Usuario UUID malformado

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Users
- Método y endpoint: GET /users/:id
- Objetivo funcional: Validar UUID administrativo antes de consultar el recurso.
- Técnica: Partición inválida: identificador
- Datos de entrada: {"auth": "admin", "params": [{"name": "id", "value": "no-es-uuid", "type": "path"}], "body": null}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: bbTokenAdmin de ADMIN activo con MFA reciente y ruta administrativa habilitada.
- Habilitación: bbRunCase=BB-API-006. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-USERS-02 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-006_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-006.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-006 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-006 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-006 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-007 — Sorteos página mínima

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles
- Objetivo funcional: Aceptar page=1 y limit=1 y respetar el tamaño de página.
- Técnica: Valores límite: mínimo válido de paginación
- Datos de entrada: {"auth": "user", "params": [{"name": "page", "value": "1", "type": "query"}, {"name": "limit", "value": "1", "type": "query"}], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: bbTokenUser vigente; el listado puede estar vacío.
- Habilitación: bbRunCase=BB-API-007. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-PAGE-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-007_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-007.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-007 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-007 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-007 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Paginación mínima y tamaño coherente", function () {
  expect(body.data).to.be.an("array");
  expect(body.data.length).to.be.at.most(1);
  expect(body.meta).to.be.an("object");
  expect(body.meta.pagination).to.be.an("object");
  const pg = body.meta.pagination;
  expect(pg.page).to.equal(1);
  expect(pg.limit).to.equal(1);
  ["total", "pages"].forEach(function (key) {
    expect(pg[key]).to.be.a("number").and.at.least(0);
    expect(Number.isInteger(pg[key])).to.equal(true);
  });
  expect(pg.total).to.be.at.least(body.data.length);
});
```

---

# BB-API-008 — Sorteos página cero

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles
- Objetivo funcional: Rechazar page=0 con autenticación válida.
- Técnica: Valores límite: inferior al mínimo de página
- Datos de entrada: {"auth": "user", "params": [{"name": "page", "value": "0", "type": "query"}, {"name": "limit", "value": "1", "type": "query"}], "body": null}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: bbTokenUser vigente; mantener limit válido.
- Habilitación: bbRunCase=BB-API-008. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-PAGE-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-008_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-008.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-008 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-008 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-008 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-009 — Sorteos límite cero

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles
- Objetivo funcional: Rechazar limit=0 con página válida.
- Técnica: Valores límite: inferior al mínimo de tamaño
- Datos de entrada: {"auth": "user", "params": [{"name": "page", "value": "1", "type": "query"}, {"name": "limit", "value": "0", "type": "query"}], "body": null}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: bbTokenUser vigente; mantener page válido.
- Habilitación: bbRunCase=BB-API-009. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-PAGE-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-009_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-009.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-009 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-009 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-009 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-010 — Sorteo inexistente

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles/:id
- Objetivo funcional: Distinguir UUID válido inexistente de una consulta exitosa.
- Técnica: Partición inválida: recurso inexistente
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbMissingRaffleId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 404; JSON; success=false; error.code no vacío.
- Precondiciones: bbMissingRaffleId: UUID válido cuya ausencia confirma el custodio del entorno; bbTokenUser vigente.
- Habilitación: bbRunCase=BB-API-010. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-RAFFLES-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-010_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-010.yml

Aserciones declarativas: res.status eq 404; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-010 | HTTP 404", function () {
  expect(res.getStatus()).to.equal(404);
});
const body = res.getBody();
test("BB-API-010 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-010 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-011 — Sorteo de otro propietario

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles/:id
- Objetivo funcional: Impedir acceso privado de USER A al sorteo de USER B.
- Técnica: Tabla de decisión: propiedad ajena
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbForeignRaffleId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 403; JSON; success=false; error.code no vacío.
- Precondiciones: bbForeignRaffleId existe, privado, de otro USER; bbTokenUser es USER A, no ADMIN.
- Habilitación: bbRunCase=BB-API-011. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-OWNER-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-011_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-011.yml

Aserciones declarativas: res.status eq 403; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-011 | HTTP 403", function () {
  expect(res.getStatus()).to.equal(403);
});
const body = res.getBody();
test("BB-API-011 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-011 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-012 — Participantes búsqueda sin coincidencias

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Participants
- Método y endpoint: GET /raffles/:raffleId/participants
- Objetivo funcional: Devolver lista vacía al buscar un texto ausente.
- Técnica: Partición válida: conjunto vacío
- Datos de entrada: {"auth": "user", "params": [{"name": "raffleId", "value": "{{bbOwnRaffleId}}", "type": "path"}, {"name": "page", "value": "1", "type": "query"}, {"name": "limit", "value": "1", "type": "query"}, {"name": "search", "value": "BB_API_NO_MATCH_20261128", "type": "query"}], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: bbOwnRaffleId propio existente; ningún nombre, identificador ni correo contiene BB_API_NO_MATCH_20261128; bbTokenUser vigente.
- Habilitación: bbRunCase=BB-API-012. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-PARTICIPANTS-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-012_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-012.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-012 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-012 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-012 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Paginación mínima y tamaño coherente", function () {
  expect(body.data).to.be.an("array");
  expect(body.data.length).to.be.at.most(1);
  expect(body.meta).to.be.an("object");
  expect(body.meta.pagination).to.be.an("object");
  const pg = body.meta.pagination;
  expect(pg.page).to.equal(1);
  expect(pg.limit).to.equal(1);
  ["total", "pages"].forEach(function (key) {
    expect(pg[key]).to.be.a("number").and.at.least(0);
    expect(Number.isInteger(pg[key])).to.equal(true);
  });
  expect(pg.total).to.be.at.least(body.data.length);
});
test("Búsqueda devuelve conjunto vacío", function () {
  expect(body.data).to.have.lengthOf(0);
  expect(body.meta.pagination.total).to.equal(0);
});
```

---

# BB-API-013 — Premios página mínima

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Prizes
- Método y endpoint: GET /raffles/:raffleId/prizes
- Objetivo funcional: Devolver premios propios paginados con cantidad válida.
- Técnica: Valores límite: página y tamaño mínimos
- Datos de entrada: {"auth": "user", "params": [{"name": "raffleId", "value": "{{bbOwnRaffleId}}", "type": "path"}, {"name": "page", "value": "1", "type": "query"}, {"name": "limit", "value": "1", "type": "query"}], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: bbOwnRaffleId propio existente; bbTokenUser vigente; lista vacía permitida.
- Habilitación: bbRunCase=BB-API-013. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-PRIZES-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-013_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-013.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-013 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-013 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-013 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Paginación mínima y tamaño coherente", function () {
  expect(body.data).to.be.an("array");
  expect(body.data.length).to.be.at.most(1);
  expect(body.meta).to.be.an("object");
  expect(body.meta.pagination).to.be.an("object");
  const pg = body.meta.pagination;
  expect(pg.page).to.equal(1);
  expect(pg.limit).to.equal(1);
  ["total", "pages"].forEach(function (key) {
    expect(pg[key]).to.be.a("number").and.at.least(0);
    expect(Number.isInteger(pg[key])).to.equal(true);
  });
  expect(pg.total).to.be.at.least(body.data.length);
});
test("Premios pertenecen al sorteo consultado", function () {
  body.data.forEach(function (item) {
    expect(item.raffleId).to.equal(bru.getEnvVar("bbOwnRaffleId"));
    expect(item.name).to.be.a("string");
    expect(item.quantity).to.be.a("number").and.at.least(1);
    expect(Number.isInteger(item.quantity)).to.equal(true);
  });
});
```

---

# BB-API-014 — Ejecución de otro propietario

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Executions
- Método y endpoint: GET /executions/:id
- Objetivo funcional: Impedir consultar ejecución privada ajena.
- Técnica: Tabla de decisión: propiedad ajena
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbForeignExecutionId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 403; JSON; success=false; error.code no vacío.
- Precondiciones: bbForeignExecutionId existente vinculado a sorteo de USER B; token USER A vigente, no ADMIN.
- Habilitación: bbRunCase=BB-API-014. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-OWNER-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-014_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-014.yml

Aserciones declarativas: res.status eq 403; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-014 | HTTP 403", function () {
  expect(res.getStatus()).to.equal(403);
});
const body = res.getBody();
test("BB-API-014 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-014 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-015 — Resultado privado en ruta pública

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Results
- Método y endpoint: GET /public/results/:verificationHash
- Objetivo funcional: No publicar un resultado de sorteo privado aunque se conozca su hash.
- Técnica: Tabla de decisión: privacidad y acceso anónimo
- Datos de entrada: {"auth": "none", "params": [{"name": "verificationHash", "value": "{{bbPrivateResultHash}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 404; JSON; success=false; error.code no vacío.
- Precondiciones: bbPrivateResultHash válido existente, de resultado cuyo sorteo sigue isPublic=false; sin sesión. No usa /verify.
- Habilitación: bbRunCase=BB-API-015. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-RESULTS-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-015_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-015.yml

Aserciones declarativas: res.status eq 404; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-015 | HTTP 404", function () {
  expect(res.getStatus()).to.equal(404);
});
const body = res.getBody();
test("BB-API-015 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-015 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-016 — Suscripción ausente

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Billing
- Método y endpoint: GET /billing/subscription
- Objetivo funcional: Representar ausencia de suscripción activa mediante data:null.
- Técnica: Partición válida: ausencia de suscripción
- Datos de entrada: {"auth": "user", "params": [], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: bbTokenUser de USER sin suscripción activa ni vigente; verificar precondición con custodio.
- Habilitación: bbRunCase=BB-API-016. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-BILLING-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-016_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-016.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-016 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-016 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-016 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Ausencia explícita de suscripción", function () {
  expect(body).to.have.property("data", null);
});
```

---

# BB-API-017 — KPIs rol USER

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Audit
- Método y endpoint: GET /ops/kpis
- Objetivo funcional: Impedir consultar métricas administrativas a USER.
- Técnica: Tabla de decisión: rol insuficiente
- Datos de entrada: {"auth": "user", "params": [], "body": null}
- Resultado esperado: HTTP 403; JSON; success=false; error.code no vacío.
- Precondiciones: Segmento administrativo confirmado /ops; bbTokenUser de USER activo. Si segmento difiere, ajustar únicamente este caso nuevo.
- Habilitación: bbRunCase=BB-API-017. Entorno de lectura autorizado.
- Requisito asociado: REQ-BB-AUDIT-01 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-017_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/01-Lectura/BB-API-017.yml

Aserciones declarativas: res.status eq 403; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-017 | HTTP 403", function () {
  expect(res.getStatus()).to.equal(403);
});
const body = res.getBody();
test("BB-API-017 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-017 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-018 — Registro sin correo

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Auth
- Método y endpoint: POST /auth/register
- Objetivo funcional: Rechazar registro que omite email, manteniendo una contraseña sintética.
- Técnica: Campos obligatorios: omisión única
- Datos de entrada: {"auth": "none", "params": [], "body": {"password": "BbApi_synthetic_2026!X9"}}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: QA aislado autorizado; no usar correo ni credenciales reales.
- Habilitación: bbRunCase=BB-API-018. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-AUTH-03 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-018_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-018.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-018 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-018 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-018 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-019 — Login correo inválido

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Auth
- Método y endpoint: POST /auth/login
- Objetivo funcional: Rechazar formato de email inválido sin crear challenge.
- Técnica: Partición inválida: formato de email
- Datos de entrada: {"auth": "none", "params": [], "body": {"email": "correo-invalido", "password": "BbApi_synthetic_2026!X9"}}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: QA aislado autorizado; entrada sintética no asociada a cuentas.
- Habilitación: bbRunCase=BB-API-019. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-AUTH-04 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-019_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-019.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-019 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-019 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-019 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-020 — Crear sorteo sin título

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: POST /raffles
- Objetivo funcional: Rechazar sorteo que omite title con los demás datos válidos.
- Técnica: Campos obligatorios: omisión única
- Datos de entrada: {"auth": "user", "params": [], "body": {"description": "BB-API-020", "type": "ROULETTE", "configuration": {"winnersCount": 1, "allowDuplicates": false}, "isPublic": false}}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: QA aislado; USER con entitlement y cupo para crear; no aceptar 403 como validación de title.
- Habilitación: bbRunCase=BB-API-020. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-RAFFLES-02 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-020_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-020.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-020 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-020 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-020 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-021 — Premio cantidad cero

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Prizes
- Método y endpoint: POST /raffles/:raffleId/prizes
- Objetivo funcional: Rechazar cantidad cero sin crear premio.
- Técnica: Valores límite: 0 inmediatamente inferior a 1
- Datos de entrada: {"auth": "user", "params": [{"name": "raffleId", "value": "{{bbPrizeRaffleId}}", "type": "path"}], "body": {"name": "BB-API-Premio-limite", "description": "Dato sintético QA", "quantity": 0}}
- Resultado esperado: HTTP 400; JSON; success=false; error.code no vacío.
- Precondiciones: QA aislado; bbPrizeRaffleId propio DRAFT editable, cupo disponible; mismos datos que BB-API-022 salvo quantity.
- Habilitación: bbRunCase=BB-API-021. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-PRIZES-02 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Oráculo de diseño propuesto: quantity debe ser entero >=1. El importado solo aporta ejemplo quantity:0 y códigos 201/400, no define mínimo; ratificar antes de ejecutar BB-API-021/022.
- Evidencia por recoger: BB-API-021_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-021.yml

Aserciones declarativas: res.status eq 400; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-021 | HTTP 400", function () {
  expect(res.getStatus()).to.equal(400);
});
const body = res.getBody();
test("BB-API-021 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-021 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-022 — Premio cantidad uno

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Prizes
- Método y endpoint: POST /raffles/:raffleId/prizes
- Objetivo funcional: Aceptar cantidad mínima uno y devolver el premio creado.
- Técnica: Valores límite: mínimo válido 1
- Datos de entrada: {"auth": "user", "params": [{"name": "raffleId", "value": "{{bbPrizeRaffleId}}", "type": "path"}], "body": {"name": "BB-API-Premio-limite", "description": "Dato sintético QA", "quantity": 1}}
- Resultado esperado: HTTP 201; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: QA aislado; bbPrizeRaffleId propio DRAFT editable, cupo disponible; no compartir con los sorteos de publicación. Limpieza manual posterior autorizada.
- Habilitación: bbRunCase=BB-API-022. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-PRIZES-02 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Oráculo de diseño propuesto: quantity debe ser entero >=1; ratificar mínimo antes de ejecutar. 201 y campos observables provienen del importado.
- Evidencia por recoger: BB-API-022_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-022.yml

Aserciones declarativas: res.status eq 201; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-022 | HTTP 201", function () {
  expect(res.getStatus()).to.equal(201);
});
const body = res.getBody();
test("BB-API-022 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-022 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Premio creado con cantidad y sorteo correctos", function () {
  expect(body.data).to.be.an("object");
  expect(body.data.id).to.be.a("string").and.not.empty;
  expect(body.data.raffleId).to.equal(bru.getEnvVar("bbPrizeRaffleId"));
  expect(body.data.name).to.equal("BB-API-Premio-limite");
  expect(body.data.quantity).to.equal(1);
});
```

---

# BB-API-023 — Publicar sorteo vacío

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: POST /raffles/:id/publish
- Objetivo funcional: Rechazar publicación de DRAFT sin participantes ni premios.
- Técnica: Tabla de decisión: prerrequisitos incompletos
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbEmptyRaffleId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 409; JSON; success=false; error.code no vacío.
- Precondiciones: QA aislado; bbEmptyRaffleId propio DRAFT, cero participantes y premios, entitlement válido. Comprobar luego mediante GET original que permanece DRAFT.
- Habilitación: bbRunCase=BB-API-023. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-RAFFLES-03 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-023_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-023.yml

Aserciones declarativas: res.status eq 409; res.body.success isFalsy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-023 | HTTP 409", function () {
  expect(res.getStatus()).to.equal(409);
});
const body = res.getBody();
test("BB-API-023 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(false);
  expect(body.message).to.be.a("string");
});
test("BB-API-023 | Error funcional estructurado", function () {
  expect(body.error).to.be.an("object");
  expect(body.error.code).to.be.a("string").and.not.empty;
  expect(body).not.to.have.property("stack");
  expect(body.error).not.to.have.property("stack");
});
```

---

# BB-API-024 — Publicar sorteo preparado

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: POST /raffles/:id/publish
- Objetivo funcional: Realizar transición DRAFT a ACTIVE y habilitar exposición pública.
- Técnica: Transiciones de estado: DRAFT -> ACTIVE
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbPublishRaffleId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: QA aislado; bbPublishRaffleId propio DRAFT con >=1 participante y >=1 premio, configuración y entitlement válidos. Custodio confirma DRAFT mediante GET antes; después ejecutar BB-API-025.
- Habilitación: bbRunCase=BB-API-024. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-RAFFLES-03 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-024_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-024.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-024 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-024 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-024 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Estado publicado observable", function () {
  expect(body.data).to.be.an("object");
  expect(body.data.id).to.equal(bru.getEnvVar("bbPublishRaffleId"));
  expect(body.data.state).to.equal("ACTIVE");
  expect(body.data.isPublic).to.equal(true);
  expect(body.data.publicToken).to.be.a("string").and.not.empty;
});
```

---

# BB-API-025 — Verificar publicación persistida

Estado: NOT_EXECUTED. Fecha de diseño: 2026-11-28.

- Módulo: Raffles
- Método y endpoint: GET /raffles/:id
- Objetivo funcional: Comprobar por nueva consulta HTTP que la publicación persistió.
- Técnica: Transiciones de estado: verificación posterior
- Datos de entrada: {"auth": "user", "params": [{"name": "id", "value": "{{bbPublishRaffleId}}", "type": "path"}], "body": null}
- Resultado esperado: HTTP 200; JSON; success=true; data presente. Comprobaciones funcionales adicionales en Tests.
- Precondiciones: Mismo QA aislado, mismo token y bbPublishRaffleId que BB-API-024, que debe haber pasado; no ejecutar aislado sin esa evidencia.
- Habilitación: bbRunCase=BB-API-025. Además QA_ISOLATED, bbQaBaseUrl coincidente y bbAllowWrites=AUTHORIZED_QA_ONLY.
- Requisito asociado: REQ-BB-RAFFLES-03 (identificador de consultoría derivado/propuesto; no es un ID oficial del proyecto).
- Oráculo: Contrato importado: documentación funcional y códigos de ejemplo; pendiente de ratificación del responsable.
- Evidencia por recoger: BB-API-025_<fecha-hora>_<PASS-FAIL>_01.png; método, URL sin secretos, status, JSON anonimizado, Assertions y Tests; reporte saneado si se autoriza.
- Archivo: BB-API/02-QA-aislado/BB-API-025.yml

Aserciones declarativas: res.status eq 200; res.body.success isTruthy; message isString. Tests exige success booleano exacto, tipo JSON, sobre de respuesta, error cuando corresponde y reglas funcionales del caso. No hay aceptación de 500 ni de defectos conocidos.

```javascript
test("BB-API-025 | HTTP 200", function () {
  expect(res.getStatus()).to.equal(200);
});
const body = res.getBody();
test("BB-API-025 | JSON y sobre de respuesta", function () {
  expect(String(res.getHeader("content-type") || "").toLowerCase()).to.include("application/json");
  expect(body).to.be.an("object");
  expect(body.success).to.equal(true);
  expect(body.message).to.be.a("string");
});
test("BB-API-025 | Campo data presente", function () {
  expect(body).to.have.property("data");
});
test("Estado publicado observable", function () {
  expect(body.data).to.be.an("object");
  expect(body.data.id).to.equal(bru.getEnvVar("bbPublishRaffleId"));
  expect(body.data.state).to.equal("ACTIVE");
  expect(body.data.isPublic).to.equal(true);
  expect(body.data.publicToken).to.be.a("string").and.not.empty;
});
```
