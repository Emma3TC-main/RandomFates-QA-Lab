# RandomFates — Resumen de calidad web

**ESTADO: CALIDAD WEB COMPLETADA.** Corrida `WEBQ-20261129T171731-0500`; 29/11/2026, America/Lima. Tres dimensiones evaluadas con resultados reales, sin mezclar puntuaciones de carga, barreras técnicas y juicios heurísticos.

## Lighthouse

**18 corridas**, tres repeticiones por combinación de Inicio/Registro/Contacto y desktop/mobile. Cero errores de auditoría y **18 JSON + 18 HTML nativos** preservados. Lighthouse de medición 13.6.0, DevTools integrado 13.5.0, Chrome 158.0.8127.88, Node 22.23.2.

| Página | Perfil | Performance mediana (mín–máx) | A11y mediana | Buenas prácticas | SEO |
|---|---|---|---|---|---|
| Inicio | desktop | 99 (97–100) | 93 | 100 | 100 |
| Inicio | mobile | 48 (46–61) | 80 | 100 | 100 |
| Registro | desktop | 100 (100–100) | 91 | 100 | No evaluado |
| Registro | mobile | 69 (65–69) | 82 | 100 | No evaluado |
| Contacto | desktop | 100 (82–100) | 89 | 100 | 100 |
| Contacto | mobile | 65 (63–67) | 74 | 100 | 100 |


| Página | Perfil | FCP s | LCP s | TBT ms | CLS | Speed Index s |
|---|---|---|---|---|---|---|
| Inicio | desktop | 0.190 | 0.190 | 11.5 | 0.000 | 0.868 |
| Inicio | mobile | 15.676 | 19.627 | 389.0 | 0.000 | 15.676 |
| Registro | desktop | 0.210 | 0.210 | 10.5 | 0.000 | 0.666 |
| Registro | mobile | 0.647 | 19.492 | 281.0 | 0.000 | 1.335 |
| Contacto | desktop | 0.199 | 0.208 | 13.0 | 0.000 | 0.814 |
| Contacto | mobile | 0.626 | 19.427 | 414.0 | 0.000 | 1.868 |


Los rangos y los 18 originales permanecen disponibles. Se observaron oportunidades de reducir JavaScript transferido/no usado, minificación, CSS y tamaño de logo. LCP móvil mediano ronda 19.4–19.6 s con throttling simulado. Los resultados son de desarrollo y túnel SSH; no representan producción. TBT no es INP; no hay datos de campo ni participantes.

## Accesibilidad

axe-core separado **4.14.1**: diez JSON originales, de los que seis estados estables sustentan el agregado final; cuatro iniciales durante animación se conservan y excluyen del agregado. **22 incidencias de regla, 315 apariciones de elementos, seis incomplete**; seis tipos de regla. No son defectos independientes ni conformidad WCAG. Se separan reglas WCAG y best-practice, y no se convierten incomplete en passes.

Barreras prioritarias: nombre del menú móvil vacío, contraste bajo en muestras estables e interacción anidada en Contacto. Se documentaron además etiquetas/errores sin asociaciones adecuadas y lang=en en contenido español. Se hicieron once comprobaciones manuales registradas: Tab, foco, Enter/Space, menú, formularios, idioma, zoom real **200 %** y reflow **320 px**. No hubo lector de pantalla. La cobertura semántica/contraste completa permanece pendiente, sin declarar conformidad total.

## Usabilidad

Diez heurísticas revisadas y cuatro tareas instrumentadas. Dos observaciones: falta de feedback del control Soporte en una ventana de 3086 ms y requisitos/feedback por campo poco explícitos en Registro. Son juicios del evaluador con alcance indicado; no se presentaron como resultados de usuarios ni se calcularon SUS, satisfacción o índice global.

## Evidencias y archivo

**17 capturas PNG reales**, procedentes de Chrome, DevTools y HTML nativo Lighthouse. El índice enlaza acción, página, herramienta, resultado, métrica/hallazgo, PID/HWND y hash. Perfil de inspección: PID 23828 / HWND 526040, identificadores históricos de esta corrida.

- [Informe Lighthouse](QA_CALIDAD_LIGHTHOUSE_REPORT.md).
- [Informe accesibilidad](QA_ACCESIBILIDAD_WCAG_REPORT.md).
- [Informe heurístico](QA_USABILIDAD_HEURISTICA_REPORT.md).
- Datos: `../lighthouse/`, `../accessibility/`, `../usability/`.
- Configuración y versiones: `../pages.json`, `../versions.json`, `../scripts/package-lock.json` y `execution.json` por medición.
- Matrices: measurements, medians-dispersion, diagnostics, axe-classifications, axe-affected-elements, manual-final, findings, tasks y heuristic-evaluation CSV.

Entrega Windows: `QA-BB/evidencias/quality/web-quality/WEBQ-20261129T171731-0500/`.

Entrega KDE neon: `~/lab/randomfates/reports/quality/web-quality/WEBQ-20261129T171731-0500/`.

La copia saneada se verifica con manifiesto SHA-256 y `manifests/transfer-verification.json`; los originales privados y perfiles se mantienen restringidos fuera de OneDrive. Los JSON/HTML publicables son salidas nativas sin alteración de puntuaciones. No se generaron capturas artificiales.

Se conservaron intactos 513 archivos locales preexistentes, 2242 archivos versionados backend y 147 frontend. Ambos repositorios siguen limpios en los mismos commits; API PID 188046 y frontend PID 184265 mantienen sus destinos Blackbox. No se consultó PostgreSQL directamente, no se modificó producto, no hubo commits/push ni reinicios. Las lecturas de página pueden tener efectos internos no auditados; no se declara inmutabilidad absoluta de la DB.

No se ejecutaron suites anteriores, escaneos de seguridad, herramientas de carga, pagos o sorteos. Se mantuvieron los errores de auxiliares y las observaciones iniciales, separándolos de hallazgos del producto. Las únicas instalaciones fueron dependencias QA fuera de los repositorios. No se inicia otra fase.
