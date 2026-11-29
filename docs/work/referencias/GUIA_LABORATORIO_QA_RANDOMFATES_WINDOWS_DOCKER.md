# Guía de instalación y preparación del laboratorio QA de RandomFates
**Entorno objetivo:** Windows 10/11 + Docker Desktop  
**Alternativa recomendada:** Windows 10/11 + WSL2 + Docker Desktop  
**Proyecto:** RandomFates — laboratorio local para pruebas de software  
**Propósito:** que todos los integrantes trabajen con la misma arquitectura, puertos, bases de datos, variables y flujo de validación antes de empezar las pruebas formales.

---

## 1. Objetivo de esta guía

Esta guía permite preparar un entorno local reproducible para RandomFates con:

- Frontend React.
- Backend Node.js + TypeScript + Express.
- Prisma.
- PostgreSQL 16 en Docker.
- Mailpit como servidor de correo de pruebas.
- Adminer como interfaz web para PostgreSQL.
- Tres bases separadas:
  - `randomfates_dev`
  - `randomfates_test`
  - `randomfates_e2e`
- PayPal en modo `sandbox/mock`.
- Evidencias separadas del código.
- Documentación de pruebas organizada.
- Acceso a los mismos puertos y URLs para todo el equipo.

> **Importante:** en esta etapa se busca reproducir y congelar una línea base funcional.  
> **No ejecutar todavía `npm audit fix`, no actualizar Prisma, no modificar `package-lock.json`, no corregir código y no cambiar reglas de negocio** hasta que se haya comprobado y registrado el baseline.

---

# 2. Arquitectura local del laboratorio

```text
Windows 10/11
│
├── Navegador
│   ├── http://localhost:5173       Frontend
│   ├── http://localhost:3000       Backend
│   ├── http://localhost:8025       Mailpit
│   └── http://localhost:8080       Adminer
│
├── VS Code
│
└── Docker Desktop
    │
    ├── PostgreSQL 16
    ├── Mailpit
    └── Adminer

Workspace RandomFates
│
├── repos/
│   ├── randomfates-backend/
│   └── random-fates-frontend/
│
├── infra/
│   ├── docker-compose.qa.yml
│   └── .env
│
├── docs/
│   ├── baseline/
│   └── work/
│
├── qa/
│   ├── api/
│   ├── e2e/
│   ├── performance/
│   └── security/
│
├── evidence/
├── reports/
├── logs/
└── incoming/
```

---

# 3. Puertos utilizados

| Servicio | Puerto | URL / uso |
|---|---:|---|
| Backend RandomFates | 3000 | `http://localhost:3000/v1` |
| Frontend RandomFates | 5173 | `http://localhost:5173` |
| PostgreSQL | 5432 | conexión local |
| Mailpit SMTP | 1025 | correo SMTP de pruebas |
| Mailpit Web | 8025 | `http://localhost:8025` |
| Adminer | 8080 | `http://localhost:8080` |

Antes de continuar, estos puertos deben estar disponibles.

---

# 4. Opción recomendada: Windows + WSL2 + Docker Desktop

Esta opción proporciona un entorno Linux similar al servidor QA y evita diferencias de shell entre integrantes.

## 4.1. Instalar WSL2

Abrir **PowerShell como Administrador**:

```powershell
wsl --install
```

Reiniciar Windows si lo solicita.

Después:

```powershell
wsl --update
wsl --status
```

Se recomienda Ubuntu como distribución.

Entrar con:

```powershell
wsl
```

---

## 4.2. Instalar Docker Desktop

Instalar Docker Desktop y habilitar:

```text
Settings
→ General
→ Use the WSL 2 based engine
```

Después:

```text
Settings
→ Resources
→ WSL Integration
→ habilitar la distribución utilizada
```

En WSL comprobar:

```bash
docker --version
docker compose version
```

No es necesario instalar una segunda instancia de Docker dentro de WSL si se utiliza Docker Desktop con integración WSL.

---

## 4.3. Herramientas en WSL

```bash
sudo apt update

sudo apt install -y \
  git \
  curl \
  wget \
  unzip \
  zip \
  jq \
  build-essential \
  openssl
```

