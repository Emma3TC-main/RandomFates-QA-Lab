const fs = require("fs");
const path = require("path");

const argv = process.argv.slice(2);
const value = (name, fallback = "NO REGISTRADO") => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : fallback;
};
const report = value("--report", process.env.I2_REPORT_DIR);
if (!report || report === "NO REGISTRADO") throw new Error("report directory is required");
const evaluation = JSON.parse(fs.readFileSync(path.join(report, "evaluated-results.json"), "utf8"));
const inventory = JSON.parse(fs.readFileSync(path.join(report, "i2-case-inventory.json"), "utf8"));
const preparation = value("--preparation");
const cleanup = value("--cleanup");
const inputIntegrity = value("--input-integrity");
const historicalIntegrity = value("--historical-integrity");
const pipelineEligible = preparation === "PASS"
  && evaluation.integrationFunctional && evaluation.functional && evaluation.coverageGate
  && cleanup === "PASS" && inputIntegrity === "PASS" && historicalIntegrity === "PASS"
  && evaluation.jestExit.integration === 0 && evaluation.jestExit.consolidated === 0;
const coverage = evaluation.coverage;

const cr = [
  ["CR-01", "Cobertura automatizada de código en pruebas unitarias e integración.", "Cobertura global ≥80% en el alcance medido por el pipeline.", "coverage/coverage-summary.json; 59/61 fuentes TypeScript no generadas", `S ${coverage.statements.pct}%; B ${coverage.branches.pct}%; F ${coverage.functions.pct}%; L ${coverage.lines.pct}%`, "PASS", "PASS en el universo consolidado declarado; no equivale a aceptación funcional.", "Mantener el mismo universo y justificar exclusiones.", "Backend/QA; runner R3"],
  ["CR-02", "Ejecución de casos críticos P0/P1.", "100% de los P0/P1 planificados ejecutados y aprobados en auth/autorización, sorteo, resultado e integridad.", "47 casos I2; 122 consolidados; catálogo R3", "38/38 integración y 122/122 consolidado, pero no existe demostración de agotamiento del catálogo P0/P1 global.", "PARCIAL", "I2 ejecuta su alcance; el Plan global exige todos los críticos planificados.", "Consolidar y aprobar catálogo P0/P1 global.", "Todo el equipo / Equipo de pruebas"],
  ["CR-03", "Tasa global de casos planificados.", "≥95% aprobados y 100% de fallos registrados con evidencia.", "JUnit integración y consolidado; catálogo; hallazgos", "100% aprobado en los universos ejecutados; quedan tareas/casos globales no ejecutados.", "PARCIAL", "PASS técnico I2, cumplimiento global aún no acreditado.", "Cerrar inventario global y registrar las futuras ejecuciones.", "QA / Technical Leader"],
  ["CR-04", "Defectos abiertos por severidad.", "Cero críticos y cero altos que comprometan seguridad, auth, pagos, aleatoriedad, persistencia o resultado.", "QA_I2_FINDINGS.md; F-001…F-006; catálogo de caracterización", "F-004 y F-006 permanecen abiertos y bloqueantes.", "FAIL", "Mocks locales no son el significado de CR-04 y no cierran defectos.", "Decisión y corrección productiva autorizada, seguida de retest.", "Responsable del módulo + revisor"],
  ["CR-05", "Integridad del resultado del sorteo.", "Toda ejecución finalizada conserva ganador, timestamp y evidencia/hash consistente; sin parciales ni huérfanos.", "I2-EXE-001; I2-RES-001; F-006", "Persistencia positiva verificada, pero F-006 mantiene verificación criptográfica incompleta.", "FAIL", "La evidencia positiva no elimina el defecto que afecta el criterio.", "Resolver F-006 y repetir integridad/atomicidad según alcance autorizado.", "Backend Execution/Results + revisor"],
  ["CR-06", "Seguridad de aplicación en el alcance autorizado.", "Sin hallazgos críticos sin mitigar en auth, autorización, entrada, sesiones, CORS o exposición; restantes con tratamiento documentado.", "Casos auth/RBAC/MFA; F-004; claims JWT; MFA futuro", "F-004, claims obligatorios y timestamp MFA futuro siguen abiertos; no hubo ZAP.", "FAIL", "No existe aceptación formal del riesgo ni mitigación productiva.", "Resolver/aceptar formalmente hallazgos; ejecutar seguridad autorizada del curso.", "QA seguridad / Backend"],
  ["CR-07", "Rendimiento y estabilidad bajo carga controlada.", "Completar escenario de carga sin corrupción ni caída sostenida; objetivo tiempo real <200 ms cuando aplique.", "No existe informe JMeter/k6 R3.", "No se ejecutaron carga ni estrés por restricción de alcance I2.", "NO EJECUTADO", "JUnit backend no acredita rendimiento.", "TP-10: diseñar, autorizar y ejecutar carga controlada.", "QA rendimiento"],
  ["CR-08", "Regresión de funcionalidades estabilizadas.", "100% de regresión crítica aprobada tras cambios; sin reaparición de defectos críticos/altos.", "122/122 consolidado; exclusión documentada JWT I1-B", "Consolidado aprobado, pero excluye 7 casos JWT y persisten defectos altos abiertos.", "PARCIAL", "122/122 no permite afirmar regresión crítica completa.", "Ejecutar estrategia compatible para JWT histórica y definir suite crítica global.", "Todo el equipo / QA"],
  ["CR-09", "Trazabilidad y evidencia.", "Cada caso registra versión, datos/precondiciones, resultado, estado y evidencia; defectos referencian casos.", "Catálogo 47; inventarios 38/122; JUnit; manifiestos; identidad y limpieza", "Trazabilidad I2 generada y validada fail-closed.", "PASS", "Satisfecho para el expediente R3, no para trabajos futuros del Plan.", "Validación independiente y conservación del expediente.", "QA / Technical Leader"],
];

