<table>
<colgroup>
<col style="width: 50%" />
<col style="width: 50%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>iESJ Technologies</strong><br />
Empresa desarrolladora</th>
<th><strong>RandomFates</strong><br />
Plataforma de sorteos digitales</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

**PLAN DE PRUEBAS - RANDOMFATES**

**Plataforma de Gestión de Sorteos Digitales**

ID: PLAN-RF-001 \| Versión: 0.2

Lima, Perú - Agosto de 2026

BITÁCORA DE CAMBIOS

| **Fecha**  | **Modificado por** | **Versión** | **Descripción**                                                                                                                                                                                                |
|------------|--------------------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 31/08/2026 | Equipo RandomFates | 0.1         | Elaboración inicial del Plan de Pruebas hasta la sección 4, alineada con la plantilla del curso, el sílabo 2026-2 y la documentación vigente del proyecto.                                                     |
| 31/08/2026 | Equipo RandomFates | 0.2         | Ampliación del Plan de Pruebas con las secciones 5 a 11: criterios de aprobación/fallo, suspensión/reanudación, tareas, ambiente, costos, SUT, test-ware, capacitaciones, riesgos y laboratorio de usabilidad. |
|            |                    |             |                                                                                                                                                                                                                |
|            |                    |             |                                                                                                                                                                                                                |

FORMATO PRELIMINAR AL DOCUMENTO

Esta sección identifica la línea base del presente Plan de Pruebas. La versión 0.2 constituye un documento completo de referencia para el curso y desarrolla las once secciones de la plantilla. Utiliza como base el alcance funcional, la arquitectura, la estrategia de testing y la gestión documentada de RandomFates, además de los resultados de aprendizaje y tipos de pruebas establecidos en el sílabo de Pruebas de Software 2026-2.

<table>
<colgroup>
<col style="width: 50%" />
<col style="width: 50%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>Título:</strong></th>
<th>PLAN DE PRUEBAS - RANDOMFATES</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>ID:</strong></td>
<td>PLAN-RF-001</td>
</tr>
<tr class="even">
<td><strong>Fecha elaboración:</strong></td>
<td>31/08/2026</td>
</tr>
<tr class="odd">
<td><strong>Sumario:</strong></td>
<td>Plan completo de pruebas de software del MVP RandomFates: estrategia, alcance, entregables, características, criterios de calidad, tareas, ambiente, costos, SUT, test-ware, capacitación, riesgos y laboratorio de usabilidad.</td>
</tr>
<tr class="even">
<td><strong>Palabras clave:</strong></td>
<td>RandomFates, pruebas unitarias, integración, funcionales, rendimiento, seguridad, usabilidad, regresión, CI/CD, trazabilidad.</td>
</tr>
<tr class="odd">
<td><strong>Formato:</strong></td>
<td>.docx</td>
</tr>
<tr class="even">
<td><strong>Lenguaje:</strong></td>
<td>Español</td>
</tr>
<tr class="odd">
<td><strong>Dependencia:</strong></td>
<td>iESJ Technologies</td>
</tr>
<tr class="even">
<td><strong>Versión:</strong></td>
<td>0.2</td>
</tr>
<tr class="odd">
<td><strong>Estado:</strong></td>
<td>Borrador completo de referencia para revisión académica</td>
</tr>
<tr class="even">
<td><strong>Autor(es):</strong></td>
<td>Antonio Santiago Espinoza La Chira<br />
Oliver Saul Huamani Tapara<br />
Miguel Fernando Mantari Pérez<br />
Esther Sinche Jamjachi<br />
Emmanuel Misael Torres Centeno<br />
Renato Alonso Uipan Mantari</td>
</tr>
<tr class="odd">
<td><strong>Revisión / aprobación:</strong></td>
<td>Revisión: Project Manager y Technical Leader.<br />
Aprobación académica: docente del curso de Pruebas de Software / comité evaluador.</td>
</tr>
<tr class="even">
<td><strong>Información adicional:</strong></td>
<td>Documento completo de referencia. Las fechas calendario, responsables operativos definitivos, herramientas de carga/seguridad y umbrales que el docente solicite deberán confirmarse antes de cada ejecución. La diferencia documental sobre WebSockets se mantiene como punto de control de línea base.</td>
</tr>
</tbody>
</table>

TABLA DE CONTENIDO

**BITÁCORA DE CAMBIOS 2**

**FORMATO PRELIMINAR AL DOCUMENTO 3**

**TABLA DE CONTENIDO 4**

**ÍNDICE DE TABLAS 5**

**1. INTRODUCCIÓN 6**

> 1.1. OBJETIVO GENERAL 6
>
> 1.2. ESTRATEGIA DE PRUEBAS 6
>
> 1.3. ALCANCE 6
>
> 1.4. PROPÓSITO 7

**2. ENTREGABLES 8**

> 2.1. DOCUMENTACIÓN A ENTREGAR 8

**3. CARACTERÍSTICAS A SER PROBADAS 9**

**4. CARACTERÍSTICAS A NO SER PROBADAS 11**

**5. CRITERIOS DE APROBACIÓN Y FALLO 12**

**6. CRITERIOS DE SUSPENSIÓN Y REANUDACIÓN 13**

**7. TAREAS DE LAS PRUEBAS 14**

**8. NECESIDADES AMBIENTALES 16**

> 8.1. HARDWARE 16
>
> 8.2. PLANEACIÓN DE COSTOS 16
>
> 8.3. SUT (SISTEMA BAJO PRUEBAS) 17
>
> 8.4. TEST-WARE 17

**9. CAPACITACIONES 19**

**10. RIESGOS 20**

**11. LABORATORIO DE USABILIDAD 21**

ÍNDICE DE TABLAS

Tabla 1. Documentación a entregar. 8

Tabla 2. Características a ser probadas. 10

Tabla 3. Características a no ser probadas. 11

Tabla 4. Criterios de aprobación y fallo. 12

Tabla 5. Criterios de suspensión y reanudación. 13

Tabla 6. Tareas de las pruebas. 15

Tabla 7. Necesidades ambientales de hardware. 16

Tabla 8. Planeación de costos. 17

Tabla 9. Sistema bajo pruebas. 17

Tabla 10. Test-ware. 18

Tabla 11. Capacitaciones. 19

Tabla 12. Riesgos. 20

Tabla 13. Laboratorio de usabilidad. 21

# 1. INTRODUCCIÓN

El presente Plan de Pruebas define el marco inicial de aseguramiento de la calidad para RandomFates, una plataforma web tipo SaaS destinada a la creación, gestión y ejecución de sorteos digitales de forma automatizada, transparente y verificable. El sistema integra autenticación, gestión de sorteos y participantes, ejecución aleatoria auditable, planes y pagos, administración, persistencia de datos y servicios externos asociados al MVP.

La planificación se organiza siguiendo la estructura de la plantilla proporcionada para el curso y, metodológicamente, el sílabo de Pruebas de Software 2026-2. Por ello, el plan contempla una progresión desde pruebas unitarias y de integración hacia pruebas funcionales, de rendimiento y seguridad, para culminar con pruebas de usabilidad, accesibilidad y regresión, acompañadas por gestión de incidencias, evidencias y trazabilidad.