Comprobar:

```bash
git --version
openssl version
```

---

# 5. Alternativa: Windows 10/11 nativo

También puede ejecutarse todo directamente en PowerShell.

Instalar:

- Git for Windows.
- Docker Desktop.
- VS Code.
- Node.js mediante NVM for Windows, o Node 20.x directamente.

Comprobar en PowerShell:

```powershell
git --version
docker --version
docker compose version
node --version
npm --version
```

Para reproducir la línea base utilizada por el equipo se recomienda:

```text
Node.js 20.x
```

La instalación validada originalmente utilizó:

```text
Node.js 20.20.2
npm 10.8.2
```

> El backend puede mostrar un warning `EBADENGINE` relacionado con una dependencia de Prisma que declara Node >=22.  
> En la línea base validada, Prisma, compilación y ejecución funcionaron correctamente con Node 20.  
> **No cambiar a Node 22 automáticamente** solo por ese warning.

---

# 6. Instalar Node 20 con NVM en WSL

En WSL:

```bash
git clone https://github.com/nvm-sh/nvm.git ~/.nvm
cd ~/.nvm
git checkout v0.40.3
```

Si `~/.nvm` ya existe, no volver a clonarlo. Solo comprobar:

```bash
cd ~/.nvm
git checkout v0.40.3
```

Agregar a `~/.bashrc` o `~/.zshrc`:

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

Recargar:

```bash
source ~/.bashrc
```

o, si se usa Zsh:

```bash
source ~/.zshrc
```

Instalar Node:

```bash
nvm install 20
nvm use 20
nvm alias default 20
```

Validar:

```bash
nvm --version
node --version
npm --version
nvm current
```

---

# 7. Crear el workspace

## 7.1. En WSL

```bash
mkdir -p ~/lab/randomfates/{repos,infra,docs/{baseline,work},qa/{api,e2e,performance,security},evidence,reports,logs,incoming}
```

Validar:

```bash
find ~/lab/randomfates -maxdepth 2 -type d | sort
```

---

## 7.2. En Windows nativo

Se recomienda usar:

```text
C:\RandomFatesQA
```

PowerShell:

```powershell
$RF_ROOT = "C:\RandomFatesQA"

New-Item -ItemType Directory -Force -Path `
  "$RF_ROOT\repos", `
  "$RF_ROOT\infra", `
  "$RF_ROOT\docs\baseline", `
  "$RF_ROOT\docs\work", `
  "$RF_ROOT\qa\api", `
  "$RF_ROOT\qa\e2e", `
  "$RF_ROOT\qa\performance", `
  "$RF_ROOT\qa\security", `
  "$RF_ROOT\evidence", `
  "$RF_ROOT\reports", `
  "$RF_ROOT\logs", `
  "$RF_ROOT\incoming"
```

---

# 8. Clonar los repositorios

Repositorios oficiales del proyecto:

```text
https://github.com/Emma3TC-main/randomfates-backend
https://github.com/Emma3TC-main/random-fates-frontend
```

## WSL

```bash
cd ~/lab/randomfates/repos

git clone https://github.com/Emma3TC-main/randomfates-backend.git
git clone https://github.com/Emma3TC-main/random-fates-frontend.git
```

## Windows PowerShell

```powershell
cd C:\RandomFatesQA\repos

git clone https://github.com/Emma3TC-main/randomfates-backend.git
git clone https://github.com/Emma3TC-main/random-fates-frontend.git
```

Validar:

```bash
git -C randomfates-backend status --short
git -C random-fates-frontend status --short
```

Ambos comandos deberían quedar sin salida.

---

# 9. Baseline de referencia del equipo

La línea base validada durante la preparación original fue:

```text
Backend:
78cfbd19605493a4607baebc93fba96648ec8eeb

Frontend:
bd6e7931b03004384ae14fd6116dabe46f766d80
```

Comprobar:

```bash
git -C randomfates-backend rev-parse HEAD
git -C random-fates-frontend rev-parse HEAD
```

Si `main` ha cambiado y el docente/equipo necesita reproducibilidad estricta, informar al líder antes de continuar.

No mover ni reescribir `main` sin coordinación.

