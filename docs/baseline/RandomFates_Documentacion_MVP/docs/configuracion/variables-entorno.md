# Variables de entorno

## Backend

| Variable | Obligatoria | Propósito / formato |
| --- | --- | --- |
| `NODE_ENV` | Recomendada | `development`, `test` o `production`. |
| `PORT` | No | Puerto Express; predeterminado `3000`. |
| `API_PREFIX` | No | Prefijo; predeterminado `/v1`. |
| `DATABASE_URL` | Sí para BD | URL PostgreSQL usada por la aplicación y Prisma. |
| `DIRECT_URL` | Para operaciones directas | URL PostgreSQL directa usada por `prisma.config.ts`. |
| `JWT_SECRET` | Sí fuera de demo | Secreto largo y aleatorio; no usar el fallback de desarrollo. |
| `JWT_EXPIRES_IN` | No | Ejemplo de formato: `15m`. |
| `REFRESH_TOKEN_DAYS` | No | Entero; predeterminado `7`. |
| `BCRYPT_SALT_ROUNDS` | No | Entero; predeterminado `10`. |
| `CORS_ORIGIN` | Sí según frontend | Uno o varios orígenes separados por coma; local: `http://localhost:5173`. |
| `FRONTEND_BASE_URL` | Sí para PayPal | Base para redirects; local: `http://localhost:5173`. |
| `OTP_EXPIRES_MINUTES` | No | Entero; predeterminado `5`. |
| `OTP_MAX_ATTEMPTS` | No | Entero; predeterminado `5`. |
| `OTP_PEPPER` | Sí fuera de demo | Secreto independiente del JWT. |
| `RESEND_API_KEY` | Para correo real | Clave de Resend; no registrar en evidencias. |
| `FORCE_REAL_EMAIL_IN_DEV` | No | Booleano; usar con cuidado. |
| `MAIL_FROM` | Para correo real | Remitente verificado o permitido por Resend. |
| `ADMIN_API_SEGMENT` | No | Predeterminado `/ops`; no puede ser `/admin` en producción. |
| `PAYPAL_MODE` | No | `sandbox` o `live`; pruebas deben usar `sandbox`. |
| `PAYPAL_CLIENT_ID` | Para PayPal real/sandbox | Credencial del entorno elegido. |
| `PAYPAL_CLIENT_SECRET` | Para PayPal real/sandbox | Secreto; no registrar. |
| `PAYPAL_CURRENCY` | No | Predeterminado `USD`. |
| `PAYPAL_ENABLE_MOCK` | No | Booleano; distingue mock de sandbox real. |

## Frontend

| Variable | Propósito | Valor local de referencia |
| --- | --- | --- |
| `REACT_APP_API_URL` | Base completa de API | `http://localhost:3000/v1` |
| `PORT` | Puerto del dev server | `5173` |
| `BROWSER` | Apertura automática | `none` |
| `REACT_APP_ADMIN_CONSOLE_PATH` | Ruta UI admin | `/ops-console` |
| `REACT_APP_ADMIN_API_SEGMENT` | Segmento API admin | `/ops` |

Los valores sensibles deben almacenarse en `.env` excluido del control de versiones o en el gestor de secretos autorizado. Nunca copie claves reales a capturas, casos de prueba o reportes.

