# Backend Structure

## Arquitectura usada

```txt
Route
 ↓
Controller
 ↓
Service
 ↓
Prisma
 ↓
PostgreSQL
```

---

## Carpetas principales

### modules/

Contiene los módulos del sistema:

- auth
- users
- raffles
- billing
- health
- participants
- prizes
- executions
- results
- audit

---

### shared/

Código reutilizable:

- DTOs
- enums
- helpers
- constants

---

### infrastructure/

Servicios técnicos:

- prisma
- websocket
- security

---

No existe una capa `Repository` separada en la implementación actual. Los servicios
usan el cliente Prisma directamente. `src/app.ts` compone diez routers bajo el
prefijo configurable `API_PREFIX`; `src/server.ts` es el único punto que abre el
listener HTTP.

El directorio `infrastructure/websocket/` conserva eventos en PostgreSQL mediante
`RealtimeEvent`; no implementa un servidor ni transporte WebSocket.