---

# 10. Guardar baseline de commits

## WSL

```bash
mkdir -p ~/lab/randomfates/evidence/baseline

git -C ~/lab/randomfates/repos/randomfates-backend rev-parse HEAD \
  > ~/lab/randomfates/evidence/baseline/backend.commit

git -C ~/lab/randomfates/repos/random-fates-frontend rev-parse HEAD \
  > ~/lab/randomfates/evidence/baseline/frontend.commit
```

## Windows PowerShell

```powershell
New-Item -ItemType Directory -Force C:\RandomFatesQA\evidence\baseline

git -C C:\RandomFatesQA\repos\randomfates-backend rev-parse HEAD `
  | Out-File C:\RandomFatesQA\evidence\baseline\backend.commit

git -C C:\RandomFatesQA\repos\random-fates-frontend rev-parse HEAD `
  | Out-File C:\RandomFatesQA\evidence\baseline\frontend.commit
```

---

# 11. Copiar la documentación de pruebas

Cada integrante debe recibir:

```text
RandomFates_Documentacion_Pruebas.zip
Plan_de_Pruebas_RandomFates_Completo_v0.2(2).docx
```

Colocarlos primero en:

```text
incoming/
```

## WSL

```bash
cd ~/lab/randomfates

unzip incoming/RandomFates_Documentacion_Pruebas.zip \
  -d docs/baseline/

cp "incoming/Plan_de_Pruebas_RandomFates_Completo_v0.2(2).docx" \
   docs/baseline/
```

## Windows PowerShell

```powershell
Expand-Archive `
  C:\RandomFatesQA\incoming\RandomFates_Documentacion_Pruebas.zip `
  C:\RandomFatesQA\docs\baseline `
  -Force

Copy-Item `
  "C:\RandomFatesQA\incoming\Plan_de_Pruebas_RandomFates_Completo_v0.2(2).docx" `
  "C:\RandomFatesQA\docs\baseline\"
```

Regla:

```text
docs/baseline = solo lectura
docs/work     = documentos que se vayan generando o actualizando
```

---

# 12. Preparar Docker Compose

Ir a:

```text
infra/
```

## WSL

```bash
cd ~/lab/randomfates/infra
```

## Windows

```powershell
cd C:\RandomFatesQA\infra
```

Crear:

```text
docker-compose.qa.yml
```

con:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: randomfates-postgres
    restart: unless-stopped

    env_file:
      - .env

    ports:
      - "127.0.0.1:5432:5432"

    volumes:
      - randomfates_pgdata:/var/lib/postgresql/data

    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U randomfates -d randomfates_dev"]
      interval: 5s
      timeout: 5s
      retries: 10

  mailpit:
    image: axllent/mailpit:latest
    container_name: randomfates-mailpit
    restart: unless-stopped

    ports:
      - "127.0.0.1:1025:1025"
      - "127.0.0.1:8025:8025"

  adminer:
    image: adminer:latest
    container_name: randomfates-adminer
    restart: unless-stopped

    depends_on:
      postgres:
        condition: service_healthy

    ports:
      - "127.0.0.1:8080:8080"

volumes:
  randomfates_pgdata:
```

---

# 13. Generar contraseña local de PostgreSQL

Cada integrante debe usar una contraseña distinta.

## WSL / Git Bash

```bash
DB_PASSWORD="$(openssl rand -hex 24)"
```

Crear `infra/.env`:

```bash
cat > .env <<EOF2
POSTGRES_USER=randomfates
POSTGRES_PASSWORD=${DB_PASSWORD}
POSTGRES_DB=randomfates_dev
EOF2
```

Proteger:

```bash
chmod 600 .env
unset DB_PASSWORD
```

---

## Windows PowerShell

Usar esta función para generar un secreto criptográficamente aleatorio:

```powershell
function New-HexSecret([int]$Bytes = 24) {
    $data = New-Object byte[] $Bytes
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($data)
    $rng.Dispose()
    return (($data | ForEach-Object { $_.ToString("x2") }) -join "")
}

$DB_PASSWORD = New-HexSecret 24
```

Crear:

```powershell
@"
POSTGRES_USER=randomfates
POSTGRES_PASSWORD=$DB_PASSWORD
POSTGRES_DB=randomfates_dev
"@ | Set-Content -Encoding ASCII .env

Remove-Variable DB_PASSWORD
```

> **Nunca compartir la contraseña local en capturas, chat, informe o repositorio.**

---

# 14. Validar Docker Compose

## WSL

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  config --quiet
```

## PowerShell

```powershell
docker compose --env-file .env -f docker-compose.qa.yml config --quiet
```

Si no aparece error, continuar.

---

# 15. Levantar infraestructura

## WSL

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  up -d
```

## Windows PowerShell

```powershell
docker compose --env-file .env -f docker-compose.qa.yml up -d
```

Comprobar:

```bash
docker compose --env-file .env -f docker-compose.qa.yml ps
```

Se espera:

```text
randomfates-postgres   healthy
randomfates-mailpit    healthy / running
randomfates-adminer    running
```

---

# 16. Validar PostgreSQL

```bash
docker exec randomfates-postgres \
  pg_isready -U randomfates -d randomfates_dev
```

Esperado:

```text
/var/run/postgresql:5432 - accepting connections
```

---

# 17. Crear las bases de pruebas

`randomfates_dev` se crea automáticamente.

Crear:

```bash
docker exec randomfates-postgres \
  psql -U randomfates -d postgres \
  -c "CREATE DATABASE randomfates_test OWNER randomfates;"
```

```bash
docker exec randomfates-postgres \
  psql -U randomfates -d postgres \
  -c "CREATE DATABASE randomfates_e2e OWNER randomfates;"
```

Listar:

```bash
docker exec randomfates-postgres \
  psql -U randomfates -d postgres \
  -c "\l"
```

Deben existir:

```text
randomfates_dev
randomfates_test
randomfates_e2e
```

Uso:

```text
randomfates_dev
→ ejecución manual y smoke tests

randomfates_test
→ unitarias/integración que necesiten persistencia

randomfates_e2e
→ API, E2E y pruebas destructivas controladas
```

---

# 18. Configurar backend

Entrar al backend.

## WSL

```bash
cd ~/lab/randomfates/repos/randomfates-backend
```

## Windows

```powershell
cd C:\RandomFatesQA\repos\randomfates-backend
```

Comprobar que `.env` está ignorado:

```bash
git check-ignore -v .env
```

---

# 19. Crear secretos del backend en WSL

Se requieren:

```text
JWT_SECRET
OTP_PEPPER
```

Cargar la contraseña de infraestructura sin imprimirla:

```bash
set -a
source ../../infra/.env
set +a
```

Generar secretos:

```bash
JWT_SECRET_LOCAL="$(openssl rand -hex 48)"
OTP_PEPPER_LOCAL="$(openssl rand -hex 48)"
```

Crear `.env`:

```bash
cat > .env <<EOF2
NODE_ENV=development

PORT=3000
API_PREFIX=/v1

DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/randomfates_dev
DIRECT_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/randomfates_dev

JWT_SECRET=${JWT_SECRET_LOCAL}
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_DAYS=7
BCRYPT_SALT_ROUNDS=10

CORS_ORIGIN=http://localhost:5173

OTP_EXPIRES_MINUTES=5
OTP_MAX_ATTEMPTS=5
OTP_PEPPER=${OTP_PEPPER_LOCAL}

RESEND_API_KEY=
FORCE_REAL_EMAIL_IN_DEV=false
MAIL_FROM="RandomFates <noreply@randomfates.test>"

ADMIN_API_SEGMENT=/ops
FRONTEND_BASE_URL=http://localhost:5173

PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_CURRENCY=USD
PAYPAL_ENABLE_MOCK=true
EOF2

chmod 600 .env
```

Limpiar variables:

```bash
unset POSTGRES_USER
unset POSTGRES_PASSWORD
unset POSTGRES_DB
unset JWT_SECRET_LOCAL
unset OTP_PEPPER_LOCAL
```

---

# 20. Backend `.env` en Windows PowerShell

Cargar `infra/.env`:

```powershell
$infra = Get-Content C:\RandomFatesQA\infra\.env |
    Where-Object { $_ -match "=" } |
    ForEach-Object {
        $parts = $_ -split "=", 2
        [PSCustomObject]@{
            Key = $parts[0]
            Value = $parts[1]
        }
    }

$POSTGRES_USER = ($infra | Where-Object Key -eq "POSTGRES_USER").Value
$POSTGRES_PASSWORD = ($infra | Where-Object Key -eq "POSTGRES_PASSWORD").Value
```

Generar secretos:

```powershell
function New-HexSecret([int]$Bytes = 48) {
    $data = New-Object byte[] $Bytes
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($data)
    $rng.Dispose()
    return (($data | ForEach-Object { $_.ToString("x2") }) -join "")
}

$JWT_SECRET_LOCAL = New-HexSecret 48
$OTP_PEPPER_LOCAL = New-HexSecret 48
```

Crear `.env`:

```powershell
@"
NODE_ENV=development

PORT=3000
API_PREFIX=/v1

DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/randomfates_dev
DIRECT_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/randomfates_dev

JWT_SECRET=${JWT_SECRET_LOCAL}
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_DAYS=7
BCRYPT_SALT_ROUNDS=10

CORS_ORIGIN=http://localhost:5173

OTP_EXPIRES_MINUTES=5
OTP_MAX_ATTEMPTS=5
OTP_PEPPER=${OTP_PEPPER_LOCAL}

RESEND_API_KEY=
FORCE_REAL_EMAIL_IN_DEV=false
MAIL_FROM="RandomFates <noreply@randomfates.test>"

ADMIN_API_SEGMENT=/ops
FRONTEND_BASE_URL=http://localhost:5173

PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_CURRENCY=USD
PAYPAL_ENABLE_MOCK=true
"@ | Set-Content -Encoding ASCII .env
```

Limpiar:

```powershell
Remove-Variable POSTGRES_USER
Remove-Variable POSTGRES_PASSWORD
Remove-Variable JWT_SECRET_LOCAL
Remove-Variable OTP_PEPPER_LOCAL
```

---

# 21. Instalar backend

```bash
npm ci
```

Es posible observar:

```text
npm WARN EBADENGINE
```

relacionado con una dependencia de Prisma.

Mientras `npm ci` termine correctamente, continuar.

**No ejecutar:**

```bash
npm audit fix
npm audit fix --force
npm install prisma@latest
npm install @prisma/client@latest
```

---

# 22. Validar Prisma

```bash
npx prisma validate
```

Esperado:

```text
The schema at prisma/schema.prisma is valid
```

Generar cliente:

```bash
npx prisma generate
```

---

# 23. Crear el esquema local

```bash
npx prisma db push
```

Esperado:

```text
Your database is now in sync with your Prisma schema.
```

Comprobar tablas:

```bash
docker exec randomfates-postgres \
  psql -U randomfates -d randomfates_dev \
  -c "\dt"
```

En la línea base validada se obtuvieron **16 tablas**:

```text
audit_logs
auth_otp_challenges
executions
import_jobs
participants
payments
plans
prizes
raffles
realtime_events
result_winners
results
sessions
subscriptions
usage_metrics
users
```

---

# 24. Compilar backend

```bash
npm run build
```

Debe terminar sin errores TypeScript.

---

# 25. Levantar backend

```bash
npm run dev
```

Esperado:

```text
RandomFates API running on http://localhost:3000/v1
```

Mantener esa terminal abierta.

---

# 26. Smoke tests del backend

## WSL

```bash
curl -i http://127.0.0.1:3000/v1/health
curl -i http://127.0.0.1:3000/v1/health/db
```

## Windows PowerShell

Usar `curl.exe`:

```powershell
curl.exe -i http://127.0.0.1:3000/v1/health
curl.exe -i http://127.0.0.1:3000/v1/health/db
```

Ambos deben responder:

```text
HTTP/1.1 200 OK
```

La respuesta de DB debe indicar:

```text
"database":"ok"
```

---

# 27. Configurar frontend

Entrar:

## WSL

```bash
cd ~/lab/randomfates/repos/random-fates-frontend
```

## Windows

```powershell
cd C:\RandomFatesQA\repos\random-fates-frontend
```

