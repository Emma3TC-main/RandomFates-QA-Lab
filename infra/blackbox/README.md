# Entorno QA blackbox REST

Entorno local, aislado y descartable para preparar y ejecutar la colección Bruno
BB-API. No reutiliza `randomfates_dev`, `randomfates_test`, `randomfates_e2e` ni
la infraestructura I1/I2.

## Identidad fija

- Proyecto Compose: `randomfates-blackbox`
- Contenedor: `randomfates-blackbox-postgres`
- Volumen: `randomfates_blackbox_pgdata`
- Red: `randomfates-blackbox_net`
- Etiqueta obligatoria: `randomfates.qa.scope=blackbox`
- Base: `randomfates_blackbox`
- API: `http://127.0.0.1:3001/v1`
- PostgreSQL: `127.0.0.1:55434`

Los puertos y nombres efectivos están en `.env.blackbox`, que se genera con
permisos `0600` y está excluido de Git. Las salidas privadas se guardan en
`runtime/`, también excluido de Git.

## Preparación reproducible

```bash
./scripts/generate-local-env.sh
./scripts/assert-isolation.sh precreate
docker compose -p randomfates-blackbox \
  --env-file .env.blackbox -f docker-compose.blackbox.yml up -d
./scripts/assert-isolation.sh running
./scripts/migrate-blackbox.sh
./scripts/start-api.sh
./scripts/prepare-fixtures.sh
./scripts/status.sh
```

`prepare-fixtures.sh` se niega a operar si la identidad Docker/DB no coincide o
si ya existen usuarios o sorteos. Registra tres cuentas mediante la API, crea
los recursos con el flujo normal y cambia exclusivamente el rol de la cuenta
ADMIN en la base blackbox. Ese cambio directo es un fixture técnico de QA; no
modifica reglas de registro ni fabrica JWT.

## Autenticación desde Bruno

1. Importar o copiar las variables de `runtime/bruno-vars.local.env` solo a un
   entorno local/secret de Bruno. El archivo incluye identificadores privados
   y el hash de BB-API-015; no debe incorporarse a la colección ni a Git.
2. Mantener contraseñas, `challengeToken`, OTP y bearer tokens como variables
   secretas locales; nunca exportarlas a Git, JUnit ni reportes.
3. Ejecutar `POST /auth/login` con la cuenta sintética elegida.
4. Recuperar el OTP solo desde `runtime/api.private.log`, que es local y `0600`.
5. Ejecutar `POST /auth/otp/verify` con el challenge y OTP; guardar el access
   token resultante como `bbTokenUser` o `bbTokenAdmin` secreto.
6. Borrar o truncar de forma segura el log privado después de capturar el OTP y
   antes de producir evidencia. No incluir URL completas de BB-API-015.

La colección de 25 casos no forma parte de la preparación y no se ejecuta con
estos scripts.

## Criterios pendientes

- BB-API-007, 008 y 009: el baseline prueba paginación, pero no establece de
  forma inequívoca el código HTTP exacto para `page=0` o `limit=0`.
- BB-API-012: el baseline sí exige búsqueda y paginación de participantes, pero
  la aserción concreta debe conservar trazabilidad con el caso aprobado.
- BB-API-013: la regla de cantidad entera entre 1 y 100 está documentada; la
  expectativa concreta de paginación debe conservar su trazabilidad.
- BB-API-015: el hash de un resultado privado se trata como secreto temporal y
  debe redactarse de URL, logs y evidencia.