## **1.1. OBJETIVO GENERAL**

Establecer el enfoque, alcance y organización de las pruebas de software necesarias para evaluar sistemáticamente la calidad del MVP de RandomFates, de modo que el equipo pueda validar su comportamiento frente a los requisitos y reglas de negocio documentados, identificar defectos oportunamente y disponer de evidencia trazable para la toma de decisiones sobre la estabilidad del producto.

## **1.2. ESTRATEGIA DE PRUEBAS**

La estrategia combina la Pirámide de Pruebas definida en la documentación técnica de RandomFates con la secuencia de aprendizaje del curso. Se priorizarán muchas pruebas rápidas y aisladas en la base, un conjunto intermedio de pruebas de integración y API, y una cantidad menor de pruebas funcionales/E2E sobre los flujos críticos. Sobre esta base se incorporarán pruebas no funcionales de rendimiento, seguridad, usabilidad y accesibilidad, además de una suite de regresión que crecerá conforme avance el proyecto.

La ejecución se organizará en tres etapas académicas, alineadas con las unidades y avances del sílabo:

- Unidad 1 - Semanas 1 a 6: planificación, diseño de casos, pruebas unitarias y de integración, enfoque TDD cuando sea aplicable, medición de cobertura y ejecución automática en integración continua. En el proyecto se utilizarán principalmente Jest para lógica de backend, Supertest para endpoints y la integración de la suite al pipeline de GitHub Actions.

- Unidad 2 - Semanas 7 a 12: pruebas funcionales automatizadas y exploratorias, validación de API REST, pruebas controladas de carga y estrés, y pruebas de seguridad orientadas a autenticación, autorización, validación de entradas y riesgos del OWASP Top 10. Las integraciones de pago se verificarán en PayPal Sandbox y no mediante dinero real.

- Unidad 3 - Semanas 13 a 18: pruebas de usabilidad y accesibilidad de la interfaz web, análisis de resultados, automatización y priorización de regresión, seguimiento de incidencias, consolidación de evidencias y trazabilidad de los resultados. Para E2E se considerará Playwright o Cypress, de acuerdo con la herramienta que el equipo estandarice durante el curso.

Como regla de control de calidad del proyecto, ninguna ejecución de sorteo deberá considerarse finalizada si no existe evidencia verificable asociada al resultado. Asimismo, la documentación técnica establece una meta de cobertura automatizada de al menos 80 % para el código cubierto por pruebas unitarias e integración; dicha métrica se conservará como criterio de seguimiento del plan, y los criterios formales de aprobación y fallo se documentan en la sección 5 del presente plan.

## **1.3. ALCANCE**

El Sistema Bajo Prueba (SUT) es el MVP web de RandomFates y sus componentes directamente controlados por el equipo. Las pruebas abarcan la interfaz React/Vite, la API Node.js/Express/TypeScript, la persistencia mediante Prisma sobre PostgreSQL/Supabase, las reglas de negocio, el flujo de autenticación y autorización, la gestión de sorteos y participantes, la ejecución aleatoria y generación de evidencia, los planes y suscripciones, la administración, la auditoría básica y las integraciones configuradas para el MVP.

El alcance funcional incluye, como mínimo, registro e inicio de sesión, JWT y refresh tokens, OTP por correo, RBAC, creación y administración de sorteos, carga y depuración de participantes, ejecución y resultado auditable, restricciones por plan, flujo de PayPal Sandbox, panel administrativo, persistencia e integridad de datos, y comunicación entre frontend y backend. También se verificará la respuesta del sistema ante entradas inválidas, fallos controlados y estados no permitidos.

El alcance no funcional incluye rendimiento sobre flujos representativos y endpoints REST, seguridad de aplicación en un entorno autorizado, usabilidad, accesibilidad básica de la interfaz web y regresión sobre funcionalidades estabilizadas. No se pretende certificar formalmente el producto ni reproducir condiciones de escala global de una plataforma comercial; las pruebas de carga y seguridad serán controladas y adecuadas al contexto académico.

Consideración de línea base: la documentación del proyecto presenta una diferencia respecto del uso de WebSockets. El documento complementario lo menciona como backlog futuro, mientras que el documento técnico y el resumen ejecutivo lo describen como parte del flujo en tiempo real y de la estrategia de testing. Para este Plan de Pruebas se incluye la validación del comportamiento en tiempo real por estar explícitamente contemplada en la documentación técnica de pruebas; el equipo deberá confirmar esta decisión antes de la ejecución formal.

## **1.4. PROPÓSITO**

El propósito de este plan es proporcionar una referencia común para que el equipo de RandomFates organice, ejecute, documente y comunique las actividades de prueba de forma coherente con el curso. El documento permitirá delimitar qué se probará y qué se excluirá, definir los entregables esperados, reducir interpretaciones ambiguas entre integrantes y mantener trazabilidad entre requisitos, casos de prueba, evidencias, defectos y resultados.

En términos de gestión, el plan servirá como base para los avances de las semanas 6, 12 y 16 y para la consolidación del proyecto final en la semana 18. El presente documento incorpora además los criterios de aprobación/fallo, suspensión/reanudación, tareas, ambiente, costos, capacitaciones, riesgos y laboratorio de usabilidad requeridos por la plantilla.

# 2. ENTREGABLES

Los entregables de pruebas se producirán de manera incremental durante el curso. La documentación no se limita al presente Plan de Pruebas: cada etapa deberá dejar evidencia suficiente para reconstruir qué se probó, con qué datos, en qué versión, cuál fue el resultado y qué defectos o decisiones se generaron.

## **2.1. DOCUMENTACIÓN A ENTREGAR**

La siguiente tabla organiza los documentos previstos hasta el cierre del curso. Las fechas se expresan por semana académica porque el sílabo establece los hitos de evaluación en las semanas 6, 12, 16 y 18; las fechas calendario se completarán cuando el docente publique o confirme el cronograma de entregas. La columna "Fecha de entrega" se mantiene como pendiente hasta que el entregable sea efectivamente presentado.

