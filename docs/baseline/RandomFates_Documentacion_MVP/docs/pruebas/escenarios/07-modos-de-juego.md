# Escenario 07 Modos de juego

Estos casos validan presentaciones visuales del mismo motor backend. Cada ejecución debe usar un sorteo de prueba independiente porque una ejecución exitosa deja el sorteo `FINISHED`.

## Cobertura estática de los tres modos

| Modo | Existencia y renderizado | Lógica/animación comprobable en código | Interacción | Integración backend |
| --- | --- | --- | --- | --- |
| Random | Ruta `/games/random-selection`, `RandomSelectionGame` y componentes `random/*` | Alterna nombres cada 100 ms y respeta duraciones de 2/3/5 s | Selector de duración y botón de ejecución; el botón de importación no tiene handler | La página proporciona `executionService.execute`; el ganador final se extrae de la respuesta |
| Roulette | Ruta `/games/roulette`, `RouletteGame` y componentes `roulette/*` | Congela la lista, calcula el segmento del ganador, agrega seis giros y usa 3/5/8 s | Selector de duración, inicio, overlay e historial; importación sin handler | Ejecuta por REST y orienta el giro al ganador retornado; ofrece enlace de verificación si existe hash |
| Slots | Ruta `/games/slots`, `SlotsGame` y componentes `slots/*` | Cambia tres iconos cada 120 ms, usa 3/4/6 s y termina en tres coronas tras obtener ganador | Selector de duración, inicio, resultado, overlay e historial; importación sin handler | Ejecuta por REST y muestra el ganador de la respuesta |

Los hooks contienen una alternativa local basada en `Math.random()` cuando no reciben `executeBackend`; las tres páginas implementadas sí proporcionan esa función cuando existe un sorteo cargado. Por ello, en el flujo normal documentado la animación puede usar valores temporales, pero el ganador definitivo procede del backend. La experiencia visual y los tiempos reales siguen **Pendientes de ejecución**.

## GAME-01 Selección del sorteo por tipo

- **Objetivo/funcionalidad:** cargar únicamente sorteos activos compatibles con cada página.
- **Precondiciones:** usuario autenticado; un sorteo `ACTIVE` de cada tipo con participantes; sus IDs son datos de prueba requeridos.
- **Datos:** rutas `/games/roulette`, `/games/random-selection` y `/games/slots`; query `raffleId` válido y otro cuyo tipo no corresponde.
- **Procedimiento:** 1) Abra cada ruta sin `raffleId` y observe el sorteo seleccionado. 2) Confirme que su tipo corresponde a `ROULETTE`, `RANDOM_PICKER` o `SLOT`. 3) Abra cada ruta con el ID compatible. 4) Repita con un ID de tipo distinto. 5) Registre si se muestra la vista del juego o el estado de error.
- **Resultado esperado:** sin ID se toma el primer sorteo `ACTIVE` del tipo esperado; con ID compatible se carga ese sorteo; con tipo incompatible no se renderiza el juego y se presenta el error generado por `useGameRaffle`.
- **Aprobación/evidencia:** captura por ruta y datos del sorteo consultado, ocultando información no necesaria.
- **Resultado obtenido:** Pendiente de ejecución.

## GAME-02 Selección aleatoria

- **Objetivo/funcionalidad:** validar renderización y comportamiento de `RANDOM_PICKER`.
- **Precondiciones:** sorteo `ACTIVE` tipo `RANDOM_PICKER`, con participantes y premio; capacidad de ejecución disponible.
- **Datos:** duración seleccionada entre las opciones implementadas de 2, 3 o 5 segundos; IDs concretos pendientes del dataset.
- **Procedimiento:** 1) Abra `/games/random-selection?raffleId=<ID_DE_PRUEBA>`. 2) Confirme cabecera, participante(s), control de duración, historial vacío y botón disponible. 3) Seleccione una duración. 4) Inicie. 5) Observe alternancia visual de nombres mientras espera el backend. 6) Espere la finalización. 7) Compare ganador visible, overlay, resultado backend e historial. 8) Registre el hash mostrado cuando exista.
- **Resultado esperado:** el control se bloquea durante la animación; el nombre final corresponde al ganador devuelto por el backend; resultado, overlay e historial muestran el mismo ganador; el sorteo deja de estar disponible tras finalizar.
- **Aprobación/evidencia:** captura inicial, durante la animación y final; response de ejecución sanitizado y comparación del ganador.
- **Resultado obtenido:** Pendiente de ejecución.

