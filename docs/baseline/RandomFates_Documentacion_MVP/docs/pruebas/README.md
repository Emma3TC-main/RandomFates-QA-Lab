# Manual de pruebas del MVP

El Plan v0.2 define 22 características a probar, pero no contiene un catálogo con IDs y pasos individuales. Los 64 casos y actividades de esta carpeta convierten esas características en procedimientos reproducibles y solo usan comportamientos respaldados por el código o por el alcance funcional. No registran resultados inventados.

## Escenarios

| Archivo | Cobertura del plan |
| --- | --- |
| `01-autenticacion-y-acceso.md` | Registro/login, OTP, JWT/refresh, RBAC, correo |
| `02-sorteos-participantes-premios.md` | Sorteos, participantes/premios, límites, estados |
| `03-ejecucion-resultados-persistencia.md` | Random Engine, ejecución, evidencia, transacciones, eventos persistidos y bloqueo WebSocket E2E |
| `04-planes-pagos-administracion.md` | Free/Premium, PayPal, panel, auditoría |
| `05-api-frontend-e2e.md` | API, contratos, errores, interfaz y flujo E2E |
| `06-no-funcionales-y-regresion.md` | Rendimiento, seguridad, usabilidad, accesibilidad y CI/regresión |
| `07-modos-de-juego.md` | Selección de tipo, renderización y comportamiento específico de random, roulette y slots |

## Estados permitidos del resultado

- **Aprobado**: coincide con el resultado esperado y existe evidencia suficiente.
- **Fallido**: existe una diferencia reproducible.
- **Bloqueado**: dependencia o ambiente impide ejecutar.
- **No aplicable**: la capacidad no existe en la versión bajo prueba, con justificación.
- **No ejecutado**: todavía no se inició.

## Regla de evidencia

Cada ejecución debe registrar versión/commit, fecha, responsable, ambiente, datos no sensibles, pasos realizados, respuesta observada, estado y referencia de evidencia. Los casos de esta entrega conservan **Resultado obtenido: Pendiente de ejecución**.

## Criterios del plan

Se mantienen los criterios CR-01 a CR-09 del Plan v0.2. Debe destacarse que CR-01 (80 % de cobertura), la suite backend y varios componentes de CI son metas del plan, no capacidades verificables en el código recibido.