| **DOCUMENTO**                                              | **PERSONA QUIEN ENTREGA**             | **PERSONA QUIEN RECIBE**           | **FECHA PLANEADA**                 | **FECHA DE ENTREGA** |
|------------------------------------------------------------|---------------------------------------|------------------------------------|------------------------------------|----------------------|
| Plan de Pruebas v0.2 completo (secciones 1 a 11)           | Equipo RandomFates                    | Project Manager / Docente          | Semana 1-2; actualización continua | Pendiente            |
| Catálogo y diseño de casos unitarios e integración         | Responsables de backend y frontend    | Technical Leader                   | Semana 6 - APF1                    | Pendiente            |
| Reporte de ejecución unitaria, integración y cobertura     | Responsables de prueba asignados      | Technical Leader / Project Manager | Semana 6 - APF1                    | Pendiente            |
| Casos y evidencias de pruebas funcionales / API / E2E      | Equipo RandomFates                    | Technical Leader                   | Semana 12 - APF2                   | Pendiente            |
| Reporte de rendimiento: carga/estrés controlado y métricas | Responsable de pruebas no funcionales | Technical Leader / Project Manager | Semana 12 - APF2                   | Pendiente            |
| Reporte de seguridad y hallazgos de aplicación             | Responsable de seguridad de pruebas   | Technical Leader / Project Manager | Semana 12 - APF2                   | Pendiente            |
| Registro consolidado de defectos e incidencias             | Todo el equipo                        | Project Manager                    | Continuo; corte S6/S12/S16         | Pendiente            |
| Reporte de usabilidad, accesibilidad y observaciones UX    | Responsable de pruebas UX             | Project Manager                    | Semana 16 - APF3                   | Pendiente            |
| Suite y reporte de regresión con trazabilidad              | Equipo RandomFates                    | Technical Leader / Project Manager | Semana 16 - APF3                   | Pendiente            |
| Informe final de pruebas, evidencias y trazabilidad        | Equipo RandomFates                    | Docente / Comité evaluador         | Semana 18 - Proyecto Final         | Pendiente            |

**Tabla 1: Documentación a entregar.**

# 3. CARACTERÍSTICAS A SER PROBADAS

Se incluyen las características que forman parte del MVP documentado y aquellas capacidades de calidad que el sílabo exige trabajar durante el curso. Cada característica se traducirá posteriormente en casos de prueba específicos, con datos de entrada, precondiciones, pasos, resultado esperado, evidencia y trazabilidad hacia el requisito o regla de negocio correspondiente.

| **CARACTERÍSTICA**                       | **DESCRIPCIÓN**                                                                                                                                                                              | **MÓDULO**                                      |
|------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------|
| Motor de aleatoriedad verificable        | Validar invariantes del Random Engine, selección dentro del conjunto de participantes permitido, tratamiento de listas vacías y generación de evidencia/hash asociada al resultado.          | Backend - Execution / Random Engine             |
| Validación y limpieza de participantes   | Comprobar formatos, campos obligatorios, duplicados, datos inválidos y procesamiento de carga manual o CSV según las reglas del plan del usuario.                                            | Backend - Participants / Importación            |
| Transiciones de estado                   | Verificar que sorteos y ejecuciones solo transiten por estados permitidos y que los errores no generen resultados parciales o inconsistentes.                                                | Backend - Raffles / Executions                  |
| Registro, login y recuperación de acceso | Validar registro, inicio de sesión, verificación OTP, recuperación segura y respuestas de error ante credenciales o estados inválidos.                                                       | Auth / Identidad                                |
| JWT y refresh tokens                     | Comprobar emisión, expiración, renovación, revocación y rechazo de tokens ausentes, inválidos o expirados en endpoints protegidos.                                                           | Auth / API                                      |
| Roles y autorización RBAC                | Validar que usuario, premium y administrador accedan únicamente a las operaciones y recursos autorizados, incluyendo propiedad de recursos.                                                  | Auth / Administración                           |
| Gestión de sorteos                       | Comprobar creación, consulta, edición, publicación, cancelación e historial según reglas de negocio y restricciones del estado.                                                              | Raffles / Frontend                              |
| Gestión de participantes y premios       | Validar altas, modificaciones, eliminación/control de duplicados y asociación correcta con el sorteo correspondiente.                                                                        | Participants / Raffles                          |
| Ejecución y resultado auditable          | Validar el flujo completo de ejecución, persistencia del ganador, timestamp y evidencia; no debe existir estado final válido sin evidencia consistente.                                      | Executions / Results / Audit                    |
| Persistencia e integridad transaccional  | Comprobar que Prisma/PostgreSQL conserven relaciones, transacciones y consistencia de datos ante operaciones exitosas y fallidas.                                                            | Persistencia / PostgreSQL                       |
| API REST y contratos                     | Validar códigos HTTP, estructuras de respuesta, validaciones, manejo de errores, autenticación y comportamiento de endpoints representativos.                                                | API REST                                        |
| Comunicación en tiempo real              | Verificar emisión/recepción de eventos de ejecución y sincronización del resultado entre backend y frontend en la versión que tenga habilitada esta capacidad.                               | Realtime / Frontend-Backend                     |
| Planes y restricciones Free/Premium      | Comprobar límites de uso, habilitación/bloqueo de funcionalidades y actualización de privilegios según el plan activo.                                                                       | Billing / Entitlements                          |
| Integración PayPal Sandbox               | Validar creación y captura de órdenes en sandbox, registro del pago y activación de beneficios sin utilizar transacciones monetarias reales.                                                 | Billing / Payments                              |
| OTP y correo transaccional               | Validar el flujo funcional de envío/verificación OTP y manejo de errores de integración sin evaluar internamente la infraestructura del proveedor de correo.                                 | Auth / Resend                                   |
| Panel administrativo y auditoría         | Comprobar acceso protegido, gestión de usuarios, KPIs básicos, pagos, registros de auditoría y restricciones propias del rol administrador.                                                  | Admin / Audit                                   |
| Flujo E2E crítico de sorteo              | Simular desde navegador un flujo representativo: autenticación, creación, participantes, ejecución, visualización y consulta del resultado.                                                  | Frontend + API + DB                             |
| Funcionalidad e interfaz web             | Validar formularios, navegación, mensajes de validación, estados de carga/error, responsive básico y coherencia entre interfaz y reglas del backend.                                         | Frontend React/Vite                             |
| Rendimiento y capacidad controlada       | Medir tiempos de respuesta y comportamiento bajo carga/estrés controlado en endpoints y flujos seleccionados, identificando cuellos de botella sin pretender escala global.                  | API / Execution / Infraestructura               |
| Seguridad de aplicación                  | Evaluar autenticación, autorización, validación de entradas, manejo de sesiones, CORS, exposición de datos y riesgos web relevantes conforme al enfoque OWASP Top 10, en entorno autorizado. | Aplicación web / API                            |
| Usabilidad y accesibilidad               | Evaluar comprensión de flujos, retroalimentación visual, consistencia, facilidad de uso y accesibilidad básica de pantallas críticas de la aplicación web.                                   | Frontend / UX                                   |
| Regresión y CI/CD                        | Reejecutar suites priorizadas después de cambios; verificar que Pull Requests ejecuten pruebas automáticas y que los defectos corregidos no reaparezcan.                                     | Repositorio / GitHub Actions / Sistema completo |

**Tabla 2: Características a ser probadas.**

# 4. CARACTERÍSTICAS A NO SER PROBADAS

Las exclusiones se definen para evitar que el equipo asuma actividades que no corresponden al alcance del MVP, que dependen de capacidades aún no implementadas o que requerirían autorización e infraestructura distinta a la disponible en el curso. La exclusión de una característica no implica que carezca de importancia; representa una decisión de alcance que debe ser conocida por los involucrados y revisada cuando el producto evolucione.

