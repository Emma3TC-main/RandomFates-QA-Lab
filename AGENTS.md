# RandomFates — QA Laboratory

## 1. Contexto

Este workspace corresponde al laboratorio académico de pruebas de
software de RandomFates.

El propósito es analizar, diseñar, implementar y documentar pruebas
de software, manteniendo trazabilidad con los requisitos originales.

## 2. Repositorios

Backend:
- repos/randomfates-backend/
- Baseline: 78cfbd19605493a4607baebc93fba96648ec8eeb

Frontend:
- repos/random-fates-frontend/
- Baseline: bd6e7931b03004384ae14fd6116dabe46f766d80

Ambos repositorios se encuentran en la rama main.

IMPORTANTE:
No crear ramas, commits, pull requests ni modificar codigo fuente
hasta recibir autorizacion explicita.

## 3. Documentacion de referencia

- docs/baseline/: documentacion original, inmutable.
- docs/work/referencias/: versiones convertidas para analisis.
- docs/work/: informes y documentos de trabajo.
- docs/evidence/: integridad y procedencia documental.
- evidence/: capturas, logs y evidencias de ejecucion.
- reports/: reportes consolidados.

El documento principal es:

docs/baseline/Plan_de_Pruebas_RandomFates_Completo_v0.2.docx

Su conversion para analisis es:

docs/work/referencias/PLAN_RF_001_v0.2.md

Tambien deben examinarse los documentos de arquitectura,
reglas de negocio, API, trazabilidad y escenarios de prueba
presentes en docs/baseline/.

## 4. Ambiente tecnico

Backend:
- Node.js 20
- Express
- TypeScript
- Prisma
- PostgreSQL 16

Frontend:
- React
- Create React App / react-scripts

Infraestructura:
- Docker Compose
- PostgreSQL
- Mailpit
- Adminer

Bases de datos:
- randomfates_dev: pruebas manuales existentes
- randomfates_test: pruebas de integracion
- randomfates_e2e: pruebas E2E controladas

Puertos:
- Backend: 3000
- Frontend: 5173
- Mailpit: 8025
- Adminer: 8080

La infraestructura actual ya esta levantada.
No reiniciar ni modificar servicios sin autorizacion.

## 5. Restricciones de seguridad

- No modificar los repositorios durante la auditoria inicial.
- No crear ni cambiar ramas Git.
- No ejecutar git reset, git clean ni operaciones destructivas.
- No actualizar dependencias.
- No ejecutar npm audit fix.
- No ejecutar prisma db push, migrate reset ni migraciones.
- No eliminar ni modificar datos de PostgreSQL.
- No modificar docs/baseline/.
- No ejecutar pruebas de carga o seguridad durante el analisis.
- No acceder a servicios externos de produccion para probarlos.
- No revelar secretos, contraseñas, JWT, OTP o credenciales.
- No leer archivos .env; consultar solo nombres de variables
  en documentación o archivos de ejemplo sin valores sensibles.
- No realizar push ni publicar informacion del proyecto.

## 6. Metodologia QA

Se debe diferenciar claramente entre:

1. Requisito documentado.
2. Funcionalidad implementada y verificada en codigo.
3. Funcionalidad parcial.
4. Funcionalidad pendiente.
5. Discrepancia documental.
6. Riesgo o hipotesis pendiente de validacion.

No declarar pruebas PASS si no han sido ejecutadas.

Los criterios del Plan de Pruebas, incluyendo CR-01 a CR-09,
deben utilizarse como referencia de calidad.

Las tareas TP-01 a TP-15 deben utilizarse como referencia
de planificacion y trazabilidad.

## 7. Primera fase autorizada

La primera fase es una auditoria estatica y documental.

Se permite:
- Leer documentacion.
- Inspeccionar codigo fuente.
- Revisar manifiestos de dependencias.
- Consultar la estructura de los repositorios.
- Identificar pruebas existentes.
- Elaborar matrices y propuestas.
- Crear informes exclusivamente en docs/work/.

No se permite implementar pruebas ni modificar el sistema
hasta una nueva autorizacion.

## 8. Entregable inicial

Crear:

docs/work/QA_BASELINE_ANALYSIS.md

Debe contener:
- Inventario tecnico y funcional.
- Inventario de endpoints.
- Comparacion documentacion vs implementacion.
- Discrepancias verificadas.
- Cobertura de pruebas existente.
- Riesgos.
- Priorizacion P0/P1/P2.
- Matriz inicial de trazabilidad.
- Propuesta de herramientas y arquitectura QA.
- Plan de implementacion incremental.
- Pendientes y decisiones requeridas.

Cada hallazgo debe incluir referencias verificables.

Antes de implementar cualquier cambio, solicitar autorizacion.
