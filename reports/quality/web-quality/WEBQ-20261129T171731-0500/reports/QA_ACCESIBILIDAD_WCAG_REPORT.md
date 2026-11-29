# RandomFates — Accesibilidad WCAG 2.2

Corrida `WEBQ-20261129T171731-0500`. Chrome real, axe-core **4.14.1**, revisión del evaluador mediante teclado, puntero, DOM, árbol AX y capturas. **No se declara conformidad WCAG completa** ni se afirma haber utilizado un lector de pantalla.

## Objetivo, marco y selección

Evaluar una muestra de tres páginas públicas y estados relevantes conforme a [WCAG 2.2 A/AA](https://www.w3.org/TR/WCAG22/), separando infracciones automatizadas, buenas prácticas e indicios manuales. Se ejecutaron tags disponibles `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` y `best-practice`; la herramienta no ofreció `wcag22a` como tag efectivo. Los tags anteriores se incluyen porque 2.2 comprende criterios previos. La selección de reglas no implica cobertura de todos los criterios de la norma.

## Procedimiento y preservación

Se generaron **10 JSON originales axe**. Cuatro scans iniciales se iniciaron durante animaciones de entrada y sus contrastes resultaron afectados por opacidad. Se conservaron íntegros. Se realizó un único control nuevo de esos cuatro estados después de `document.fonts.ready` y de terminar las animaciones finitas, **sin desactivar ni modificar animaciones o colores**. El análisis final utiliza esos cuatro controles estables y dos estados móviles ya estabilizados: seis estados.

No se suman las primeras cuatro observaciones al agregado final. La reducción de algunos nodos no se atribuye a una corrección del producto. `axe-scan-summary.csv` identifica `used_for_final_analysis`; los JSON conservan violations, passes, incomplete e inapplicable completos. Se inyectó axe solo en el navegador de evaluación, sin modificar archivos del frontend.

## Resultados automatizados

| Estado | Violations | Passes | Incomplete | Inapplicable | Nodos en violations |
|---|---|---|---|---|---|
| contact-320 | 5 | 28 | 1 | 63 | 32 |
| contact-desktop-settled | 4 | 33 | 1 | 58 | 31 |
| home-desktop-settled | 3 | 31 | 1 | 60 | 106 |
| home-mobile-menu | 4 | 31 | 1 | 60 | 107 |
| register-desktop-settled | 3 | 28 | 1 | 62 | 19 |
| register-error-settled | 3 | 28 | 1 | 62 | 20 |


Se registraron **22 incidencias de regla**, **315 apariciones de elementos**, **179 resultados de regla passes**, **6 incomplete** y **365 inapplicable** en los seis estados finales. Estos conteos repiten componentes entre páginas/estados: no son 315 defectos únicos ni 179 casos funcionales aprobados. Incomplete permanece pendiente. Los seis tipos son button-name, color-contrast, nested-interactive, heading-order, landmark-one-main y region.

Las tres primeras reglas tienen relación WCAG en sus tags. Heading-order, landmark-one-main y region son **best-practice** en estos resultados; no se convierten automáticamente en incumplimientos WCAG. Las tablas `axe-classifications.csv` y `axe-affected-elements.csv` incluyen clasificación, impacto, selectores, HTML, comprobaciones, tags y enlace oficial Deque por regla. Incluyen también los originales iniciales, distinguidos por estado.

## Hallazgos e impacto

| ID | Observación | Clasificación |
|---|---|---|
| A11Y-01 | Botón de menú sin nombre accesible ni estado expandido | WCAG: evidencia automatizada y AX corroborada |
| A11Y-02 | Contraste insuficiente en muestras de texto y controles | WCAG: muestras estables corroboradas; otros fondos complejos inconclusos |
| A11Y-03 | Enlace Conocer plataforma dentro de un button | WCAG: estructura interactiva anidada observada |
| A11Y-04 | Etiquetas visibles no asociadas; nombres accesibles provienen de placeholders | Observación manual; no corresponde a una violación label detectada por axe |
| A11Y-05 | Mensaje visible sin role/aria-live ni asociación a campos; required/aria-invalid no reflejan la validación | Observación manual programática, sin ensayo de anuncios con lector |
| A11Y-06 | Falta de landmark main y saltos de encabezado; contenido fuera de regiones | best-practice de axe |
| A11Y-07 | Idioma declarado en frente a contenido principal español | Observación manual corroborada en DOM y texto |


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