| **CARACTERÍSTICA**                                 | **DESCRIPCIÓN**                                                                                                                                                                                                       | **JUSTIFICACIÓN**                                                                                                                                                                    | **RIESGO**                                                                                                                 |
|----------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| Transacciones financieras reales                   | No se ejecutarán cargos con dinero real ni se validará el procesamiento financiero de PayPal en producción.                                                                                                           | El MVP documenta el uso de PayPal Sandbox para pruebas de orden y captura. La integración se evaluará únicamente en el entorno de pruebas del proveedor.                             | Medio: diferencias entre sandbox y producción podrían aparecer al comercializar el producto.                               |
| Infraestructura interna de proveedores externos    | No se probará la disponibilidad interna, seguridad física o lógica propia de Vercel, Oracle Cloud, Supabase, Resend, Namecheap o PayPal.                                                                              | El equipo solo controla y puede verificar la integración y configuración de RandomFates con estos servicios; la infraestructura interna pertenece a terceros.                        | Bajo-Medio: una indisponibilidad externa puede afectar el servicio sin ser un defecto del código del MVP.                  |
| Backlog futuro no implementado                     | No se diseñarán casos funcionales de aceptación para optimización avanzada del Execution Engine, background jobs, rate limiting por usuario, panel empresarial ampliado, logs avanzados o migración a microservicios. | Estos elementos están documentados como evolución futura y no forman parte de la línea base funcional del MVP actual.                                                                | Bajo para el MVP; Medio a futuro si el alcance cambia y las pruebas no se actualizan.                                      |
| Aplicaciones nativas móvil o escritorio            | No se realizarán pruebas sobre aplicaciones Android/iOS nativas ni cliente de escritorio.                                                                                                                             | RandomFates se documenta como una plataforma web SPA. El sílabo permite aplicar técnicas a distintos tipos de sistemas, pero el proyecto seleccionado es web.                        | Bajo: el riesgo aparece únicamente si se amplía el producto a clientes nativos.                                            |
| Escala global, resiliencia extrema y caos          | No se ejecutarán pruebas de capacidad a escala de producción masiva, chaos engineering, failover multirregión ni recuperación ante desastre de infraestructura completa.                                              | El curso exige pruebas de carga y estrés, las cuales sí se realizarán de forma controlada; los escenarios de resiliencia extrema exceden los recursos y objetivos del MVP académico. | Medio: la capacidad real de operación a gran escala quedará pendiente antes de una expansión comercial.                    |
| Pruebas destructivas o no autorizadas de seguridad | No se realizarán ataques de denegación de servicio, explotación destructiva ni pruebas contra infraestructura de terceros sin autorización expresa.                                                                   | Las pruebas de seguridad del curso se limitarán a técnicas seguras, controladas y autorizadas sobre la aplicación y su entorno de prueba.                                            | Medio: algunos riesgos profundos podrían permanecer sin evaluar hasta contar con un entorno y autorización especializados. |
| Certificación formal de seguridad/accesibilidad    | No se emitirá certificación PCI DSS, ISO, WCAG de conformidad formal ni dictamen de auditoría independiente.                                                                                                          | El objetivo académico es aplicar técnicas de prueba y registrar hallazgos, no realizar un proceso de certificación por una entidad competente.                                       | Bajo-Medio: el producto requeriría evaluaciones formales adicionales antes de determinados usos empresariales.             |

**Tabla 3: Características a no ser probadas.**

*Nota de control de alcance: las exclusiones deberán revisarse en cada hito del curso si el equipo incorpora nuevas funcionalidades al MVP o modifica la línea base del proyecto. Cualquier cambio aprobado deberá reflejarse también en los casos de prueba, criterios de aceptación y registro de riesgos.*

# 5. CRITERIOS DE APROBACIÓN Y FALLO

Los siguientes criterios establecen cuándo una iteración o versión del Sistema Bajo Prueba puede considerarse apta para continuar hacia el siguiente hito académico. Se priorizan los flujos críticos de autenticación, creación y ejecución de sorteos, integridad del resultado, persistencia, pagos en sandbox y control de acceso. Los umbrales que no provienen explícitamente de la documentación de RandomFates se presentan como metas propuestas del plan y podrán ajustarse por indicación del docente antes de la ejecución formal.

| **ID CRITERIO** | **DESCRIPCIÓN**                                                      | **APROBACIÓN**                                                                                                                                                                                                                                                             | **FALLO**                                                                                                                                                                                   |
|-----------------|----------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| CR-01           | Cobertura automatizada de código en pruebas unitarias e integración. | Cobertura global igual o superior al 80 % en el alcance medido por el pipeline, coherente con la meta técnica documentada.                                                                                                                                                 | Cobertura inferior al 80 %: se bloquea el cierre del hito o merge/deploy hasta ampliar la suite o justificar técnicamente exclusiones.                                                      |
| CR-02           | Ejecución de casos críticos P0/P1.                                   | 100 % de los casos críticos planificados ejecutados y aprobados para autenticación/autorización, sorteo, resultado auditable e integridad de datos.                                                                                                                        | Cualquier caso crítico fallido o no ejecutado impide aprobar la versión hasta corregirlo y repetir la prueba.                                                                               |
| CR-03           | Tasa global de casos planificados.                                   | Meta propuesta: al menos 95 % de los casos ejecutados deben finalizar como aprobados y el 100 % de los fallos debe estar registrado con evidencia.                                                                                                                         | Menos de 95 % aprobados, o fallos sin registrar/evidenciar: se mantiene la versión en observación y se programa corrección/retest.                                                          |
| CR-04           | Defectos abiertos por severidad.                                     | Cero defectos críticos abiertos y cero defectos altos que comprometan seguridad, autenticación, pagos, aleatoriedad, persistencia o resultado final.                                                                                                                       | Existe al menos un defecto crítico o alto bloqueante: no se autoriza el cierre del ciclo de prueba.                                                                                         |
| CR-05           | Integridad del resultado del sorteo.                                 | Toda ejecución marcada como finalizada conserva ganador, timestamp y evidencia/hash consistente; no se detectan resultados parciales o huérfanos.                                                                                                                          | Se detecta una ejecución finalizada sin evidencia válida, inconsistencia transaccional o resultado parcial: fallo crítico y suspensión del flujo afectado.                                  |
| CR-06           | Seguridad de aplicación en el alcance autorizado.                    | No quedan hallazgos críticos sin mitigar en autenticación, autorización, validación de entrada, sesiones, CORS o exposición de información; los hallazgos restantes tienen tratamiento documentado.                                                                        | Hallazgo crítico reproducible sin mitigación o riesgo aceptado formalmente: la versión no se aprueba para el hito correspondiente.                                                          |
| CR-07           | Rendimiento y estabilidad bajo carga controlada.                     | El sistema completa el escenario de carga definido sin corrupción de datos ni caída sostenida; para tiempo real, si la capacidad está habilitada, se conserva como referencia el objetivo técnico documentado de entrega del evento en menos de 200 ms en el caso crítico. | Caída del servicio, corrupción de datos, errores sostenidos que impidan el flujo o incumplimiento repetido del objetivo de tiempo real cuando aplique: se analiza y repite tras corrección. |
| CR-08           | Regresión de funcionalidades estabilizadas.                          | 100 % de la suite de regresión crítica aprobada después de cambios y defectos corregidos; no reaparecen incidencias cerradas de severidad crítica/alta.                                                                                                                    | Reaparición de defecto crítico/alto o fallo en regresión crítica: se revierte/corrige el cambio y se reejecuta la suite afectada.                                                           |
| CR-09           | Trazabilidad y evidencia.                                            | Cada caso ejecutado registra versión, datos/precondiciones, resultado, estado y evidencia suficiente; cada defecto referencia el caso que lo originó.                                                                                                                      | Resultados sin trazabilidad o evidencia suficiente: el caso se considera incompleto y no cuenta para la aprobación del hito.                                                                |

