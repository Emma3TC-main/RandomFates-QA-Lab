# Troubleshooting

| Síntoma | Causa probable | Acción |
| --- | --- | --- |
| Frontend abre en 3000 o colisiona | `.env` no contiene `PORT=5173` | Revise `.env`, cierre procesos y reinicie `npm start`. |
| CORS bloquea solicitudes | `CORS_ORIGIN` no coincide exactamente | Use `http://localhost:5173` o lista separada por comas. |
| Prisma no conecta | URL vacía, host/puerto incorrecto o pooler incompatible | Revise `DATABASE_URL`/`DIRECT_URL` sin imprimir secretos; ejecute health/db. |
| Prisma indica que faltan tablas | Esquema no sincronizado | Confirme base aislada y mecanismo aprobado; el ZIP no trae migraciones. |
| OTP no llega | Resend sin clave/remitente o modo local | Revise configuración. En local controlado, el OTP puede aparecer en consola. |
| OTP siempre falla | Challenge consumido/expirado, seis dígitos inválidos o máximo alcanzado | Solicite un nuevo OTP; no reutilice el challenge anterior. |
| Ruta admin responde 403 | Usuario no admin o MFA mayor a 15 min | Confirme rol y vuelva a iniciar login/OTP. |
| Token renovado pero admin pierde MFA | El refresh crea tokens sin `mfaVerifiedAt` | Vuelva a iniciar sesión y complete OTP; registre la observación. |
| CSV rechazado en Free | Entitlement deshabilita fuente CSV | Use carga manual o una cuenta Premium de prueba. |
| Publicar falla | No hay al menos un participante y un premio | Complete ambos y repita. |
| Ejecutar falla | Estado final/cancelado, sin datos, otra ejecución activa o límite del plan | Consulte sorteo, participantes, premios, ejecuciones y cuenta. |
| Resultado público 404 | Sorteo no público o hash inexistente | Publique el sorteo y use el hash exacto de su ejecución. |
| PayPal no crea orden | Credenciales ausentes, modo incorrecto o plan Free | Revise sandbox y elija plan con precio mayor que cero. |
| UI espera actualizaciones en vivo | Existe persistencia `RealtimeEvent`, pero no transporte WebSocket ni cliente suscrito | Consulte por REST; registre CAR-12 como integración E2E bloqueada y no simule recepción en vivo. |
| Dashboard muestra cero/valores incompletos | Datos del API o forma de respuesta no coinciden | Capture request/response y contraste el servicio `dashboardService`. |

No corrija datos directamente en una base compartida para “hacer pasar” un caso. Restaure un dataset controlado, registre el defecto o marque el escenario bloqueado.