const tp = [
  ["TP-01", "Revisar línea base de requisitos, reglas de negocio, arquitectura y alcance de testing.", "Revisión trazable completada.", "Plan y documentación baseline/I2 revisados.", "PASS", "Conservar referencias y revisión independiente.", "Esther Sinche / Emmanuel Torres; PM / Technical Leader"],
  ["TP-02", "Actualizar el Plan de Pruebas, matriz de alcance y criterios de calidad.", "Plan/matriz actualizados y aprobados.", "Matriz R3 corregida; baseline normativo inmutable.", "PARCIAL", "Aprobación/actualización formal del Plan corresponde al equipo.", "Esther Sinche; Project Manager"],
  ["TP-03", "Diseñar catálogo de casos, datos de prueba, prioridades y trazabilidad requisito-caso.", "Catálogo y trazabilidad global completos.", "47 I2 catalogados; inventario consolidado controlado.", "PARCIAL", "Completo para I2, no para todo el curso.", "Todo el equipo; Equipo de pruebas"],
  ["TP-04", "Preparar configuración local/CI, base de datos de prueba, secretos de sandbox y guías de ejecución.", "Ambiente reproducible e identificado.", "Docker/PostgreSQL I2, guardas, manifiestos y runner.", "PASS", "Validado para infraestructura propia I2.", "Emmanuel Torres + Backend; Technical Leader / Backend"],
  ["TP-05", "Implementar y ejecutar pruebas unitarias del Random Engine, validadores, estados y reglas de negocio.", "Unitarias previstas ejecutadas.", "Unitarias I1-A y 9 complementarias I2-R2 en consolidado.", "PARCIAL", "Aporte acreditado; cierre global depende del catálogo del curso.", "Oliver Huamani / Renato Uipan; Backend Developers"],
  ["TP-06", "Integrar cobertura y ejecución automática de unitarias en GitHub Actions; corregir fallos del pipeline.", "Workflow CI activo y verificado.", "Pipeline local protegido; no se creó ni ejecutó GitHub Actions.", "PARCIAL", "La automatización local no equivale a integración GitHub Actions.", "Emmanuel Torres + Backend; Technical Leader / Backend"],
  ["TP-07", "Implementar pruebas de integración de API, persistencia, autenticación y servicios controlados.", "Suite de integración implementada y ejecutada.", "7 suites, 38/38, PostgreSQL real aislado.", "PASS", "Cumplido para backend I2.", "Backend + Technical Leader; Backend / QA técnico"],
  ["TP-08", "Diseñar y ejecutar pruebas funcionales y exploratorias sobre flujos web principales.", "Ejecución funcional/exploratoria web con evidencia.", "No existe ejecución web/frontend R3.", "NO EJECUTADO", "Pruebas backend no acreditan flujos web.", "Antonio Espinoza / Miguel Mantari; Frontend / QA funcional"],
  ["TP-09", "Automatizar escenarios E2E prioritarios con Playwright o Cypress según estándar del equipo.", "E2E navegador automatizado y ejecutado.", "No existe Playwright/Cypress ni resultado E2E R3.", "NO EJECUTADO", "JUnit API no es E2E de navegador.", "Frontend + Technical Leader; Frontend / QA Automation"],
  ["TP-10", "Preparar y ejecutar prueba de carga/estrés controlada, registrar métricas y cuellos de botella.", "Carga/estrés ejecutada con métricas.", "Sin JMeter/k6; no autorizado en I2.", "NO EJECUTADO", "Pendiente del curso.", "Emmanuel Torres + equipo asignado; QA rendimiento"],
  ["TP-11", "Ejecutar pruebas de seguridad autorizadas: auth, RBAC, entrada, sesiones, CORS y OWASP Top 10.", "Campaña autorizada completa con hallazgos y tratamiento.", "Pruebas funcionales de seguridad parciales; sin ZAP; hallazgos abiertos.", "PARCIAL", "No se declara auditoría dinámica completa.", "Emmanuel Torres + equipo asignado; QA seguridad"],
  ["TP-12", "Diseñar y realizar laboratorio de usabilidad y revisión de accesibilidad en flujos críticos.", "Laboratorio y revisión ejecutados con participantes/evidencia.", "No existe laboratorio ni resultado de accesibilidad R3.", "NO EJECUTADO", "Backend no acredita usabilidad.", "Esther Sinche + Frontend; PM / UX / Frontend"],
  ["TP-13", "Consolidar suite de regresión, priorizar P0/P1 y automatizar los casos estables.", "Suite crítica global consolidada y completa.", "25 suites/122 casos; 7 JWT históricos excluidos.", "PARCIAL", "Consolidado I2 útil pero no regresión completa.", "Todo el equipo; QA / Developers"],
  ["TP-14", "Retest de defectos, actualización de incidencias y evidencias de corrección.", "Defectos corregidos reejecutados y actualizados.", "F-001…F-006 preservados sin corrección productiva.", "BLOQUEADO", "Requiere autorización/decisiones productivas.", "Responsable del módulo + revisor; Developer / Reviewer"],
  ["TP-15", "Consolidar métricas, trazabilidad, reporte final y lecciones aprendidas del ciclo.", "Reporte final del ciclo completo y aprobado.", "Expediente I2-R3 y métricas consolidados.", "PARCIAL", "Síntesis I2 no es informe final del curso.", "Esther Sinche / Emmanuel Torres; PM / Technical Leader"],
];