**Tabla 4: Criterios de aprobación y fallo.**

# 6. CRITERIOS DE SUSPENSIÓN Y REANUDACIÓN

Las pruebas se suspenderán únicamente cuando continuar produzca resultados inválidos, incremente el riesgo sobre los datos o impida ejecutar una parte significativa de la suite. La reanudación exige verificar que la causa fue corregida y que el ambiente volvió a un estado controlado. Una suspensión parcial no obliga a detener módulos independientes que puedan probarse sin afectar la trazabilidad.

| **CRITERIO DE SUSPENSIÓN**                                                                                                                      | **CRITERIO DE REANUDACIÓN**                                                                                                                              |
|-------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| El build no compila, la aplicación no inicia o el pipeline no puede generar una versión ejecutable del SUT.                                     | Disponibilidad de una nueva build identificada, compilación/pipeline exitoso y smoke test básico aprobado.                                               |
| Base de datos o dependencia esencial del ambiente de pruebas no está disponible, o presenta un esquema incompatible con la versión bajo prueba. | Servicio restablecido, migraciones verificadas y conexión validada mediante prueba de salud antes de retomar los casos afectados.                        |
| Se detecta corrupción de datos, resultado final sin evidencia/hash, duplicidad crítica o pérdida de integridad transaccional.                   | Defecto corregido, datos de prueba restaurados/recreados y caso de integración que reprodujo el problema aprobado.                                       |
| Autenticación/autorización está completamente bloqueada y evita acceder a la mayoría de flujos protegidos.                                      | Login/tokens/RBAC operativos en smoke test y corrección desplegada en el ambiente de prueba.                                                             |
| Más del 30 % de los casos de un conjunto crítico fallan por una misma causa bloqueante de ambiente o defecto raíz.                              | Causa raíz identificada y corregida; se ejecuta primero un subconjunto de verificación antes de continuar con la suite completa.                         |
| Proveedor externo indispensable para el escenario está fuera de servicio, por ejemplo PayPal Sandbox, Resend o Supabase.                        | Servicio externo disponible nuevamente o uso de mecanismo de prueba autorizado (mock/stub) claramente identificado para continuar casos no dependientes. |
| Configuración del ambiente, secretos o datos de prueba no corresponden con la línea base aprobada y pueden invalidar resultados.                | Configuración comparada contra la guía de pruebas, secretos renovados si aplica y conjunto mínimo de validación superado.                                |
| Durante una prueba de rendimiento o seguridad se observa afectación no prevista al entorno compartido o riesgo de impactar usuarios/terceros.   | Prueba reconfigurada para un entorno autorizado y controlado, límites de carga/alcance aprobados y condiciones de seguridad verificadas.                 |

**Tabla 5: Criterios de suspensión y reanudación.**

# 7. TAREAS DE LAS PRUEBAS

La planificación de tareas se alinea con las tres unidades del sílabo y sus hitos APF1 (semana 6), APF2 (semana 12), APF3 (semana 16) y Proyecto Final (semana 18). Las duraciones representan esfuerzo de referencia para organizar el trabajo académico y deberán ajustarse en el tablero del equipo conforme se conozcan las fechas de cada sesión y la disponibilidad de los integrantes.

| **TAREA** | **DESCRIPCIÓN**                                                                                         | **FECHA INICIO** | **FECHA FIN** | **DURACIÓN (HRS)** | **RESPONSABLE**                   | **ROL**                    |
|-----------|---------------------------------------------------------------------------------------------------------|------------------|---------------|--------------------|-----------------------------------|----------------------------|
| TP-01     | Revisar línea base de requisitos, reglas de negocio, arquitectura y alcance de testing.                 | S1               | S1            | 4                  | Esther Sinche / Emmanuel Torres   | PM / Technical Leader      |
| TP-02     | Actualizar el Plan de Pruebas, matriz de alcance y criterios de calidad.                                | S1               | S2            | 5                  | Esther Sinche                     | Project Manager            |
| TP-03     | Diseñar catálogo de casos, datos de prueba, prioridades y trazabilidad requisito-caso.                  | S2               | S3            | 8                  | Todo el equipo                    | Equipo de pruebas          |
| TP-04     | Preparar configuración local/CI, base de datos de prueba, secretos de sandbox y guías de ejecución.     | S2               | S4            | 6                  | Emmanuel Torres + Backend         | Technical Leader / Backend |
| TP-05     | Implementar y ejecutar pruebas unitarias del Random Engine, validadores, estados y reglas de negocio.   | S3               | S5            | 12                 | Oliver Huamani / Renato Uipan     | Backend Developers         |
| TP-06     | Integrar cobertura y ejecución automática de unitarias en GitHub Actions; corregir fallos del pipeline. | S4               | S6            | 6                  | Emmanuel Torres + Backend         | Technical Leader / Backend |
| TP-07     | Implementar pruebas de integración de API, persistencia, autenticación y servicios controlados.         | S5               | S6            | 10                 | Backend + Technical Leader        | Backend / QA técnico       |
| TP-08     | Diseñar y ejecutar pruebas funcionales y exploratorias sobre flujos web principales.                    | S7               | S8            | 10                 | Antonio Espinoza / Miguel Mantari | Frontend / QA funcional    |
| TP-09     | Automatizar escenarios E2E prioritarios con Playwright o Cypress según estándar del equipo.             | S8               | S9            | 8                  | Frontend + Technical Leader       | Frontend / QA Automation   |
| TP-10     | Preparar y ejecutar prueba de carga/estrés controlada, registrar métricas y cuellos de botella.         | S9               | S10           | 6                  | Emmanuel Torres + equipo asignado | QA rendimiento             |
| TP-11     | Ejecutar pruebas de seguridad autorizadas: auth, RBAC, entrada, sesiones, CORS y OWASP Top 10.          | S11              | S12           | 8                  | Emmanuel Torres + equipo asignado | QA seguridad               |
| TP-12     | Diseñar y realizar laboratorio de usabilidad y revisión de accesibilidad en flujos críticos.            | S13              | S14           | 8                  | Esther Sinche + Frontend          | PM / UX / Frontend         |
| TP-13     | Consolidar suite de regresión, priorizar P0/P1 y automatizar los casos estables.                        | S14              | S16           | 10                 | Todo el equipo                    | QA / Developers            |
| TP-14     | Retest de defectos, actualización de incidencias y evidencias de corrección.                            | S6               | S16           | 8                  | Responsable del módulo + revisor  | Developer / Reviewer       |
| TP-15     | Consolidar métricas, trazabilidad, reporte final y lecciones aprendidas del ciclo de pruebas.           | S16              | S18           | 8                  | Esther Sinche / Emmanuel Torres   | PM / Technical Leader      |