## GAME-03 Ruleta

- **Objetivo/funcionalidad:** validar renderización y comportamiento de `ROULETTE`.
- **Precondiciones:** sorteo `ACTIVE` tipo `ROULETTE`, con participantes y premio; capacidad disponible.
- **Datos:** duración seleccionada entre 3, 5 u 8 segundos; IDs pendientes del dataset.
- **Procedimiento:** 1) Abra `/games/roulette?raffleId=<ID_DE_PRUEBA>`. 2) Confirme segmentos/nombres, puntero, control e historial. 3) Inicie la ruleta. 4) Mientras espera la API, confirme la presentación de espera y que la lista visual usada durante el giro no cambia. 5) Espere el giro final. 6) Compare segmento resaltado, overlay, historial y ganador del backend. 7) Abra el enlace de comprobación si se muestra.
- **Resultado esperado:** el botón permanece deshabilitado durante el giro; la ruleta utiliza la lista congelada; finaliza en el participante indicado por el backend; overlay e historial coinciden; el hash enlaza al endpoint de verificación.
- **Aprobación/evidencia:** capturas por estado, response sanitizado y comparación de participante/hash.
- **Resultado obtenido:** Pendiente de ejecución.

## GAME-04 Slots

- **Objetivo/funcionalidad:** validar renderización y comportamiento de `SLOT`.
- **Precondiciones:** sorteo `ACTIVE` tipo `SLOT`, con participantes y premio; capacidad disponible.
- **Datos:** duración seleccionada entre 3, 4 o 6 segundos; IDs pendientes del dataset.
- **Procedimiento:** 1) Abra `/games/slots?raffleId=<ID_DE_PRUEBA>`. 2) Confirme tres carretes, control, participantes e historial. 3) Inicie. 4) Observe cambio visual de los carretes mientras se procesa la ejecución. 5) Espere el final. 6) Compare ganador mostrado, overlay, resultado backend e historial. 7) Compruebe el código de validación si aparece.
- **Resultado esperado:** el control se bloquea durante la animación; los carretes cambian y terminan en tres coronas; el ganador visible proviene del backend y coincide en resultado, overlay e historial.
- **Aprobación/evidencia:** capturas inicial/durante/final y response de ejecución sanitizado.
- **Resultado obtenido:** Pendiente de ejecución.

## GAME-05 Estados no ejecutables y error backend

- **Objetivo/funcionalidad:** validar bloqueo y recuperación visual común a los tres modos.
- **Precondiciones:** para cada tipo, un sorteo sin participantes o no `ACTIVE`; además, un ambiente donde el responsable pueda provocar un error controlado de API sin afectar producción.
- **Datos:** IDs del dataset; condición de error pendiente de confirmación por el equipo.
- **Procedimiento:** 1) Abra cada modo con sorteo no ejecutable. 2) Confirme advertencia y control deshabilitado. 3) En un sorteo ejecutable, provoque el error autorizado. 4) Inicie. 5) Observe que la animación se detiene, no aparece ganador ni se agrega historial. 6) Restaure el servicio y confirme que la pantalla permite recargar/reintentar con un dataset nuevo.
- **Resultado esperado:** ningún modo solicita una ejecución cuando `canExecute` es falso; ante error, sale del estado de animación, muestra el error y no inventa ganador.
- **Aprobación/evidencia:** captura de controles/advertencia y response de error sanitizado.
- **Resultado obtenido:** Pendiente de ejecución.

## GAME-06 Control visual de importación

- **Objetivo/funcionalidad:** registrar el comportamiento real del botón “Importar participantes” incluido en los tres controles de juego.
- **Precondiciones:** cualquiera de las tres páginas cargada.
- **Datos:** ninguno.
- **Procedimiento:** 1) Localice el botón en cada modo. 2) Actívelo con mouse y teclado. 3) Observe si abre archivo, navega o modifica datos. 4) Compare con la importación disponible en el panel de sorteos. 5) Registre la diferencia.
- **Resultado esperado:** en la versión recibida el botón se renderiza, pero no tiene `onClick` ni integración de importación en los tres componentes; no debe afirmarse que importa desde la página de juego. La carga efectiva se realiza desde el panel de sorteos.
- **Aprobación/evidencia:** capturas y referencia a los controles del modo; registrar incidencia funcional si el producto esperaba otra conducta.
- **Resultado obtenido:** Pendiente de ejecución.