const escape = (text) => String(text).replaceAll("|", "\\|").replaceAll("\n", " ");
const matrix = [
  `# Matriz normativa CR/TP de la corrida ${path.basename(report)}`,
  "",
  "Fuente normativa: `docs/work/referencias/PLAN_RF_001_v0.2.md`, secciones 5 y 7. Los estados se aplican al cumplimiento global del Plan; el resultado técnico I2 se informa por separado.",
  "",
  "Estados permitidos: PASS / FAIL / PARCIAL / BLOQUEADO / NO EJECUTADO / NO APLICABLE.",
  "",
  "## Criterios CR-01 a CR-09",
  "",
  "| Ref. | Definición normativa | Condición de aceptación | Evidencias disponibles | Resultado observado | Estado global | Justificación | Trabajo pendiente | Responsable/fuente |",
  "|---|---|---|---|---|---|---|---|---|",
  ...cr.map((row) => `| ${row.map(escape).join(" | ")} |`),
  "",
  "## Tareas TP-01 a TP-15",
  "",
  "En TP la columna de condición expresa el criterio operativo para considerar terminada la tarea; el Plan no define una tabla separada de aceptación por TP.",
  "",
  "| Ref. | Definición normativa | Condición de finalización | Evidencias/resultados | Estado global | Trabajo pendiente/justificación | Responsable/fuente normativa |",
  "|---|---|---|---|---|---|---|",
  ...tp.map((row) => `| ${row.map(escape).join(" | ")} |`),
  "",
  "## Separación de dictámenes",
  "",
  `- Cierre técnico de automatización I2: ${pipelineEligible ? "candidato a PASS técnico, sujeto a validación independiente" : "NO acreditado por controles obligatorios fallidos"}.`,
  "- Cumplimiento normativo global del Plan: NO cerrado; CR-04/05/06 fallan, CR-07 no se ejecutó y varias TP permanecen parciales/no ejecutadas.",
  "- Aceptación funcional y de seguridad del producto: BLOQUEADA por F-004 y F-006; no existe aceptación de riesgo.",
  "- JMeter/k6 y ZAP: NO EJECUTADOS; no se infiere cumplimiento a partir de pruebas backend.",
  "",
];
fs.writeFileSync(path.join(report, "requirements-traceability.md"), `${matrix.join("\n")}\n`);

