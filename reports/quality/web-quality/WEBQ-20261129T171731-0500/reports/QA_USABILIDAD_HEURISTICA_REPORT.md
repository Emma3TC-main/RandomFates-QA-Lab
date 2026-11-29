# RandomFates — Evaluación heurística de usabilidad

Corrida `WEBQ-20261129T171731-0500`. Revisión experta acotada de Inicio, Registro y Contacto, con cuatro tareas y las [diez heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) como marco. **No hubo participantes humanos, encuestas ni estudio de satisfacción.** No se calcula SUS, tasa de éxito poblacional o índice global de usabilidad.

## Objetivo y metodología

Examinar claridad de recorridos, prevención/recuperación, feedback y ayuda de la interfaz real sin repetir la batería funcional cerrada. Se navegaron páginas y menú compacto y se inspeccionó el feedback vacío del registro desde la perspectiva de comprensión y asociación, no para presentar otra ejecución Selenium/Playwright. Los recorridos usan Chrome 158 y herramientas de instrumentación; no se atribuyen percepciones humanas al sistema de evaluación.

Se registró la acción observada, problema concreto, evidencia, consecuencia probable, alcance y severidad razonada. La escala de severidad utilizada es ordinal de 0–4 como juicio del evaluador; no es una puntuación del producto ni una medida obtenida con usuarios. No se crearon problemas para completar las diez categorías.

## Pantallas y tareas

| Tarea | Recorrido | Interacciones registradas | Tiempo disponible |
|---|---|---|---|
| TASK-01 | Inicio → Registro | 1 | No persistido; no se inventa |
| TASK-02 | Registro → mensaje vacío | 1 | No persistido; no se inventa |
| TASK-03 | Menú móvil → Contacto | 2 | 24 ms instrumentados, sin preparación/Tab previos |
| TASK-04 | Pie Inicio → Soporte | 1 | 9 ms lectura inmediata; observación adicional separada de 3086 ms |


Los tiempos instrumentados son ejecución de comandos/condiciones del evaluador, no tiempo de comprensión o realización humana. Los dos primeros tiempos se perdieron al detenerse un auxiliar; se conserva la evidencia de ruta/mensaje sin fabricar duración. TASK-03 cuenta Enter y clic; la preparación de viewport y Tab figura aparte. No se interpretan esos números como eficiencia de usuarios reales. No se registraron acciones innecesarias de participantes porque no los hubo.

## Revisión de las diez heurísticas

| Heurística | Evaluación acotada |
|---|---|
| H1 Visibilidad del estado | UX-01: no feedback observado en Soporte; registro sí mostró feedback |
| H2 Lenguaje del usuario | Etiquetas visibles en español y rutas comprensibles en la muestra; sin hallazgo adicional |
| H3 Control y libertad | Menú abre/cierra y permite navegar; no se evaluaron procesos transaccionales |
| H4 Consistencia y estándares | Navegación compartida visible; interacción anidada tratada en A11Y-03, sin crear un hallazgo UX duplicado |
| H5 Prevención de errores | UX-02: requisitos del registro poco explícitos antes del intento |
| H6 Reconocimiento antes que recuerdo | Texto de enlaces y formulario disponible; sin problema adicional confirmado en las tareas |
| H7 Flexibilidad y eficiencia | Tab y menú compacto recorridos; no se evaluaron usuarios expertos ni atajos de negocio |
| H8 Diseño estético y minimalista | Página de inicio extensa observada; no se declara sobrecarga cognitiva sin evidencia de usuarios |
| H9 Reconocimiento y recuperación de errores | Mensaje visual claro; asociación por campo limitada, UX-02/A11Y-05 |
| H10 Ayuda y documentación | UX-01: la ayuda del pie no mostró respuesta durante observación; no se probó envío de contacto |


## Hallazgos y priorización

| ID | Problema observado | Severidad razonada |
|---|---|---|
| UX-01 | Sin cambio de URL, texto visible o diálogo en esa ventana de observación | 2/4, problema menor-moderado de orientación: no impide navegación general |
| UX-02 | La obligatoriedad no aparece marcada antes del intento y el mensaje no se asocia a cada control | 2/4: recuperable con el mensaje, con riesgo adicional para tecnología asistiva |


**UX-01.** El control Soporte del pie recibió un clic real. Durante **3086 ms** no cambió la URL, el texto visible ni el número de diálogos en la página observada. La ausencia de feedback puede dejar incertidumbre sobre el resultado de la acción. Se limita a una página, una acción y ese intervalo; no prueba falta de implementación ni descarta una ventana no instrumentada. La observación original inmediata de 9 ms también se conserva, pero la valoración se apoya en el intervalo ampliado. No se ejecutó envío de contacto o un proveedor externo para probar ayuda.

**UX-02.** Registro presenta tres campos y un mensaje claro después del intento vacío; antes del intento no se observó indicación programática de obligatoriedad ni una instrucción explícita de todos los campos obligatorios. El error no está asociado por campo. El feedback visual ayuda a recuperarse, por lo que la severidad se considera recuperable y no bloqueo del recorrido. El posible coste de un intento adicional es una hipótesis razonada, no tasa de error medida.

La interacción anidada de Contacto y la ausencia de nombre del menú se tratan en el informe de accesibilidad, sin duplicarlas artificialmente como múltiples hallazgos de usabilidad. La página inicial extensa fue observada, pero no se declara carga cognitiva o frustración sin evidencia. Las etiquetas en español y el menú que abre/cierra son observaciones favorables de esta muestra, sin asignar una nota universal.

## Recomendaciones y límites

Revisar la correspondencia entre controles de ayuda y feedback/destinos previstos. Explicitar requisitos del formulario antes del intento y vincular mensajes a controles. Validar propuestas con participantes representativos y tecnología asistiva bajo un alcance posterior autorizado; no se realizaron esas pruebas ahora ni se inicia otra fase.

No se investigaron flujos autenticados, pagos, operaciones de negocio, atajos de expertos, aprendizaje longitudinal o satisfacción. La emulación móvil no equivale a teléfono físico. Se mantuvieron datos y contenido reales; no se modificó la interfaz para mejorar la evaluación.

## Conclusiones y evidencias

Se documentan dos observaciones heurísticas concretas y valoraciones acotadas de las diez heurísticas. Son juicios expertos basados en acciones reproducibles y evidencia, no dificultades confirmadas por usuarios. El contraste y los nombres accesibles se analizan técnicamente por separado. No existe un porcentaje global arbitrario de calidad o usabilidad.

Matriz: `../usability/findings.csv`. Evaluación completa: `heuristic-evaluation.csv`. Tareas: `tasks.csv/json`. Evidencias: `support-three-second-observation.json` y figuras 08, 09, 12 y 13. `scripts/` registra los procedimientos y `technical-log.json` los problemas del auxiliar. Los resultados funcionales anteriores permanecen cerrados y no se reetiquetaron.
