# Lógica y reglas de negocio

## Acceso y sesiones

1. El registro exige correo válido y contraseña de al menos ocho caracteres; un correo no puede repetirse.
2. El registro entrega tokens inmediatamente. El login posterior exige credenciales válidas y luego OTP.
3. El OTP tiene seis dígitos, expira según `OTP_EXPIRES_MINUTES`, es de un solo uso y se bloquea al alcanzar `OTP_MAX_ATTEMPTS`.
4. Reenviar OTP consume el reto anterior y crea uno nuevo.
5. El refresh token se guarda hasheado. Al renovarlo, la sesión anterior se revoca y se crea otra.
6. Logout puede revocar la sesión indicada o todas las sesiones del usuario.
7. Las rutas protegidas exigen `Authorization: Bearer <token>`.
8. La administración exige rol `ADMIN` y MFA reciente dentro de 15 minutos.

## Sorteos

1. Todo sorteo se crea en `DRAFT` y pertenece a un usuario.
2. Un usuario no administrador solo puede operar sus propios sorteos.
3. `title` debe tener 3 a 150 caracteres; `description`, hasta 1000.
4. Un sorteo puede editarse en `DRAFT` o `ACTIVE`, no en `FINISHED` o `CANCELLED`.
5. Publicar exige al menos un participante y un premio; deja el sorteo `ACTIVE`, público y con token.
6. Un sorteo `FINISHED` no puede cancelarse ni eliminarse.
7. El borrado del sorteo es lógico mediante `deletedAt`.

## Participantes y premios

1. El identificador se normaliza a mayúsculas y es único por sorteo.
2. Nombre e identificador son obligatorios; el correo, si existe, debe ser válido.
3. El lote acepta entre 1 y 5000 registros, rechaza duplicados internos y duplicados ya persistidos.
4. El lote se ejecuta dentro de una transacción y registra un `ImportJob`.
5. No se agregan ni eliminan participantes si el sorteo está finalizado/cancelado o tiene ejecución activa.
6. No se crean ni eliminan premios si el sorteo está finalizado/cancelado.
7. La cantidad de un premio es de 1 a 100.

## Planes y límites

Los límites base confirmados son:

| Capacidad | Free | Premium base | Admin |
| --- | ---: | ---: | ---: |
| Sorteos | 3 | Ilimitado (`-1`) | Ilimitado |
| Participantes por sorteo | 25 | 1000, reemplazable por feature del plan | 1000 |
| Importación por lote | No | Hasta 1000, reemplazable por plan | Hasta 1000 |
| CSV/API | No | Sí | Sí |
| Ejecuciones por mes | 5 | Ilimitadas | Ilimitadas |

Los planes predeterminados también incluyen Premium Anual (2000 participantes por sorteo) y Creator Pro (5000). El backend crea estos planes al consultar el catálogo si aún no existen.

## Ejecución y resultado

1. El usuario debe ser propietario o administrador y no haber agotado el límite mensual.
2. El sorteo no puede estar `FINISHED` ni `CANCELLED` y debe tener participantes y premios.
3. No puede existir otra ejecución en estado activo.
4. La ejecución pasa por `PENDING`, `VALIDATING`, `IN_PROGRESS`, `EMITTING_RESULT` y `SUCCESS`; ante error se marca `FAILED`.
5. La semilla se genera con `crypto.randomBytes(32)`; el algoritmo es `UNIFORM_CRYPTO_SHUFFLE_V2`.
6. El número de ganadores surge de la suma de cantidades de premios y nunca supera el número de participantes elegibles.
7. La selección usa Fisher-Yates determinista con HMAC-SHA256 y rechazo para evitar sesgo de módulo.
8. Resultado, ganadores, estado y métricas del sorteo se escriben en una transacción.
9. El sorteo queda `FINISHED`; la ejecución queda `SUCCESS` después de persistir eventos finales.
10. El hash público prueba correspondencia con la evidencia persistida, pero no revela ni permite reconstruir la semilla original.

## Pagos

1. El plan Free no crea orden PayPal.
2. No se crea otra orden si existe una suscripción activa no vencida.
3. La orden crea primero una suscripción inactiva y un pago `PENDING`.
4. Solo el propietario puede capturar el pago.
5. Una captura `COMPLETED` activa la suscripción, marca el pago `SUCCESS` y cambia el usuario a `PREMIUM`/`ACTIVE` en una transacción.
6. Cancelar desactiva la suscripción y devuelve al usuario a `USER`/`CANCELLED`.