**Tabla 6: Tareas de las pruebas.**

*Nota: la asignación específica puede redistribuirse por Kanban sin alterar el objetivo de cada tarea. Todo cambio de responsable o duración debe mantenerse trazable en la gestión del proyecto.*

# 8. NECESIDADES AMBIENTALES

Las pruebas requieren un ambiente reproducible y separado de los datos reales. RandomFates utiliza un frontend React/Vite, backend Node.js/Express/TypeScript, Prisma sobre PostgreSQL/Supabase y servicios externos como Resend y PayPal Sandbox. El documento ejecutivo también registra despliegue del frontend en Vercel y del backend en Oracle Cloud con Caddy y PM2. Para las pruebas no funcionales se priorizará un entorno controlado; no se ejecutarán cargas agresivas ni pruebas destructivas sobre producción o infraestructura de terceros.

## **8.1. HARDWARE**

La documentación del proyecto describe los recursos tecnológicos y de infraestructura, pero no proporciona un inventario físico individual del equipo. Por ello, la tabla siguiente registra necesidades mínimas de referencia y marca como pendiente cualquier detalle de marca/modelo que deba completarse antes de una sesión de laboratorio.

| **DISPOSITIVO**                   | **MARCA**                          | **CARACTERÍSTICAS**                                                                                                   | **¿TENEMOS EL EQUIPO?**                           |
|-----------------------------------|------------------------------------|-----------------------------------------------------------------------------------------------------------------------|---------------------------------------------------|
| Equipo de desarrollo/pruebas      | Diversas / equipo personal         | Arquitectura x64; recomendado 8 GB RAM o más; navegador moderno; Node.js, Git y herramientas de prueba instalables.   | Sí / especificación individual por registrar      |
| Servidor/VM de backend            | Oracle Cloud (virtual)             | Ubuntu; acceso administrativo autorizado; proceso Node.js; reverse proxy Caddy; supervisión PM2.                      | Sí, forma parte de la infraestructura documentada |
| Equipo para base de datos         | Supabase (servicio administrado)   | PostgreSQL accesible mediante credenciales/URL de entorno de prueba y Prisma.                                         | Sí, servicio administrado documentado             |
| Dispositivo móvil para responsive | Android/iOS - modelo por registrar | Navegador actualizado, conexión HTTPS y resolución representativa para validación responsive; no requiere app nativa. | Por confirmar por integrante                      |
| Conectividad de red               | ISP / red académica                | Acceso estable a GitHub, Vercel, Oracle Cloud, Supabase, Resend y PayPal Sandbox.                                     | Sí / disponibilidad depende de la sesión          |

**Tabla 7: Necesidades ambientales de hardware.**

## **8.2. PLANEACIÓN DE COSTOS**

La siguiente estimación representa costos incrementales del proceso de pruebas, no el presupuesto total del proyecto. Los documentos proporcionados no establecen una tarifa por hora para los integrantes; por ello, el esfuerzo humano se registra en horas pero no se monetiza en esta versión. Las herramientas open source, planes académicos/gratuitos y sandboxes se consideran con costo incremental S/ 0, sujeto a que el equipo permanezca dentro de sus límites de uso.

| **ID RECURSO** | **TIPO DE RECURSO**               | **FORMA DE ADQUISICIÓN**                            | **UNIDAD** | **COSTO X UNIDAD**    | **HORAS** | **CANTIDAD** | **TOTAL**                      |
|----------------|-----------------------------------|-----------------------------------------------------|------------|-----------------------|-----------|--------------|--------------------------------|
| RC-01          | Recurso humano - diseño/ejecución | Trabajo académico del equipo                        | hora       | No valorizado         | 117       | 1            | No valorizado                  |
| RC-02          | Jest + Supertest                  | Open source / instalación local-CI                  | licencia   | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-03          | Playwright o Cypress              | Open source / herramienta por estandarizar          | licencia   | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-04          | Postman/Newman                    | Plan gratuito / CLI                                 | licencia   | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-05          | Herramienta de carga              | Open source; k6/JMeter como opción propuesta        | licencia   | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-06          | Herramienta de seguridad          | Open source; OWASP ZAP como opción propuesta        | licencia   | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-07          | PayPal Sandbox                    | Sandbox del proveedor                               | entorno    | S/ 0.00               | \-        | 1            | S/ 0.00                        |
| RC-08          | Infraestructura existente del MVP | Vercel/Oracle/Supabase/Resend según planes vigentes | mes        | Incluido en operación | \-        | 1            | Sin costo incremental estimado |

**Tabla 8: Planeación de costos.**

*Observación: si el docente solicita valorización económica del esfuerzo, deberá incorporarse una tarifa-hora aprobada por el equipo y recalcularse el total. No se ha inventado dicha tarifa porque no aparece en la documentación base proporcionada.*

## **8.3. SUT (SISTEMA BAJO PRUEBAS)**

El SUT se organiza por módulos funcionales del monolito modular y por las capas que intervienen en los flujos críticos. La columna de dependencia indica si el módulo requiere interacción con otros componentes para ser validado de forma completa. La comunicación en tiempo real se mantiene condicionada a la línea base vigente por la diferencia existente entre documentos del proyecto.

| **MÓDULO**                     | **¿DEPENDENCIA ENTRE MÓDULOS?** | **DEPENDENCIAS PRINCIPALES**                                   | **REQUERIMIENTOS / ASPECTOS A VALIDAR**                                                                                                               |
|--------------------------------|---------------------------------|----------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| Autenticación e identidad      | Sí                              | Usuarios, correo OTP, JWT/refresh tokens, RBAC, base de datos. | Registro, login, OTP, recuperación, expiración/renovación/revocación de tokens, acceso a rutas protegidas.                                            |
| Usuarios y administración      | Sí                              | Auth, persistencia, auditoría/KPIs.                            | Gestión de usuarios, permisos de administrador, bloqueo/consulta y protección del panel /ops-console y API /ops.                                      |
| Sorteos (Raffles)              | Sí                              | Auth, participantes, ejecución, persistencia.                  | Crear, editar, publicar, cancelar, consultar historial y validar transiciones/propiedad del recurso.                                                  |
| Participantes y premios        | Sí                              | Sorteos, importación CSV, persistencia.                        | Carga manual/masiva según plan, limpieza, duplicados, formato de datos, asociación correcta y límites.                                                |
| Execution / Random Engine      | Sí                              | Sorteos, participantes, resultados, auditoría.                 | Selección aleatoria verificable, estados válidos, manejo de lista vacía/error y generación de evidencia.                                              |
| Resultados y auditoría         | Sí                              | Execution, persistencia, administración.                       | Persistencia de ganador/timestamp/hash, trazabilidad, consulta de historial y ausencia de resultados parciales.                                       |
| Planes, suscripciones y pagos  | Sí                              | Auth, PayPal Sandbox, persistencia.                            | Restricciones Free/Premium, creación/captura de orden sandbox, registro de pago y activación de beneficios.                                           |
| API REST                       | Sí                              | Todos los módulos backend.                                     | Contratos, códigos HTTP, validaciones, manejo de errores, autorización, consistencia de respuesta y health checks.                                    |
| Frontend web                   | Sí                              | API REST; servicios externos indirectamente.                   | Navegación, formularios, validaciones, estados de carga/error, dashboard, ruleta/visualización, responsive y accesibilidad.                           |
| Persistencia PostgreSQL/Prisma | Sí                              | Todos los módulos transaccionales.                             | Integridad relacional, transacciones, migraciones compatibles, persistencia consistente y rollback ante fallos.                                       |
| Tiempo real / WebSocket        | Condicional                     | Execution + Frontend + infraestructura realtime.               | Si forma parte de la versión bajo prueba: emisión/recepción del evento y sincronización del resultado; de lo contrario se registra como no aplicable. |