Instalar:

```bash
npm ci
```

Crear `.env`:

```env
REACT_APP_API_URL=http://localhost:3000/v1

PORT=5173
HOST=127.0.0.1
BROWSER=none

REACT_APP_ADMIN_CONSOLE_PATH=/ops-console
REACT_APP_ADMIN_API_SEGMENT=/ops
```

---

# 28. Compilar frontend

```bash
npm run build
```

Se espera una compilación exitosa.

---

# 29. Levantar frontend

## Windows nativo

El script existente está preparado para Windows:

```powershell
npm start
```

Debe usar el puerto:

```text
5173
```

---

## WSL / Linux

Para evitar diferencias del script Windows:

```bash
HOST=127.0.0.1 \
PORT=5173 \
BROWSER=none \
npx react-scripts start
```

Esperado:

```text
Compiled successfully!
```

---

# 30. Comprobar frontend

## WSL

```bash
curl -I http://127.0.0.1:5173
```

## Windows

```powershell
curl.exe -I http://127.0.0.1:5173
```

Esperado:

```text
HTTP/1.1 200 OK
```

Abrir:

```text
http://localhost:5173
```

---

# 31. Abrir Mailpit

```text
http://localhost:8025
```

Debe aparecer la interfaz Mailpit.

## Importante

En la línea base actual del backend el envío OTP usa:

```text
Resend
o
log de desarrollo en consola
```

Por ello Mailpit puede aparecer vacío.

Con:

```env
RESEND_API_KEY=
FORCE_REAL_EMAIL_IN_DEV=false
```

el OTP se imprime en la terminal del backend.

Esto es comportamiento esperado del baseline actual.

---

# 32. Abrir Adminer

```text
http://localhost:8080
```

Datos:

```text
System: PostgreSQL
Server: postgres
Username: randomfates
Password: contraseña de infra/.env
Database: randomfates_dev
```

**El servidor debe ser `postgres`, no `localhost`, porque Adminer se conecta desde el mismo Docker Compose.**

---

# 33. Primer smoke test funcional

Abrir:

```text
http://localhost:5173
```

## Registro

Crear un usuario de QA.

Ejemplo:

```text
qa.integrante01@example.test
```

Usar una contraseña temporal de QA, nunca una contraseña personal real.

Comprobar:

```text
Crear cuenta
→ POST /v1/auth/register
→ usuario creado
→ dashboard / sesión
```

En Adminer:

```text
randomfates_dev
→ public
→ users
```

Debe aparecer el registro.

---

# 34. Login + OTP

Cerrar sesión.

Volver a:

```text
Ingresar
```

El flujo esperado:

```text
POST /v1/auth/login
→ backend genera OTP
→ backend imprime OTP en consola
→ frontend abre /auth/otp
→ ingresar OTP
→ POST /v1/auth/otp/verify
→ sesión autenticada
→ dashboard
```

El OTP debe tener seis dígitos.

**Nunca incluir el OTP en screenshots del informe.**

---

# 35. Validar dashboard

Después del login comprobar:

- Dashboard carga.
- Correo visible corresponde al usuario.
- Rutas protegidas funcionan.
- La página `Cuenta` abre.
- `Ctrl + R` / recarga no rompe inmediatamente la sesión.
- No aparecen errores 500.
- No aparece error CORS.

---

# 36. PayPal mock

El baseline utiliza:

```env
PAYPAL_MODE=sandbox
PAYPAL_ENABLE_MOCK=true
```

Por tanto cualquier flujo simulado de pago debe permanecer en sandbox/mock.

No utilizar:

```text
PayPal Live
tarjetas reales
dinero real
```

---

# 37. DevTools para evidencias

Abrir:

```text
F12
→ Network
→ Fetch/XHR
```

Registrar:

- URL.
- Método.
- HTTP status.
- Tiempo.
- Flujo funcional.

No capturar:

- contraseña,
- OTP,
- JWT,
- refresh token,
- cookies,
- secretos,
- API keys.

---

# 38. Evidencias del baseline

Crear:

```text
evidence/YYYY-MM-DD/baseline/
```

## WSL

