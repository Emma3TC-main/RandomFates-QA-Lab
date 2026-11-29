# Documentación del MVP RandomFates

Esta carpeta describe el MVP que aparece en el código fuente entregado. Su finalidad es permitir que el equipo comprenda la lógica funcional, prepare un entorno local, opere los flujos disponibles y ejecute manualmente los escenarios previstos en el Plan de Pruebas v0.2.

## Lectura recomendada

1. [`proyecto/descripcion-y-alcance.md`](proyecto/descripcion-y-alcance.md): problema, actores, alcance y estado funcional.
2. [`proyecto/mapa-implementacion.md`](proyecto/mapa-implementacion.md): diferencia entre lo definido, implementado, parcial y futuro.
3. [`funcional/logica-y-reglas.md`](funcional/logica-y-reglas.md): procesos y reglas confirmadas en código.
4. [`tecnico/arquitectura.md`](tecnico/arquitectura.md): componentes, responsabilidades y límites reales.
5. [`configuracion/entorno-local.md`](configuracion/entorno-local.md): preparación y orden de arranque que deberá ejecutar el equipo.
6. [`pruebas/README.md`](pruebas/README.md): catálogo, preparación, ejecución y evidencia.
7. [`pruebas/matriz-trazabilidad.md`](pruebas/matriz-trazabilidad.md): relación entre negocio, implementación y pruebas.
8. [`discrepancias-y-pendientes.md`](discrepancias-y-pendientes.md): decisiones que requieren confirmación.

## Criterio de interpretación

| Fuente | Uso en esta documentación |
| --- | --- |
| Código fuente recibido | Determina la implementación actual del MVP. |
| Plan de Pruebas v0.2 | Determina las características y clases de prueba que deben cubrirse. |
| Documento complementario | Determina el contexto, los actores y la lógica funcional pretendida. |
| Documento técnico | Aporta arquitectura y diseño; se conserva solo cuando coincide con el código final. |

No se ejecutó la aplicación ni ninguna prueba. Por ello, todos los casos incluyen resultado esperado y evidencia que debe registrarse, pero el campo **Resultado obtenido** permanece como **Pendiente de ejecución**.

El catálogo corregido contiene 64 casos y actividades, incluidos casos separados para ruleta, selección aleatoria, slots, protección administrativa y auditoría.

## Estructura

```text
docs/
├── README.md
├── proyecto/
│   ├── descripcion-y-alcance.md
│   ├── mapa-implementacion.md
│   └── glosario.md
├── funcional/
│   ├── actores-y-modulos.md
│   ├── logica-y-reglas.md
│   └── flujos.md
├── tecnico/
│   ├── arquitectura.md
│   ├── api-rest.md
│   ├── datos.md
│   └── seguridad-e-integraciones.md
├── configuracion/
│   ├── entorno-local.md
│   ├── variables-entorno.md
│   └── troubleshooting.md
├── pruebas/
│   ├── README.md
│   ├── preparacion-y-evidencia.md
│   ├── matriz-trazabilidad.md
│   └── escenarios/
└── discrepancias-y-pendientes.md
```
