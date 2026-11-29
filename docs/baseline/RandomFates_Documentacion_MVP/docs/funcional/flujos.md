# Flujos funcionales

## Registro

1. El invitado envía correo y contraseña.
2. El backend valida formato, unicidad y longitud.
3. Se crea el usuario Free y una sesión.
4. El frontend guarda usuario, access token y refresh token en `localStorage`.

## Login con OTP

1. El usuario envía credenciales.
2. El backend valida la cuenta, invalida retos previos activos, crea OTP y challenge token.
3. Resend envía el OTP o, en modo local sin correo real, el backend lo registra en consola.
4. El frontend conserva temporalmente el challenge en `sessionStorage` y navega a `/auth/otp`.
5. Al verificar el OTP, el backend lo consume y emite tokens con `mfaVerifiedAt`.

## Sorteo completo

1. Crear sorteo `DRAFT`.
2. Crear al menos un premio.
3. Incorporar participantes manualmente o por lote permitido por el plan.
4. Publicar: el backend valida participantes/premios y asigna token público.
5. Ejecutar: el backend valida propiedad, plan, estado y ausencia de otra ejecución.
6. Seleccionar ganadores y persistir evidencia.
7. Consultar ejecución/resultado privado o verificar el hash público.

## Presentación del modo de juego

1. La página filtra sorteos `ACTIVE` del tipo que le corresponde.
2. Si recibe `raffleId`, consulta ese sorteo y valida que el tipo coincida.
3. Carga hasta 200 participantes para la presentación.
4. El control queda deshabilitado si falta sorteo activo o participantes.
5. Al iniciar, la animación es local, pero el ganador definitivo proviene de `POST /raffles/:raffleId/executions`.
6. Tras la respuesta, la vista presenta el ganador, historial local y, cuando está disponible, el hash de verificación.

## Suscripción Premium

1. Consultar planes.
2. Crear orden PayPal para un plan de pago.
3. Aprobar en sandbox mediante la URL devuelta por PayPal.
4. PayPal redirige a `/billing/success?token=<orderId>`.
5. El frontend solicita captura; el backend activa la suscripción y privilegios.

## Administración

1. Iniciar sesión desde la consola administrativa.
2. Completar OTP para obtener JWT con MFA reciente.
3. Acceder a KPIs, sorteos, usuarios y auditoría.
4. Si pasan más de 15 minutos desde el OTP, las rutas administrativas sensibles rechazan la operación y exigen nuevo login.
