# Manual de configuración del entorno local

Este manual describe comandos que el equipo deberá ejecutar. No fueron ejecutados durante la elaboración documental.

## Requisitos

- Node.js y npm. El frontend CI y Dockerfile usan Node 20; el backend no declara `engines`, por lo que su versión oficial queda pendiente de confirmación. Para homogeneidad local puede evaluarse Node 20, pero debe validarse por el equipo.
- PostgreSQL compatible con Prisma 7 o un proyecto Supabase aislado.
- Git solo si el equipo trabajará desde repositorios; no es necesario para ejecutar los ZIP.
- Cuenta Resend si se probará correo real.
- Cuenta PayPal Developer con credenciales Sandbox si se probará la integración real.

## 1 Preparar una base aislada

1. Cree una base o proyecto exclusivo para desarrollo/pruebas.
2. Obtenga `DATABASE_URL` y `DIRECT_URL` sin publicarlas.
3. Confirme con el responsable de datos si se usará `prisma db push` o un mecanismo de migración aprobado. El ZIP no contiene migraciones versionadas.
4. No apunte a producción ni a datos personales reales.

## 2 Configurar backend

Desde `randomfates-backend`:

```powershell
Copy-Item .env.example .env
npm install
npx prisma generate
```

Edite `.env` conforme a `variables-entorno.md`. Para sincronizar una base vacía, el README original propone:

```powershell
npx prisma db push
```

Ese comando modifica el esquema; úselo únicamente tras confirmar la base objetivo. Después:

```powershell
npm run dev
```

Comprobaciones manuales esperadas:

- `GET http://localhost:3000/v1/health` responde sin error.
- `GET http://localhost:3000/v1/health/db` confirma conectividad.
- La consola no muestra secretos ni errores de conexión.

## 3 Configurar frontend

Desde `random-fates-frontend`:

```powershell
Copy-Item .env.example .env
npm install
npm start
```

La aplicación debe quedar en `http://localhost:5173`. El README genérico de CRA menciona 3000, pero la configuración final fija 5173 para no colisionar con la API.

## 4 Configurar correo

Para pruebas sin proveedor, deje `FORCE_REAL_EMAIL_IN_DEV=false` o sin API key y obtenga el OTP únicamente de la consola controlada del backend. No incluya ese OTP en evidencias permanentes.

Para Resend real, configure `RESEND_API_KEY`, `MAIL_FROM` permitido y `FORCE_REAL_EMAIL_IN_DEV=true`. Registre solo que se recibió el mensaje; oculte dirección completa, código y headers sensibles.

## 5 Configurar PayPal Sandbox

1. Fije `PAYPAL_MODE=sandbox`.
2. Configure credenciales Sandbox, no live.
3. Mantenga `FRONTEND_BASE_URL=http://localhost:5173`.
4. Use cuentas compradora/vendedora de sandbox provistas por el responsable.
5. Distinga en la evidencia si `PAYPAL_ENABLE_MOCK` está activo. Un mock no valida la integración Sandbox.

## Orden de arranque

1. PostgreSQL/Supabase de prueba.
2. Backend en puerto 3000.
3. Health y health/db.
4. Frontend en 5173.
5. Servicios externos requeridos por el escenario.
6. Preparación de datos y ejecución manual del caso.

## Docker frontend opcional

El frontend incluye Dockerfile:

```powershell
docker build -t randomfates-frontend .
docker run --rm -p 8080:80 randomfates-frontend
```

Las variables `REACT_APP_*` se incorporan en build. No existe Dockerfile backend en el ZIP, por lo que no se documenta un contenedor backend como disponible.

