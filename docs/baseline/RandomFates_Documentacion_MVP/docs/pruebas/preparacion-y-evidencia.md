# Preparación, ejecución y evidencia

## Encabezado de ejecución

Registre antes de cada caso:

```text
Caso:
Versión/commit:
Fecha y hora:
Responsable:
Frontend URL:
API URL:
Base/dataset de prueba:
Modo correo: consola controlada | Resend
Modo PayPal: mock | sandbox
Navegador/dispositivo:
```

## Datos mínimos

- Cuenta Free activa.
- Cuenta Premium activa o flujo para activarla.
- Cuenta Admin con OTP reciente.
- Dos cuentas de organizador para probar propiedad.
- Sorteo vacío, sorteo listo y sorteo finalizado.
- Participantes ficticios con identificadores únicos y correos de prueba.
- Plan de pago y cuentas PayPal Sandbox si aplica.

Los valores reales quedan **Pendientes de confirmación** y deben prepararse sin datos personales reales.

## Secuencia de ejecución

1. Verifique health y health/db.
2. Confirme que el dataset corresponde al caso.
3. Ejecute únicamente los pasos del caso.
4. Capture UI y/o request/response, ocultando tokens, OTP, cookies, claves y URLs con credenciales.
5. Consulte la entidad persistida solo mediante acceso autorizado.
6. Registre resultado, defecto y evidencia.
7. Restaure o recree el dataset antes de repetir.

## Evidencia recomendada

| Tipo de caso | Evidencia mínima |
| --- | --- |
| UI/E2E | Captura antes/después, URL sin secretos y mensaje visible. |
| API | Método/ruta, status y body sanitizado. |
| Persistencia | Consulta autorizada o respuesta que muestre IDs/estados; no exportar datos reales. |
| Seguridad | Request/response sanitizado, alcance y autorización de la prueba. |
| Rendimiento | Script/configuración, ventana, concurrencia, percentiles, errores y recursos. |
| Usabilidad | Guion, consentimiento, observaciones anonimizadas y éxito de tarea. |

## Plantilla de resultado

```markdown
- Resultado obtenido: Pendiente de ejecución | Aprobado | Fallido | Bloqueado | N/A
- Observación:
- Evidencia:
- Defecto relacionado:
- Responsable de retest:
```

