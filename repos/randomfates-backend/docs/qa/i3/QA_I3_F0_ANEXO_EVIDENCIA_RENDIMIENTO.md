# RandomFates — Anexo posterior I3-F0: recepción de evidencia JMeter

**Fecha de recepción y revisión:** 28 de noviembre de 2026.  
**Naturaleza:** actualización documental posterior; no modifica el expediente
histórico I3-F0 ni convierte hipótesis estáticas en defectos confirmados.  
**Backend de referencia:** `qa/lab-server` @
`e4cf4232cfe43493da54a7775bed79f3a6a7e9ae`.

## 1. Motivo del anexo

Cuando se cerró I3-F0, el expediente disponible no contenía evidencia de
ejecución que acreditara TP-10 o permitiera evaluar CR-07. Esa declaración era
correcta para la evidencia disponible en ese momento y se conserva sin cambios.

Con posterioridad se recibió `incoming/performance.zip`, un paquete JMeter con
plan, JTL, logs, scripts, resúmenes CSV, dashboards y una verificación SQL de
integridad. El original y la copia de recepción presentan SHA-256:

`59cf8c709000bb74acd9f8f8c43cebda524106ff430f636147f46fe3f0301eb5`.

La recepción cambia la **disponibilidad documental** de evidencia de
rendimiento, no retroactivamente el contenido ni la fecha de I3-F0.

## 2. Actualización de estado

| Elemento | Estado posterior a la recepción | Alcance de la afirmación |
|---|---|---|
| TP-10 | Pruebas ejecutadas con documentación disponible; revisión final de suficiencia pendiente | Hay JTL y resultados para PERF-01/PERF-02, pero faltan el commit exacto del SUT, telemetría de recursos y confirmación de reinicios entre corridas |
| CR-07 | Requiere evaluación formal frente a los criterios aplicables | Éxito HTTP, ausencia de errores JTL y conteos de integridad parciales no equivalen automáticamente a aprobación |
| I3-F0 | Cerrado como análisis estático y diseño, sin ejecución | Sus hipótesis conservan su clasificación original |
| Casos I3 | No ejecutados | El paquete JMeter no contiene la evidencia determinista especializada definida por I3-F0 |
| I3-F1 | No autorizado | Este anexo no inicia infraestructura, implementación ni ejecución I3 |

## 3. Límites de la nueva evidencia

Las corridas JMeter permiten observar carga local, degradación y resultados
funcionales bajo los escenarios incluidos. No sustituyen las pruebas I3 de:

- carreras coordinadas mediante barreras deterministas;
- ejecución simultánea sobre el mismo sorteo;
- atomicidad ante fallos inyectados;
- mutaciones concurrentes de participantes o premios;
- cuotas estrictas bajo concurrencia;
- idempotencia de captura y cardinalidad de auditoría;
- verificación integral de invariantes y resultados huérfanos.

Por tanto, la evidencia JMeter no confirma ni descarta las hipótesis estáticas
de I3-F0 y no autoriza I3-F1.

## 4. Integración posterior en repositorio privado

La revisión previa a Git no detectó credenciales o tokens reales, pero sí
metadatos personales de perfil local en rutas absolutas de los scripts y
metadatos locales de ejecución en el log. Con autorización posterior del
responsable, el ZIP intacto y sus 1.804 archivos extraídos se incorporaron al
repositorio privado y restringido, con mapa de procedencia, catálogo y
manifiestos SHA-256. Esta autorización no permite publicación posterior sin
una nueva revisión de privacidad.

La organización física posterior no atribuye las pruebas de rendimiento al
análisis original I3-F0 ni convierte I3 en un proyecto de corrección
transaccional.

## 5. Preservación del expediente I3-F0

Este anexo se agrega como documento independiente. No modifica los dos archivos
históricos, cuyos hashes verificados son:

- `QA_I3_F0_OBSERVACIONES_Y_DISENO.md`:
  `bae5e44805473a7154a5e27b99623cd7a600655390dc034144c65b742862019d`.
- `QA_I3_F0_BITACORA_AUDITORIA.txt`:
  `a08acebcf847c779e5df25a1665ece03d96ee86e08adb6608c010e2b2c8fc77b`.

La relación correcta es: I3-F0 conserva la fotografía histórica del análisis;
este anexo registra el cambio posterior en disponibilidad de evidencia.