```bash
DATE=$(date +%F)
BASE=~/lab/randomfates/evidence/$DATE/baseline

mkdir -p "$BASE"
```

Guardar backend:

```bash
curl -sS -i http://127.0.0.1:3000/v1/health \
  > "$BASE/backend-health.txt"

curl -sS -i http://127.0.0.1:3000/v1/health/db \
  > "$BASE/backend-health-db.txt"
```

Frontend:

```bash
curl -sS -I http://127.0.0.1:5173 \
  > "$BASE/frontend-health.txt"
```

Docker:

```bash
docker compose \
  --env-file ~/lab/randomfates/infra/.env \
  -f ~/lab/randomfates/infra/docker-compose.qa.yml \
  ps > "$BASE/docker-services.txt"
```

Commits:

```bash
git -C ~/lab/randomfates/repos/randomfates-backend rev-parse HEAD \
  > "$BASE/backend-commit.txt"

git -C ~/lab/randomfates/repos/random-fates-frontend rev-parse HEAD \
  > "$BASE/frontend-commit.txt"
```

---

# 39. No modificar todavía `main`

Durante la preparación inicial:

```text
main = baseline
```

No corregir defectos directamente sobre `main`.

Cuando el equipo acuerde comenzar implementación de QA/correcciones, se crearán ramas específicas.

Ejemplo posterior:

```bash
git switch -c qa/lab-server
```

Pero este paso debe hacerse coordinadamente.

---

# 40. Comandos diarios para iniciar el laboratorio

## 40.1. Infraestructura

Entrar a `infra/`.

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  up -d
```

---

## 40.2. Backend

```bash
cd repos/randomfates-backend
npm run dev
```

---

## 40.3. Frontend en Windows

```powershell
cd repos\random-fates-frontend
npm start
```

---

## 40.4. Frontend en WSL

```bash
cd repos/random-fates-frontend

HOST=127.0.0.1 \
PORT=5173 \
BROWSER=none \
npx react-scripts start
```

---

# 41. Comandos para detener el laboratorio

Detener servicios Docker conservando datos:

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  stop
```

Volver a iniciarlos:

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  start
```

---

# 42. Apagar y eliminar contenedores sin eliminar BD

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  down
```

El volumen PostgreSQL se conserva.

---

# 43. RESET COMPLETO — comando destructivo

Solo si se necesita reconstruir todo desde cero:

```bash
docker compose \
  --env-file .env \
  -f docker-compose.qa.yml \
  down -v
```

> **ADVERTENCIA:** `-v` elimina el volumen de PostgreSQL y todos los datos locales.

Después será necesario:

1. `up -d`
2. recrear `randomfates_test`
3. recrear `randomfates_e2e`
4. ejecutar `npx prisma db push`
5. repetir smoke tests

---

# 44. Ver logs

PostgreSQL:

```bash
docker logs --tail 100 randomfates-postgres
```

Mailpit:

```bash
docker logs --tail 100 randomfates-mailpit
```

Adminer:

```bash
docker logs --tail 100 randomfates-adminer
```

---

# 45. Problemas frecuentes

## Docker no responde

Windows:

```powershell
docker ps
```

Si falla, comprobar que Docker Desktop esté abierto.

WSL:

```bash
docker ps
```

Si Docker Desktop no aparece, revisar WSL Integration.

---

## Puerto ocupado

### WSL

```bash
ss -lntp | grep -E ':(3000|5173|5432|1025|8025|8080)\b'
```

### Windows

```powershell
Get-NetTCPConnection -State Listen |
  Where-Object {
    $_.LocalPort -in 3000,5173,5432,1025,8025,8080
  }
```

---

## `P4001 The introspected database was empty`

Puede aparecer al ejecutar:

```bash
npx prisma db pull
```

sobre una base vacía.

No es un fallo del proyecto.

Para crear el esquema usar:

```bash
npx prisma db push
```

---

## `npm WARN EBADENGINE`

Actualmente puede aparecer por una dependencia Prisma.

Si:

```text
npm ci
prisma validate
prisma generate
npm run build
npm run dev
```

funcionan, registrar el warning y continuar con el baseline.

No actualizar dependencias unilateralmente.