const executionReport = [
  `# Informe automático de ejecución ${path.basename(report)}`,
  "",
  `- Preparación: ${preparation}`,
  `- Integración: ${evaluation.integrationFunctional ? "PASS" : "FAIL"} (${evaluation.integration.suiteCount} suites; ${evaluation.integration.tests} casos)` ,
  `- Consolidado: ${evaluation.functional ? "PASS" : "FAIL"} (${evaluation.consolidated.suiteCount} suites; ${evaluation.consolidated.tests} casos)`,
  `- Códigos Jest integración/consolidado: ${evaluation.jestExit.integration}/${evaluation.jestExit.consolidated}`,
  `- Gate CR-01: ${evaluation.coverageGate ? "PASS" : "FAIL"}`,
  `- Cobertura S/B/F/L: ${coverage.statements.pct}% / ${coverage.branches.pct}% / ${coverage.functions.pct}% / ${coverage.lines.pct}%`,
  `- Catálogo: ${inventory.integration.uniqueI2Cases} integración + ${inventory.consolidated.uniqueI2Cases - inventory.integration.uniqueI2Cases} unitarios = ${inventory.consolidated.uniqueI2Cases} I2 únicos`,
  `- Limpieza: ${cleanup}`,
  `- Integridad de inputs: ${inputIntegrity}`,
  `- Integridad histórica R2-03/I1-A/I1-B: ${historicalIntegrity}`,
  `- Elegibilidad técnica del pipeline: ${pipelineEligible ? "PASS" : "FAIL"}`,
  "",
  "El resultado técnico no implica cumplimiento global del Plan ni aceptación funcional/de seguridad. F-004 y F-006 permanecen abiertos.",
  "",
];
fs.writeFileSync(path.join(report, "execution-report.md"), `${executionReport.join("\n")}\n`);
process.stdout.write("r3_document_generation=PASS\n");
