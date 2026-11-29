from pathlib import Path
import json,csv,datetime,statistics,collections
PUBLIC=Path(__file__).resolve().parents[1]
def read(name):return json.loads((PUBLIC/name).read_text(encoding='utf-8-sig'))
def write(name,data):(PUBLIC/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def csvwrite(name,rows):
 with (PUBLIC/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
def table(headers,rows):return '| '+' | '.join(headers)+' |\n|'+'|'.join('---' for _ in headers)+'|\n'+''.join('| '+' | '.join(str(v).replace('|','/') for v in row)+' |\n' for row in rows)
def report(name,text):
 file=PUBLIC/'reports'/name;assert not file.exists();file.write_text(text,encoding='utf-8')
lh=read('lighthouse/summary.json');ax=read('accessibility/summary.json');scope=read('manifests/scope-after.json');manual=read('accessibility/manual-checks.json');support=read('usability/support-three-second-observation.json');zoom=read('accessibility/browser-zoom.json')
manual.append({'ID':'MAN-11','Pagina_estado':'Contacto desktop','Comprobacion':'Idioma principal declarado','Resultado':'ISSUE','Observado':'html lang=en mientras los encabezados y formulario son predominantemente españoles. axe valida presencia de lang pero no determina el idioma semántico del texto.','WCAG_referencia':'3.1.1','Evidencia':'accessibility/language-and-labels.json','Metodo':'Lectura del atributo real y contenido visible; sin lector de pantalla'})
csvwrite('accessibility/manual-final.csv',manual);write('accessibility/manual-final.json',manual)
findings=[
 {'ID':'A11Y-01','Pantalla':'Inicio móvil y Contacto 320','Hallazgo':'Botón de menú sin nombre accesible ni estado expandido','Evidencia':'axe-home-mobile-menu.json:button-name; home-mobile-menu-AX.json; captures/15-devtools-accessibility.png','WCAG':'4.1.2 A','Tipo':'WCAG: evidencia automatizada y AX corroborada','Impacto':'critical de axe; prioridad alta','Recomendacion':'Proporcionar nombre accesible y estado expandido/relación con menú. No se implementó.'},
 {'ID':'A11Y-02','Pantalla':'Inicio, registro y contacto estables','Hallazgo':'Contraste insuficiente en muestras de texto y controles','Evidencia':'axe-*-settled.json:color-contrast; captures/16-contrast-control.png','WCAG':'1.4.3 AA','Tipo':'WCAG: muestras estables corroboradas; otros fondos complejos inconclusos','Impacto':'serious de axe; prioridad alta','Recomendacion':'Ajustar combinaciones de color para 4.5:1 o 3:1 según tamaño; revisar gradientes sin asumir resultados.'},
 {'ID':'A11Y-03','Pantalla':'Contacto','Hallazgo':'Enlace Conocer plataforma dentro de un button','Evidencia':'axe-contact-desktop-settled.json:nested-interactive','WCAG':'4.1.2 A','Tipo':'WCAG: estructura interactiva anidada observada','Impacto':'serious de axe; prioridad alta','Recomendacion':'Utilizar un único control semántico adecuado para navegación.'},
 {'ID':'A11Y-04','Pantalla':'Registro y Contacto','Hallazgo':'Etiquetas visibles no asociadas; nombres accesibles provienen de placeholders','Evidencia':'register-settled-observations.json; register-settled-AX.json; language-and-labels.json','WCAG':'1.3.1 A; 2.5.3 A (revisión de label-in-name)','Tipo':'Observación manual; no corresponde a una violación label detectada por axe','Impacto':'Prioridad media; impacto específico requiere prueba asistiva','Recomendacion':'Asociar label con input y mantener el nombre accesible coherente con la etiqueta visible.'},
 {'ID':'A11Y-05','Pantalla':'Registro con error','Hallazgo':'Mensaje visible sin role/aria-live ni asociación a campos; required/aria-invalid no reflejan la validación','Evidencia':'register-error-observation.json; captures/08-error-semantics.png','WCAG':'3.3.1 A;3.3.2 A;4.1.3 AA (aplicabilidad pendiente)','Tipo':'Observación manual programática, sin ensayo de anuncios con lector','Impacto':'Prioridad media; no se declara incumplimiento exhaustivo de todos los criterios citados','Recomendacion':'Asociar instrucciones/errores a controles y comunicar cambios pertinentes a tecnología asistiva.'},
 {'ID':'A11Y-06','Pantalla':'Registro, Inicio y Contacto','Hallazgo':'Falta de landmark main y saltos de encabezado; contenido fuera de regiones','Evidencia':'axe estados finales:landmark-one-main,heading-order,region','WCAG':'Buenas prácticas; no se asigna incumplimiento WCAG automático por estas reglas','Tipo':'best-practice de axe','Impacto':'moderate de axe; prioridad media','Recomendacion':'Revisar estructura de regiones y jerarquía semántica sin usar encabezados solo por estilo.'},
 {'ID':'A11Y-07','Pantalla':'Contacto','Hallazgo':'Idioma declarado en frente a contenido principal español','Evidencia':'language-and-labels.json','WCAG':'3.1.1 A','Tipo':'Observación manual corroborada en DOM y texto','Impacto':'Prioridad media; no se probó pronunciación con lector','Recomendacion':'Declarar el idioma predominante apropiado y marcar cambios de idioma cuando correspondan.'},
]
csvwrite('accessibility/findings.csv',findings);write('accessibility/findings.json',findings)
ux=[{'ID':'UX-01','Pantalla':'Inicio: pie','Heuristica':'H1 Visibilidad del estado; H10 Ayuda','Accion':'Clic en Soporte y observación acotada de 3086 ms','Problema':'Sin cambio de URL, texto visible o diálogo en esa ventana de observación','Evidencia':'usability/support-three-second-observation.json; captures/12-support-affordance.png','Consecuencia_probable':'El usuario puede desconocer si la acción fue recibida o cómo obtener ayuda','Alcance_observado':'Una acción en una página, sin atribuir frecuencia poblacional','Severidad':'2/4, problema menor-moderado de orientación: no impide navegación general','Recomendacion':'Ofrecer destino o feedback coherente con el control, si su funcionalidad está prevista','Limitacion':'No prueba ausencia de implementación o de ventana externa; no es un estudio de usuarios'},
 {'ID':'UX-02','Pantalla':'Registro','Heuristica':'H5 Prevención; H9 Reconocimiento y recuperación de errores','Accion':'Inspección de instrucciones y mensaje de campos vacíos','Problema':'La obligatoriedad no aparece marcada antes del intento y el mensaje no se asocia a cada control','Evidencia':'accessibility/register-settled-observations.json; accessibility/register-error-observation.json; captures/08-error-semantics.png','Consecuencia_probable':'Puede requerirse un intento adicional para descubrir qué falta; el mensaje visual orienta pero su asociación es limitada','Alcance_observado':'Un formulario y su estado vacío, sin registro real','Severidad':'2/4: recuperable con el mensaje, con riesgo adicional para tecnología asistiva','Recomendacion':'Hacer explícitos requisitos y asociar feedback; conservar datos cuando sea adecuado','Limitacion':'Juicio heurístico del evaluador; no tasa de error medida con participantes'}]
csvwrite('usability/findings.csv',ux);write('usability/findings.json',ux)
heuristics=[{'Heuristica':name,'Evaluacion':evaluation,'Evidencia':evidence} for name,evaluation,evidence in [
 ('H1 Visibilidad del estado','UX-01: no feedback observado en Soporte; registro sí mostró feedback','support-three-second-observation.json; register-error-observation.json'),
 ('H2 Lenguaje del usuario','Etiquetas visibles en español y rutas comprensibles en la muestra; sin hallazgo adicional','contact-settled-observations.json'),
 ('H3 Control y libertad','Menú abre/cierra y permite navegar; no se evaluaron procesos transaccionales','mobile-menu-observation.json'),
 ('H4 Consistencia y estándares','Navegación compartida visible; interacción anidada tratada en A11Y-03, sin crear un hallazgo UX duplicado','axe-contact-desktop-settled.json'),
 ('H5 Prevención de errores','UX-02: requisitos del registro poco explícitos antes del intento','register-settled-observations.json'),
 ('H6 Reconocimiento antes que recuerdo','Texto de enlaces y formulario disponible; sin problema adicional confirmado en las tareas','tasks.json'),
 ('H7 Flexibilidad y eficiencia','Tab y menú compacto recorridos; no se evaluaron usuarios expertos ni atajos de negocio','keyboard-home.json; mobile-menu-observation.json'),
 ('H8 Diseño estético y minimalista','Página de inicio extensa observada; no se declara sobrecarga cognitiva sin evidencia de usuarios','home-settled-observations.json'),
 ('H9 Reconocimiento y recuperación de errores','Mensaje visual claro; asociación por campo limitada, UX-02/A11Y-05','register-error-observation.json'),
 ('H10 Ayuda y documentación','UX-01: la ayuda del pie no mostró respuesta durante observación; no se probó envío de contacto','support-three-second-observation.json')]]
csvwrite('usability/heuristic-evaluation.csv',heuristics)

versions={'runId':PUBLIC.name,'Windows':'Windows 10 IoT Enterprise LTSC build 19044 (entorno proporcionado y previamente verificado)','Node':'22.23.2','npm':'10.9.8','Chrome':'158.0.8127.88','DevTools_Lighthouse':'13.5.0 (Sep 18 2026), cabecera del bundle integrado local','measurement_Lighthouse':'13.6.0','standalone_axe_core':'4.14.1','Lighthouse_embedded_axe_core':'4.14.0 según environment.credits del LHR','installation':'Only independent LOCALAPPDATA RandomFates-QA/web-quality; 119 QA packages; no product dependency changes','Node_requirement_Lighthouse':'>=22.19','browser_modes':'Lighthouse: real installed Chrome headless, new launch per run. Manual/axe: temporary headed Chrome via CDP. No Playwright or Selenium suites invoked.','compatibility':'Node engine satisfied; actual Windows10/Chrome158 launches and all 18 Lighthouse audits completed. No claim of vendor certification for every OS/component combination.'}
write('versions.json',versions)
execution_issues=[{'ID':'TOOL-01','Issue':'Health proof checked before response event arrived','Resolution':'Wait for actual API response; no completed audit lost','Product_defect':False},{'ID':'TOOL-02','Issue':'Python/JS selector quoting in menu wait','Resolution':'Correct CSS selector; resume pending portion only, preserve four axe originals','Product_defect':False},{'ID':'TOOL-03','Issue':'Enter/Space CDP messages lacked text payload','Resolution':'Send complete key sequence; menu then responds normally','Product_defect':False},{'ID':'MEASURE-01','Issue':'Initial contrast observations during entry opacity animations','Resolution':'Preserve four original JSON; one recheck after finite animations and fonts. Do not alter animation or colors. Use six settled states in final count.','Product_defect':False},{'ID':'TOOL-04','Issue':'DevTools DOM/Overlay order and stale node ID while capturing','Resolution':'Use current DOM node; finish captures without repeating Lighthouse or axe','Product_defect':False}]
write('technical-log.json',execution_issues)

score_rows=[];metric_rows=[]
for r in lh['medians']:
 label={'home':'Inicio','register':'Registro','contact':'Contacto'}[r['page']];score_rows.append([label,r['device'],f"{r['performance_median']:.0f} ({r['performance_min']:.0f}–{r['performance_max']:.0f})",f"{r['accessibility_median']:.0f}",f"{r['best_practices_median']:.0f}",'No evaluado' if r['SEO_median'] is None else f"{r['SEO_median']:.0f}"])
 metric_rows.append([label,r['device'],f"{r['FCP_ms_median']/1000:.3f}",f"{r['LCP_ms_median']/1000:.3f}",f"{r['TBT_ms_median']:.1f}",f"{r['CLS_median']:.3f}",f"{r['SpeedIndex_ms_median']/1000:.3f}"])
scores=table(['Página','Perfil','Performance mediana (mín–máx)','A11y mediana','Buenas prácticas','SEO'],score_rows)
metrics=table(['Página','Perfil','FCP s','LCP s','TBT ms','CLS','Speed Index s'],metric_rows)
scope_text=f"Se conservaron intactos {scope['local_original_files_verified']} archivos locales preexistentes, 2242 archivos versionados backend y 147 frontend. Ambos repositorios siguen limpios en los mismos commits; API PID 188046 y frontend PID 184265 mantienen sus destinos Blackbox. No se consultó PostgreSQL directamente, no se modificó producto, no hubo commits/push ni reinicios. Las lecturas de página pueden tener efectos internos no auditados; no se declara inmutabilidad absoluta de la DB."
report('QA_CALIDAD_LIGHTHOUSE_REPORT.md',f'''# RandomFates — Calidad web con Lighthouse

Corrida `{PUBLIC.name}`. Evaluación de laboratorio del 29/11/2026, America/Lima. **18 mediciones completadas, cero errores de auditoría**, con JSON y HTML nativos por medición.

## Objetivo y alcance

Medir carga, accesibilidad automatizada, buenas prácticas y SEO aplicable de tres páginas anónimas distintas: `/` (página extensa y recursos), `/register` (formulario) y `/contact` (contenido y ayuda). Se excluyeron vistas autenticadas y operaciones de negocio. SEO no se evaluó en registro: la indexación de una entrada de acceso no es el objetivo académico seleccionado. La decisión no afirma que técnicamente no pueda auditarse.

## Entorno y versiones

Chrome **158.0.8127.88**, Lighthouse de medición **13.6.0**, Node **22.23.2**, Windows 10 IoT LTSC build 19044. DevTools incorpora **13.5.0**, identificado por la cabecera de su bundle local; no se mezclan sus resultados con las mediciones Node. Lighthouse incorpora axe **4.14.0**; la fase axe separada usa 4.14.1. `versions.json` registra diferencias y compatibilidad empírica. Se instalaron herramientas solo en el workspace QA, con requisito Node >=22.19 satisfecho.

Frontend local `127.0.0.1:5173`, API `127.0.0.1:13001/v1`, PostgreSQL Blackbox remoto puerto 55434. La aplicación es una compilación de desarrollo servida por túnel SSH. No se construyó una versión productiva ni se cambió el servidor para mejorar puntuaciones.

## Metodología y configuración

Tres repeticiones secuenciales por página/perfil: 3×2×3. Chrome real instalado en modo headless para medición; capturas de reportes en Chrome headed. Cada medición lanzó un perfil temporal nuevo y `disableStorageReset=false`. La caché de navegador se reinicia; las cachés del sistema operativo y del servidor no se consideran frías ni controladas. Sin sesiones o credenciales. Se desactivaron extensiones/sync/background networking y se restringió resolución externa. Los recursos registrados en los informes pertenecen solo a los dos orígenes Blackbox.

Desktop: 1350×940 CSS px, DPR 1, factor CPU 1, RTT simulado 40 ms, throughput 10240 Kbps. Mobile: perfil Lighthouse 412×823, DPR 1.75, CPU ×4, RTT simulado 150 ms y throughput 1638.4 Kbps. Método **simulate**; no es una red física limitada ni un teléfono real. Cada `execution.json` y LHR conserva configuración, user agent efectivo y fecha. Las flags/requestLatency de la configuración móvil se conservan en el JSON aunque el método use simulación.

La batería transcurrió entre **17:20:38 y 17:23:22 UTC−05:00**. No se solaparon pruebas de interfaz activas con esas mediciones; siguieron abiertas aplicaciones normales de Windows, cuya carga no se controló exhaustivamente. No hubo warnings del LHR ni problemas de limpieza de Chrome. Los errores de auxiliares posteriores se documentan en `technical-log.json`; no son fallos Lighthouse ni del producto.

## Resultados por página

{scores}

Puntuaciones sobre 100; mediana de tres mediciones. El rango es mínimo–máximo observado, no intervalo de confianza. No se publica una media global de calidad. Las categorías son independientes.

## Métricas y dispersión

{metrics}

`lighthouse/measurements.csv` conserva los 18 valores; `medians-dispersion.csv` incluye mediana, mínimo, máximo y rango de cada puntuación y métrica. En desktop Contacto varió de 82 a 100; Inicio móvil de 46 a 61. No se eliminó la corrida baja ni se eligió la mejor. Las figuras desktop/móvil muestran corridas cercanas a la mediana Performance; una captura individual no equivale a todas las medianas por métrica.

TBT es tiempo de bloqueo del hilo principal en laboratorio y **no es INP**. No se consultaron datos de campo/CrUX ni existen aquí mediciones de usuarios reales de Core Web Vitals. CLS cero significa que el trazado observado no midió desplazamientos relevantes, sin garantizar todos los estados de la aplicación.

## Diagnósticos y oportunidades

En Inicio móvil r1, la transferencia total fue **3 732 136 bytes**. `bundle.js` representó aproximadamente **3 041 156 bytes** y el logo **677 933 bytes**. Lighthouse estimó **1 358 586 bytes** de JavaScript sin uso en esa carga, **706 233 bytes** por minificación y **71 770 bytes** de CSS sin uso. Son oportunidades estimadas y parcialmente superpuestas: no se suman como ahorro garantizado. El bundle de desarrollo y código de bibliotecas/rutas no visitadas son visibles en el diagnóstico, sin atribuir causalidad exclusiva a una ruta.

La mediana LCP móvil ronda 19.4–19.6 s en las tres páginas con el modelo de red/CPU elegido. El informe identifica el logo como elemento LCP en la muestra móvil y presenta descubrimiento tardío/imagen sobredimensionada como puntos de revisión. `render-blocking-insight` no identificó recursos bloqueantes en la muestra analizada; no se inventa ese problema por estar en la lista de objetivos. `diagnostics.csv` y `network-resources.csv` conservan auditorías y tamaños disponibles.

Las puntuaciones de accesibilidad y SEO no acreditan conformidad WCAG ni eficacia de indexación real. Buenas prácticas 100 no certifica ausencia de vulnerabilidades; esta fase no repite ZAP o Trivy.

## Limitaciones, recomendaciones y conclusión

El servidor de desarrollo, el túnel, Windows, CPU y cachés afectan estos resultados. No representan producción ni son comparables directamente con otro sitio público. La emulación móvil no sustituye un dispositivo físico. La muestra de tres repeticiones describe variabilidad local; no estima una distribución poblacional.

Se recomienda revisar el empaquetado productivo, división de código, minificación y tamaño/carga de imágenes en un trabajo posterior autorizado. No se implementó ninguna optimización. La conclusión verificable es una diferencia sustancial desktop/móvil en este laboratorio y oportunidades concretas de transferencia y carga, con originales completos preservados.

## Evidencias y reproducción

Figuras `03-lighthouse-desktop.png`, `04-lighthouse-mobile.png`, `05-performance-diagnostic.png`; panel real en `02-devtools-blackbox.png`. Originales: `../lighthouse/<página>-<perfil>-rN/report.json` y `report.html`. `scripts/lighthouse_batch.mjs` usa el módulo oficial y chrome-launcher, sin Playwright. `package.json/package-lock.json` reproducen las dependencias QA; usar un RUN_ID nuevo en una repetición autorizada. No relanzar sobre los directorios existentes.

{scope_text}
''')

final_scan_rows=[[s['state'],s['violations'],s['passes'],s['incomplete'],s['inapplicable'],s['violation_nodes']] for s in ax['scans'] if s['used_for_final_analysis']]
report('QA_ACCESIBILIDAD_WCAG_REPORT.md',f'''# RandomFates — Accesibilidad WCAG 2.2

Corrida `{PUBLIC.name}`. Chrome real, axe-core **4.14.1**, revisión del evaluador mediante teclado, puntero, DOM, árbol AX y capturas. **No se declara conformidad WCAG completa** ni se afirma haber utilizado un lector de pantalla.

## Objetivo, marco y selección

Evaluar una muestra de tres páginas públicas y estados relevantes conforme a [WCAG 2.2 A/AA](https://www.w3.org/TR/WCAG22/), separando infracciones automatizadas, buenas prácticas e indicios manuales. Se ejecutaron tags disponibles `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` y `best-practice`; la herramienta no ofreció `wcag22a` como tag efectivo. Los tags anteriores se incluyen porque 2.2 comprende criterios previos. La selección de reglas no implica cobertura de todos los criterios de la norma.

## Procedimiento y preservación

Se generaron **10 JSON originales axe**. Cuatro scans iniciales se iniciaron durante animaciones de entrada y sus contrastes resultaron afectados por opacidad. Se conservaron íntegros. Se realizó un único control nuevo de esos cuatro estados después de `document.fonts.ready` y de terminar las animaciones finitas, **sin desactivar ni modificar animaciones o colores**. El análisis final utiliza esos cuatro controles estables y dos estados móviles ya estabilizados: seis estados.

No se suman las primeras cuatro observaciones al agregado final. La reducción de algunos nodos no se atribuye a una corrección del producto. `axe-scan-summary.csv` identifica `used_for_final_analysis`; los JSON conservan violations, passes, incomplete e inapplicable completos. Se inyectó axe solo en el navegador de evaluación, sin modificar archivos del frontend.

## Resultados automatizados

{table(['Estado','Violations','Passes','Incomplete','Inapplicable','Nodos en violations'],final_scan_rows)}

Se registraron **22 incidencias de regla**, **315 apariciones de elementos**, **179 resultados de regla passes**, **6 incomplete** y **365 inapplicable** en los seis estados finales. Estos conteos repiten componentes entre páginas/estados: no son 315 defectos únicos ni 179 casos funcionales aprobados. Incomplete permanece pendiente. Los seis tipos son button-name, color-contrast, nested-interactive, heading-order, landmark-one-main y region.

Las tres primeras reglas tienen relación WCAG en sus tags. Heading-order, landmark-one-main y region son **best-practice** en estos resultados; no se convierten automáticamente en incumplimientos WCAG. Las tablas `axe-classifications.csv` y `axe-affected-elements.csv` incluyen clasificación, impacto, selectores, HTML, comprobaciones, tags y enlace oficial Deque por regla. Incluyen también los originales iniciales, distinguidos por estado.

## Hallazgos e impacto

{table(['ID','Observación','Clasificación'],[[f['ID'],f['Hallazgo'],f['Tipo']] for f in findings])}

El menú móvil tiene rol button con **nombre vacío**, sin aria-label/title, y no expone aria-expanded/aria-controls en la muestra. axe lo clasifica critical; el árbol AX y el tooltip real de DevTools corroboran el nombre vacío. Esto no significa que el botón sea inoperable: abrió/cerró por teclado. Prioridad alta por orientación de tecnología asistiva.

En contraste estable se observaron, por ejemplo, **2.27:1** en el texto cian de Inicio sobre fondo claro, **3.68:1** en Inicia sesión de Registro sobre blanco y **1.8:1** en Hablar con soporte de Contacto. El umbral aplicable a esos textos normales es 4.5:1. Los resultados de fondos complejos/gradientes que quedan incomplete requieren revisión; no se aprueban por omisión. El control de Contacto se capturó en estado estable.

Contacto contiene un enlace Conocer plataforma dentro de un button; la estructura interactiva anidada se conserva en el JSON. Registro/Contacto tienen etiquetas visibles sin asociación label/input: el AX utiliza placeholders como nombres, por lo que **no se afirma que todos esos campos carezcan de nombre** ni se inventa un fallo axe `label`. La correspondencia con la etiqueta visible y su asociación deben revisarse (1.3.1/2.5.3).

El error de registro tiene texto visible, sin role/aria-live ni enlace mediante aria-describedby; el foco permaneció en el botón. required y aria-invalid no reflejan el error. Es evidencia programática y candidata a revisión de 3.3.1/3.3.2/4.1.3 según aplicabilidad, sin afirmar que se escuchó o no un anuncio con lector. Contacto declara `lang=en` mientras presenta contenido predominantemente español: observación manual de 3.1.1 que el chequeo automatizado de presencia de lang no resuelve.

## Comprobaciones manuales efectuadas

Se registraron once comprobaciones en `manual-final.csv/json`, con evidencia y estados OBSERVED, ISSUE, REVIEW_REQUIRED o NOT_EXECUTED. Tab recorrió una muestra del inicio con indicadores :focus-visible y outline del navegador; no se observó trampa en ese recorrido limitado. En móvil se alcanzó el menú con Tab y se operó con Enter/Space. Se comprobaron nombre/estado ARIA, etiquetas, mensaje y estructura AX.

Chrome se amplió realmente al **200 %** mediante Ctrl+0 y cinco incrementos: DPR pasó de 1 a 2 y el viewport de 1920 a 960 CSS px. En Registro no se observó desbordamiento horizontal global en esa medición. Contacto se revisó a **320 CSS px**, con scrollWidth=320 y campos dentro del ancho. La captura superior no demuestra toda la página: no se declara conformidad universal de reflow ni ausencia de contenido perdido en todos los componentes.

Encabezados, alternativas de imágenes y contraste se inventariaron; la pertinencia de todos los alt, orden completo de foco y contraste de todos los estados no se dio por resuelta. **Lector de pantalla: NOT_EXECUTED**. El árbol AX no lo sustituye. Los controles deshabilitados dinámicos que requieren envíos válidos no se activaron; los formularios no se enviaron a servicios.

## Limitaciones, recomendaciones y conclusión

Una auditoría automatizada no acredita WCAG completa; los passes son resultados de reglas aplicables, no un porcentaje de conformidad. No hubo participantes con discapacidad ni pruebas de tecnologías asistivas. Las animaciones generaron observaciones iniciales que se separaron explícitamente. La comparación de Lighthouse usa otra integración/axe 4.14.0 y estados/emulación distintos; sus puntuaciones no deben confundirse con los conteos del axe separado.

Priorizar nombre/estado del menú, combinaciones de contraste y controles anidados. Después revisar idioma, etiquetas y comunicación de errores, y validar con tecnología asistiva y tareas representativas bajo otro alcance. No se implementó ninguna corrección. La muestra presenta barreras técnicas verificables y puntos pendientes; no autoriza declarar conformidad ni incumplimiento exhaustivo de toda la norma.

Evidencias: `../accessibility/`, figuras 06–11 y 14–17 e índice de capturas. El sidebar Accessibility y el tooltip son de DevTools real; el tooltip muestra el nodo del menú, mientras la selección del sidebar puede permanecer en el body. No se reconstruyó la interfaz para simular una selección distinta. `technical-log.json` conserva incidencias de espera, selector y teclas de los auxiliares, separadas de hallazgos del producto.
''')

report('QA_USABILIDAD_HEURISTICA_REPORT.md',f'''# RandomFates — Evaluación heurística de usabilidad

Corrida `{PUBLIC.name}`. Revisión experta acotada de Inicio, Registro y Contacto, con cuatro tareas y las [diez heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) como marco. **No hubo participantes humanos, encuestas ni estudio de satisfacción.** No se calcula SUS, tasa de éxito poblacional o índice global de usabilidad.

## Objetivo y metodología

Examinar claridad de recorridos, prevención/recuperación, feedback y ayuda de la interfaz real sin repetir la batería funcional cerrada. Se navegaron páginas y menú compacto y se inspeccionó el feedback vacío del registro desde la perspectiva de comprensión y asociación, no para presentar otra ejecución Selenium/Playwright. Los recorridos usan Chrome 158 y herramientas de instrumentación; no se atribuyen percepciones humanas al sistema de evaluación.

Se registró la acción observada, problema concreto, evidencia, consecuencia probable, alcance y severidad razonada. La escala de severidad utilizada es ordinal de 0–4 como juicio del evaluador; no es una puntuación del producto ni una medida obtenida con usuarios. No se crearon problemas para completar las diez categorías.

## Pantallas y tareas

{table(['Tarea','Recorrido','Interacciones registradas','Tiempo disponible'],[['TASK-01','Inicio → Registro',1,'No persistido; no se inventa'],['TASK-02','Registro → mensaje vacío',1,'No persistido; no se inventa'],['TASK-03','Menú móvil → Contacto',2,'24 ms instrumentados, sin preparación/Tab previos'],['TASK-04','Pie Inicio → Soporte',1,'9 ms lectura inmediata; observación adicional separada de 3086 ms']])}

Los tiempos instrumentados son ejecución de comandos/condiciones del evaluador, no tiempo de comprensión o realización humana. Los dos primeros tiempos se perdieron al detenerse un auxiliar; se conserva la evidencia de ruta/mensaje sin fabricar duración. TASK-03 cuenta Enter y clic; la preparación de viewport y Tab figura aparte. No se interpretan esos números como eficiencia de usuarios reales. No se registraron acciones innecesarias de participantes porque no los hubo.

## Revisión de las diez heurísticas

{table(['Heurística','Evaluación acotada'],[[r['Heuristica'],r['Evaluacion']] for r in heuristics])}

## Hallazgos y priorización

{table(['ID','Problema observado','Severidad razonada'],[[x['ID'],x['Problema'],x['Severidad']] for x in ux])}

**UX-01.** El control Soporte del pie recibió un clic real. Durante **3086 ms** no cambió la URL, el texto visible ni el número de diálogos en la página observada. La ausencia de feedback puede dejar incertidumbre sobre el resultado de la acción. Se limita a una página, una acción y ese intervalo; no prueba falta de implementación ni descarta una ventana no instrumentada. La observación original inmediata de 9 ms también se conserva, pero la valoración se apoya en el intervalo ampliado. No se ejecutó envío de contacto o un proveedor externo para probar ayuda.

**UX-02.** Registro presenta tres campos y un mensaje claro después del intento vacío; antes del intento no se observó indicación programática de obligatoriedad ni una instrucción explícita de todos los campos obligatorios. El error no está asociado por campo. El feedback visual ayuda a recuperarse, por lo que la severidad se considera recuperable y no bloqueo del recorrido. El posible coste de un intento adicional es una hipótesis razonada, no tasa de error medida.

La interacción anidada de Contacto y la ausencia de nombre del menú se tratan en el informe de accesibilidad, sin duplicarlas artificialmente como múltiples hallazgos de usabilidad. La página inicial extensa fue observada, pero no se declara carga cognitiva o frustración sin evidencia. Las etiquetas en español y el menú que abre/cierra son observaciones favorables de esta muestra, sin asignar una nota universal.

## Recomendaciones y límites

Revisar la correspondencia entre controles de ayuda y feedback/destinos previstos. Explicitar requisitos del formulario antes del intento y vincular mensajes a controles. Validar propuestas con participantes representativos y tecnología asistiva bajo un alcance posterior autorizado; no se realizaron esas pruebas ahora ni se inicia otra fase.

No se investigaron flujos autenticados, pagos, operaciones de negocio, atajos de expertos, aprendizaje longitudinal o satisfacción. La emulación móvil no equivale a teléfono físico. Se mantuvieron datos y contenido reales; no se modificó la interfaz para mejorar la evaluación.

## Conclusiones y evidencias

Se documentan dos observaciones heurísticas concretas y valoraciones acotadas de las diez heurísticas. Son juicios expertos basados en acciones reproducibles y evidencia, no dificultades confirmadas por usuarios. El contraste y los nombres accesibles se analizan técnicamente por separado. No existe un porcentaje global arbitrario de calidad o usabilidad.

Matriz: `../usability/findings.csv`. Evaluación completa: `heuristic-evaluation.csv`. Tareas: `tasks.csv/json`. Evidencias: `support-three-second-observation.json` y figuras 08, 09, 12 y 13. `scripts/` registra los procedimientos y `technical-log.json` los problemas del auxiliar. Los resultados funcionales anteriores permanecen cerrados y no se reetiquetaron.
''')

report('QA_CALIDAD_WEB_RESUMEN.md',f'''# RandomFates — Resumen de calidad web

**ESTADO: CALIDAD WEB COMPLETADA.** Corrida `{PUBLIC.name}`; 29/11/2026, America/Lima. Tres dimensiones evaluadas con resultados reales, sin mezclar puntuaciones de carga, barreras técnicas y juicios heurísticos.

## Lighthouse

**18 corridas**, tres repeticiones por combinación de Inicio/Registro/Contacto y desktop/mobile. Cero errores de auditoría y **18 JSON + 18 HTML nativos** preservados. Lighthouse de medición 13.6.0, DevTools integrado 13.5.0, Chrome 158.0.8127.88, Node 22.23.2.

{scores}

{metrics}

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

Entrega Windows: `QA-BB/evidencias/quality/web-quality/{PUBLIC.name}/`.

Entrega KDE neon: `~/lab/randomfates/reports/quality/web-quality/{PUBLIC.name}/`.

La copia saneada se verifica con manifiesto SHA-256 y `manifests/transfer-verification.json`; los originales privados y perfiles se mantienen restringidos fuera de OneDrive. Los JSON/HTML publicables son salidas nativas sin alteración de puntuaciones. No se generaron capturas artificiales.

{scope_text}

No se ejecutaron suites anteriores, escaneos de seguridad, herramientas de carga, pagos o sorteos. Se mantuvieron los errores de auxiliares y las observaciones iniciales, separándolos de hallazgos del producto. Las únicas instalaciones fueron dependencias QA fuera de los repositorios. No se inicia otra fase.
''')
write('evaluation-summary.json',{'runId':PUBLIC.name,'status':'CALIDAD WEB COMPLETADA','lighthouse_runs':18,'lighthouse_native_json':18,'lighthouse_native_html':18,'lighthouse_audit_failures':0,'axe_original_json':10,'axe_final_states':6,'axe_final_counts':ax['final_counts_by_classification'],'axe_unique_rules':ax['unique_violated_rules'],'axe_element_instances':315,'manual_checks':11,'heuristics_reviewed':10,'heuristic_findings':2,'tasks':4,'public_png':17,'reports':4,'field_data':False,'screen_reader_used':False,'human_participants':0,'new_product_changes':False,'prior_suites_repeated':False})
print(json.dumps({'reports_created':4,'accessibility_findings':len(findings),'heuristic_findings':len(ux),'manual_checks':len(manual),'final_states':len(ax['final_states'])},ensure_ascii=True))