---

## Mailpit está vacío

Es esperado mientras el backend use el proveedor actual de correo de desarrollo.

El OTP aparece en la consola del backend.

---

## Error CORS

Backend:

```env
CORS_ORIGIN=http://localhost:5173
```

Frontend:

```env
REACT_APP_API_URL=http://localhost:3000/v1
```

Reiniciar ambos procesos después de modificar `.env`.

---

## Adminer no conecta

Usar:

```text
Server: postgres
```

No:

```text
localhost
```

---

## Frontend no inicia en WSL

Usar:

```bash
HOST=127.0.0.1 \
PORT=5173 \
BROWSER=none \
npx react-scripts start
```

---

# 46. Checklist de instalación por integrante

Marcar todo antes de comenzar pruebas:

```text
[ ] Git instalado.
[ ] Docker Desktop instalado.
[ ] Docker Compose disponible.
[ ] Node 20 disponible.
[ ] Repositorios clonados.
[ ] Commits registrados.
[ ] Documentación copiada a docs/baseline.
[ ] PostgreSQL healthy.
[ ] Mailpit activo.
[ ] Adminer activo.
[ ] randomfates_dev creada.
[ ] randomfates_test creada.
[ ] randomfates_e2e creada.
[ ] Backend .env configurado.
[ ] Frontend .env configurado.
[ ] npm ci backend PASS.
[ ] prisma validate PASS.
[ ] prisma generate PASS.
[ ] prisma db push PASS.
[ ] Backend build PASS.
[ ] /v1/health -> HTTP 200.
[ ] /v1/health/db -> HTTP 200.
[ ] 16 tablas visibles.
[ ] npm ci frontend PASS.
[ ] Frontend build PASS.
[ ] Frontend -> HTTP 200.
[ ] http://localhost:5173 carga.
[ ] Mailpit abre.
[ ] Adminer abre.
[ ] Registro funcional.
[ ] Usuario visible en PostgreSQL.
[ ] Login funcional.
[ ] OTP generado.
[ ] Verificación OTP funcional.
[ ] Dashboard funcional.
[ ] Recarga de sesión validada.
[ ] Evidencias guardadas sin secretos.
```

---

# 47. Configuración final común esperada

Todos los integrantes deben terminar aproximadamente así:

```text
RandomFates QA Local
│
├── Node 20
│
├── Frontend
│   └── http://localhost:5173
│
├── Backend
│   └── http://localhost:3000/v1
│
├── Docker
│   ├── PostgreSQL 16
│   │   ├── randomfates_dev
│   │   ├── randomfates_test
│   │   └── randomfates_e2e
│   ├── Mailpit
│   │   ├── SMTP :1025
│   │   └── Web  :8025
│   └── Adminer
│       └── :8080
│
├── PayPal
│   └── sandbox/mock
│
├── docs
│   ├── baseline
│   └── work
│
├── qa
│   ├── api
│   ├── e2e
│   ├── performance
│   └── security
│
├── evidence
└── reports
```

---

# 48. Próxima etapa

Una vez que **todos los integrantes hayan completado el checklist**, recién se debe comenzar con la infraestructura formal de pruebas:

```text
1. Auditoría de baseline.
2. Casos de prueba.
3. Jest/Supertest.
4. Pruebas de integración.
5. API black-box.
6. Playwright E2E.
7. Regresión.
8. Rendimiento.
9. Seguridad.
10. Consolidación de evidencias y defectos.
```

La prioridad es que todos partan del **mismo SUT, misma configuración y misma línea base**, evitando que una diferencia local sea confundida con un defecto del software.

---

# 49. Regla final del equipo

Antes de reportar un defecto:

```text
1. Confirmar que el entorno cumple esta guía.
2. Reproducir el problema.
3. Registrar commit.
4. Registrar datos de prueba.
5. Registrar resultado esperado.
6. Registrar resultado observado.
7. Conservar evidencia.
8. Verificar que no sea un problema local de configuración.
```

Nunca modificar el sistema únicamente para “hacer que la prueba pase” sin registrar primero el fallo original.

---

**Fin de la guía de preparación del laboratorio QA de RandomFates.**
