# Seguridad e integraciones

## Controles implementados

- Contraseñas con bcrypt y rondas configurables.
- JWT con expiración configurable.
- Refresh tokens aleatorios almacenados solo como SHA-256.
- OTP hasheado con challenge y `OTP_PEPPER`, expiración, consumo e intentos máximos.
- RBAC para administración y validación de propiedad en recursos.
- MFA reciente para operaciones administrativas.
- Helmet, CORS configurable, límite JSON de 2 MB y Zod en entradas.
- Rate limits por IP: login 10/15 min, OTP 5/10 min y administración 30/min.
- Producción rechaza `CORS_ORIGIN=*` y `ADMIN_API_SEGMENT=/admin`.

## Riesgos que deben conservarse en la evaluación

- Tokens almacenados en `localStorage` están expuestos si ocurre XSS.
- El registro entrega tokens sin verificación de correo; OTP se aplica al login.
- El rate limit usa memoria/proceso salvo configuración externa no recibida.
- El middleware JWT valida la firma, pero no consulta en cada request si la cuenta fue desactivada después de emitirse el token.
- El servicio de correo puede escribir OTP en consola en desarrollo; los logs son sensibles.
- `verify` no recalcula evidencia desde la semilla original.

## Resend

Si no hay `RESEND_API_KEY`, o si no se fuerza correo real fuera de producción, el OTP se registra en consola. Para correo real se requieren clave y remitente autorizados. No se incluye ningún valor real en esta documentación.

## PayPal

El modo predeterminado es `sandbox`. Requiere client ID y secret para integración real. `PAYPAL_ENABLE_MOCK=true` habilita la rama simulada del gateway; debe usarse únicamente en un entorno de prueba identificado y nunca presentarse como evidencia de PayPal Sandbox real.

## Realtime

`realtimeService.emit` crea filas en `RealtimeEvent` y registra un mensaje; no transmite a navegadores. La carpeta `infrastructure/websocket`, su README y el modelo Prisma constituyen infraestructura preparada y persistencia backend parcial, no un servidor Socket.IO. El único módulo que importa el servicio es `execution.service.ts`, que registra inicio, resultado, fin y fallo de una ejecución.

No se identificaron dependencia directa, inicialización, handshake o listeners Socket.IO/WebSocket en el backend. Tampoco existe cliente WebSocket ni consumo de eventos en el frontend, cuya red utiliza `fetch` mediante `src/api/client.js`. CAR-12 debe distinguir: persistencia backend implementada; emisión de red no implementada; cliente no identificado; integración E2E bloqueada. RT-01 valida la persistencia y RT-02 registra el bloqueo sin simular recepción.