**Tabla 9: Sistema bajo pruebas.**

## **8.4. TEST-WARE**

El test-ware reúne los artefactos y configuraciones necesarias para reproducir las pruebas. Los entornos de QA/staging se consideran una organización propuesta del plan cuando no existe una evidencia explícita de un ambiente dedicado en los documentos base; los smoke tests sobre el despliegue público deberán ser no destructivos y no sustituyen a un ambiente controlado para carga o seguridad.

| **ADMINISTRACIÓN DE LA CONFIGURACIÓN**  | **USUARIOS**                                                      | **ACCESOS A BD**                                                                    | **GUÍAS DE PRUEBAS**                                               | **CASOS DE PRUEBAS**                                                  | **DOCUMENTACIÓN ESPECÍFICA DEL PROYECTO**                                      |
|-----------------------------------------|-------------------------------------------------------------------|-------------------------------------------------------------------------------------|--------------------------------------------------------------------|-----------------------------------------------------------------------|--------------------------------------------------------------------------------|
| Local de desarrollo/prueba              | Desarrolladores y revisor asignado; variables .env separadas.     | BD de prueba/local o esquema aislado; sin datos reales.                             | README/guía de instalación, scripts npm y checklist de smoke.      | Unitarias, integración y casos manuales del módulo.                   | Documento técnico, reglas de negocio, modelo de datos, plan de pruebas.        |
| CI - GitHub Actions                     | Repositorio, ramas y secretos de CI con mínimo privilegio.        | Credenciales de servicio/BD de prueba cuando la suite las requiera.                 | Workflow de CI y convenciones de ejecución/cobertura.              | Suite automática Jest/Supertest y regresión estable.                  | Branching, pipeline y estrategia de testing.                                   |
| QA / integración controlada (propuesto) | Cuentas de prueba Free/Premium/Admin y secretos de sandbox.       | PostgreSQL/Supabase aislado para datos de prueba o conjunto controlado.             | Guía de preparación/reset de datos y ejecución por ciclo.          | Funcionales, E2E, API, rendimiento controlado y seguridad autorizada. | Plan, casos, matriz de trazabilidad, checklist OWASP y reporte de incidencias. |
| Servicios externos sandbox              | Cuentas/credenciales de prueba de PayPal y correo transaccional.  | Acceso solo mediante API/configuración autorizada; sin acceso interno al proveedor. | Guía de credenciales y escenarios simulados.                       | Integración de pagos/OTP y manejo de fallos externos.                 | Documentación de integración del proyecto y del proveedor.                     |
| Producción - smoke no destructivo       | Acceso público normal; administración solo a personal autorizado. | Sin manipulación directa de datos para pruebas destructivas.                        | Checklist de salud, HTTPS, rutas públicas y observabilidad básica. | Smoke/health, navegación y verificación post-despliegue.              | Resumen ejecutivo e infraestructura de producción.                             |

**Tabla 10: Test-ware.**

# 9. CAPACITACIONES

El sílabo combina exposición docente, casos prácticos y aprendizaje autónomo. En consecuencia, las capacitaciones se plantean como sesiones breves de nivelación y autoestudio orientadas a que el equipo utilice de manera homogénea las herramientas del plan. Las herramientas no definidas todavía por el proyecto se identifican como propuestas y deberán estandarizarse antes de iniciar la unidad correspondiente.

| **INSTRUCTOR**                           | **PERSONA A CAPACITAR**    | **CAPACITACIÓN**                                                                          | **FECHA INICIO** | **FECHA FIN** | **DURACIÓN / HRS** | **COSTO** |
|------------------------------------------|----------------------------|-------------------------------------------------------------------------------------------|------------------|---------------|--------------------|-----------|
| Docente del curso + autoestudio          | Backend y Technical Leader | Fundamentos de pruebas unitarias, Jest, TDD básico y Supertest.                           | S1               | S3            | 4                  | S/ 0.00   |
| Technical Leader / documentación oficial | Equipo técnico             | Cobertura, calidad y automatización de pruebas en GitHub Actions/CI.                      | S4               | S6            | 3                  | S/ 0.00   |
| Autoestudio + Frontend                   | Frontend y QA funcional    | Automatización funcional/E2E con Playwright o Cypress; selectores y evidencia.            | S7               | S8            | 4                  | S/ 0.00   |
| Docente + autoestudio                    | Equipo asignado            | Pruebas de carga/estrés y análisis de métricas con herramienta open source estandarizada. | S9               | S10           | 4                  | S/ 0.00   |
| Docente + Technical Leader               | Todo el equipo             | OWASP Top 10, alcance autorizado y uso seguro de herramienta de análisis como OWASP ZAP.  | S11              | S12           | 4                  | S/ 0.00   |
| Docente + PM/Frontend                    | PM, Frontend y QA          | Diseño de pruebas de usabilidad, accesibilidad básica y registro de observaciones.        | S13              | S14           | 3                  | S/ 0.00   |
| Project Manager                          | Todo el equipo             | Gestión de incidencias, trazabilidad, priorización de regresión y cierre documental.      | S15              | S16           | 2                  | S/ 0.00   |

**Tabla 11: Capacitaciones.**

# 10. RIESGOS

Los riesgos de esta sección se enfocan en situaciones que pueden alterar la validez, continuidad o trazabilidad de las pruebas. Se complementan con los riesgos técnicos ya documentados para el sistema, como sesgo de aleatoriedad, sobrecarga por concurrencia, inconsistencia de datos e inyección de archivos. La prioridad combina probabilidad e impacto de forma cualitativa para facilitar la gestión académica.

