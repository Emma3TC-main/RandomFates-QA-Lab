# Escenario 01 Autenticación y acceso

## AUTH-01 Registro válido

- **Objetivo/funcionalidad:** crear una cuenta Free; registro e identidad.
- **Precondiciones:** API/BD disponibles; correo ficticio no registrado.
- **Datos:** correo válido y contraseña de 8 o más caracteres.
- **Procedimiento:** 1) Abra `/register`. 2) Ingrese los datos. 3) Envíe el formulario. 4) Observe la navegación/sesión. 5) Consulte `/auth/me` desde la aplicación.
- **Resultado esperado:** usuario creado como `USER`, `subscriptionStatus=EXPIRED`; se reciben tokens y la ruta protegida es accesible.
- **Aprobación/evidencia:** respuesta exitosa, usuario sin `passwordHash` y captura de la vista protegida.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-02 Rechazo de registro duplicado o inválido

- **Objetivo/funcionalidad:** validar unicidad y esquema.
- **Precondiciones:** un correo ya registrado.
- **Datos:** mismo correo; luego correo inválido o contraseña menor a 8 caracteres.
- **Procedimiento:** 1) Intente registrar el duplicado. 2) Registre status/body. 3) Repita con formato inválido. 4) Confirme que no se crea otra cuenta.
- **Resultado esperado:** error controlado; el duplicado no genera usuario y los datos inválidos señalan el campo afectado.
- **Aprobación/evidencia:** responses sanitizados y conteo/consulta autorizada sin duplicado.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-03 Login y OTP válido

- **Objetivo/funcionalidad:** completar login MFA y correo transaccional.
- **Precondiciones:** usuario activo; modo de correo identificado.
- **Datos:** credenciales válidas y OTP entregado para el challenge actual.
- **Procedimiento:** 1) Abra `/login`. 2) Envíe credenciales. 3) Confirme redirección a `/auth/otp`. 4) Obtenga OTP por el canal configurado. 5) Ingrese seis dígitos. 6) Verifique acceso y `mfaVerifiedAt` en el JWT sin publicar el token.
- **Resultado esperado:** login inicial no crea sesión frontend; OTP válido crea tokens, consume el reto y permite el dashboard.
- **Aprobación/evidencia:** capturas sanitizadas del reto y dashboard; responses sin OTP/token visible.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-04 OTP inválido, bloqueo, expiración y reenvío

- **Objetivo/funcionalidad:** validar controles OTP.
- **Precondiciones:** challenge activo; valores de expiración/intentos conocidos.
- **Datos:** OTP erróneo, challenge expirado y nuevo challenge de reenvío.
- **Procedimiento:** 1) Envíe OTP erróneo hasta el límite autorizado. 2) Intente el correcto tras el bloqueo. 3) En un reto separado espere expiración o prepare uno expirado. 4) Solicite reenvío. 5) Intente reutilizar el challenge anterior. 6) Verifique el nuevo.
- **Resultado esperado:** intentos incrementan; al límite se rechaza incluso el código correcto; expirado/consumido se rechaza; reenvío invalida el anterior y el nuevo funciona.
- **Aprobación/evidencia:** respuestas por etapa y registro del límite configurado.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-05 JWT ausente, inválido y expirado

- **Objetivo/funcionalidad:** proteger endpoints.
- **Precondiciones:** endpoint protegido, por ejemplo `GET /auth/me`.
- **Datos:** sin header; bearer vacío/malformado; JWT inválido/expirado.
- **Procedimiento:** 1) Llame sin token. 2) Repita con cada variante. 3) Registre status/body. 4) Confirme que no se entrega información del usuario.
- **Resultado esperado:** HTTP 401 controlado en todos los casos.
- **Aprobación/evidencia:** requests/responses sin incluir un token real.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-06 Refresh y logout

- **Objetivo/funcionalidad:** rotar y revocar sesiones.
- **Precondiciones:** sesión válida con refresh token.
- **Datos:** refresh actual y access token.
- **Procedimiento:** 1) Llame `POST /auth/refresh`. 2) Confirme tokens nuevos. 3) Reutilice el refresh anterior. 4) Haga logout con el nuevo refresh. 5) Intente renovarlo. 6) Repita logout sin refresh para validar revocación general en otra sesión controlada.
- **Resultado esperado:** rotación revoca el anterior; refresh revocado falla; logout revoca la sesión indicada o todas.
- **Aprobación/evidencia:** responses sanitizados y ausencia de tokens en capturas.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-07 Propiedad, RBAC y MFA administrativa

- **Objetivo/funcionalidad:** impedir acceso horizontal y administrativo no autorizado.
- **Precondiciones:** usuarios A/B con rol distinto de `ADMIN`, sorteo de A y usuario `ADMIN` con escenarios de MFA reciente/no reciente.
- **Datos:** ID del sorteo de A y rutas `/users`/`/ops/kpis`.
- **Procedimiento:** 1) Como B consulte/modifique el sorteo de A. 2) Como usuario con rol distinto de `ADMIN` llame rutas admin. 3) Como `ADMIN` con JWT sin MFA reciente llame una ruta admin. 4) Complete login OTP y repita. 5) Prepare un token fuera de la ventana únicamente mediante un mecanismo autorizado del entorno de prueba.
- **Resultado esperado:** verificar que B no acceda al recurso de A, que un rol distinto de `ADMIN` sea rechazado, que `ADMIN` sin MFA reciente sea rechazado y que `ADMIN` con MFA reciente pueda continuar. Para las rutas indicadas, el código deriva 403 en los rechazos por propiedad, rol o MFA.
- **Aprobación/evidencia:** responses de cada rol y matriz actor-operación.
- **Resultado obtenido:** Pendiente de ejecución.

## AUTH-08 Recuperación de contraseña

- **Objetivo/funcionalidad:** determinar aplicabilidad del alcance de “recuperación de acceso”.
- **Precondiciones:** versión recibida sin endpoints de reset.
- **Datos:** ninguno.
- **Procedimiento:** 1) Revise UI/rutas publicadas. 2) Revise OpenAPI/rutas en la versión instalada. 3) No intente inventar un endpoint. 4) Registre la ausencia.
- **Resultado esperado:** caso **No aplicable** a este MVP; queda como brecha porque solo existe el enum `PASSWORD_RESET`.
- **Aprobación/evidencia:** inventario de rutas/versiones y referencia al backlog/defecto documental.
- **Resultado obtenido:** Pendiente de ejecución; estado previsto N/A salvo cambio de versión.