| **Id Riesgo**                  | R-01                                                                                                                 | R-02                                                                                                      | R-03                                                                                                                                   | R-04                                                                                                                    |
|--------------------------------|----------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| **Nombre**                     | Indisponibilidad de servicios externos                                                                               | Contaminación o inconsistencia de datos de prueba                                                         | Cambios de alcance o línea base durante el ciclo                                                                                       | Pruebas no funcionales afectan entorno compartido                                                                       |
| **Descripción del riesgo**     | Supabase, Resend, PayPal Sandbox, Vercel u Oracle Cloud no están disponibles durante la ventana de pruebas.          | Datos reutilizados, migraciones incompatibles o pruebas concurrentes alteran el estado esperado de la BD. | Se incorporan funciones o cambian reglas sin actualizar plan, casos y trazabilidad; incluye la diferencia documental sobre WebSockets. | Una carga excesiva o prueba de seguridad mal configurada impacta producción o infraestructura de terceros.              |
| **Estado inicial**             | Abierto                                                                                                              | Abierto                                                                                                   | Abierto                                                                                                                                | Abierto                                                                                                                 |
| **Consecuencias**              | Casos de integración/E2E quedan bloqueados o arrojan falsos fallos.                                                  | Resultados no reproducibles, falsos positivos/negativos y pérdida de trazabilidad.                        | Pruebas obsoletas, cobertura incompleta y criterios contradictorios entre documentos.                                                  | Interrupción del servicio, bloqueo de cuentas/IP, costos inesperados o incumplimiento de autorización.                  |
| **Probabilidad de ocurrencia** | Media                                                                                                                | Media                                                                                                     | Media                                                                                                                                  | Baja-Media                                                                                                              |
| **Impacto**                    | Alto                                                                                                                 | Alto                                                                                                      | Medio-Alto                                                                                                                             | Crítico                                                                                                                 |
| **Prioridad**                  | Alta                                                                                                                 | Alta                                                                                                      | Alta                                                                                                                                   | Alta                                                                                                                    |
| **Clasificación**              | Externo / Ambiente                                                                                                   | Datos / Técnico                                                                                           | Gestión / Alcance                                                                                                                      | Seguridad / Operación                                                                                                   |
| **Síntomas**                   | Timeouts, health checks fallidos, errores 5xx o API externa no disponible.                                           | IDs inesperados, duplicados, estados imposibles, casos que pasan/fallan de manera intermitente.           | Requisitos distintos entre versiones, casos marcados N/A sin decisión, cambios no reflejados en tablero/documentos.                    | Uso abrupto de CPU/red, rate limit, alertas del proveedor, indisponibilidad para usuarios.                              |
| **Tolerancias**                | Se permite posponer solo los casos dependientes; no se interpreta como defecto interno sin evidencia.                | Cero corrupción en flujos críticos; datos deben poder resetearse antes de repetir el caso.                | Todo cambio debe quedar aprobado y versionado antes de modificar la expectativa de un caso.                                            | Cero pruebas destructivas o no autorizadas en producción/terceros; carga solo dentro de límites acordados.              |
| **Acciones preventivas**       | Verificar salud antes de la sesión, programar ventanas, disponer de datos/mocks para casos independientes.           | Dataset controlado, scripts de seed/reset, aislamiento por ambiente y revisión de migraciones.            | Congelar línea base por hito, gestionar cambios y revisar trazabilidad antes de cada APF.                                              | Usar entorno controlado, definir techo de carga, revisar alcance/credenciales y contar con autorización previa.         |
| **Acciones correctivas**       | Suspender casos afectados, registrar incidencia externa, reprogramar y reejecutar cuando el servicio se restablezca. | Restaurar dataset, corregir migración/transacción y repetir pruebas de integración antes de continuar.    | Actualizar plan/casos, identificar pruebas impactadas y ejecutar regresión dirigida sobre los módulos modificados.                     | Detener inmediatamente la prueba, estabilizar el entorno, documentar impacto y rediseñar el escenario antes de repetir. |

**Tabla 12: Riesgos.**

*El registro de riesgos deberá revisarse en cada hito. Si aparece un riesgo no contemplado, se añadirá con su responsable, acciones preventivas/correctivas y efecto sobre el cronograma de pruebas.*

# 11. LABORATORIO DE USABILIDAD

El laboratorio de usabilidad se ejecutará durante la Unidad 3, en coherencia con el sílabo. Su objetivo será observar cómo usuarios representativos comprenden y completan los flujos principales de RandomFates, registrar problemas de interacción y complementar los hallazgos con una revisión de accesibilidad básica. El número exacto de participantes y las fechas calendario se confirmarán antes de la ejecución; la tabla utiliza semanas académicas como referencia.

Como guía de trabajo se priorizarán tareas concretas: registro/inicio de sesión, creación de un sorteo, incorporación de participantes, ejecución/visualización del resultado y consulta de historial o plan. Se registrarán observaciones, errores de interacción, dudas, tiempo aproximado de finalización y comentarios cualitativos. No se recopilarán datos personales innecesarios para el objetivo académico.

| **CITA**                          | **CLASIFICACIÓN**  | **DESCRIPCIÓN**                                                                                                                                     | **DURACIÓN / HRS** | **FECHA** | **USUARIOS**                                                |
|-----------------------------------|--------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|-----------|-------------------------------------------------------------|
| LU-01 - Revisión interna de guion | Interna            | Validar tareas, instrucciones, datos de prueba, criterios de observación y consentimiento/explicación de la sesión antes de convocar participantes. | 1.0                | Semana 13 | PM, Technical Leader, Frontend                              |
| LU-02 - Sesión piloto             | Externa controlada | Ejecutar el guion con un usuario de prueba representativo para detectar ambigüedades y ajustar el protocolo.                                        | 0.75               | Semana 13 | 1 participante piloto + moderador/observador                |
| LU-03 - Sesiones de usabilidad    | Externa controlada | Evaluar los flujos críticos con usuarios representativos; registrar éxito de tarea, dificultades, observaciones y retroalimentación.                | 2.0                | Semana 14 | Participantes por confirmar + PM/Frontend como observadores |
| LU-04 - Revisión de accesibilidad | Interna            | Revisar navegación por teclado, etiquetas, foco, mensajes de error, contraste/estructura básica y comportamiento responsive de pantallas críticas.  | 1.5                | Semana 14 | Frontend + QA                                               |
| LU-05 - Análisis y priorización   | Interna            | Consolidar hallazgos, severidad/impacto, recomendaciones y tickets de mejora; decidir qué se incorpora antes de la regresión.                       | 1.0                | Semana 15 | PM, Technical Leader, Frontend                              |
| LU-06 - Retest de mejoras         | Mixta              | Repetir tareas afectadas por cambios y verificar que las correcciones no introduzcan regresiones de experiencia de usuario.                         | 1.0                | Semana 16 | Equipo + usuarios disponibles                               |

**Tabla 13: Laboratorio de usabilidad.**

*Cierre del plan: al finalizar el laboratorio y la suite de regresión, el equipo consolidará resultados, incidencias, evidencias y trazabilidad en el Informe Final de Pruebas. La aprobación del proyecto académico se mantendrá separada de cualquier certificación formal de seguridad, accesibilidad o calidad externa.*
