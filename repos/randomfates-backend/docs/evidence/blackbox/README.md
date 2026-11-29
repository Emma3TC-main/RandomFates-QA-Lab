# Evidencias pendientes

No se han ejecutado los casos y no se han creado capturas ni reportes. Todos permanecen **NOT_EXECUTED** en `../matriz-caja-negra.csv`.

Después de una ejecución autorizada, usar nombres como:

`BB-API-007_20261128T153000-0500_PASS_01.png`

La fecha/hora del nombre es solo un ejemplo de formato, no una ejecución realizada. Usar la hora real de Lima (UTC-05:00). Si una ejecución necesita varias capturas, incrementar el sufijo `01`, `02`, `03`.

Cada evidencia debe mostrar el ID de caso, método y endpoint, HTTP recibido y resultados de Assert/Tests. Si no caben en una sola captura, recoger varias. Incluir el JSON observable relevante con datos anonimizados. No mostrar Authorization resuelto, Secrets, tokens, contraseña ni datos personales reales.

En la matriz, localizar la fila por `id` y completar `estado`, `http_observado`, `resultado_observado`, `fecha_ejecucion`, `evidencia_recogida` e `incidencia` si corresponde. Las rutas son relativas a `QA-BB`, por ejemplo `evidencias/BB-API-007_<marca-real>_PASS_01.png`. Conservar vacíos los campos de resultados no obtenidos. No reemplazar los resultados esperados por los observados para conseguir PASS.

Para fallos funcionales: guardar el status inesperado, JSON saneado y Tests fallidos, y vincular la incidencia. Si la petición no se envía por falta de autorización, fixture o conectividad, documentar el bloqueo y conservar NOT_EXECUTED sin inventar respuesta HTTP.

Para BB-API-024: adjuntar evidencia previa del DRAFT, publicación y BB-API-025 con ACTIVE persistido. Registrar también el aislamiento QA autorizado y los identificadores de fixtures, sin credenciales. Para un reporte con varios IDs, consignar su ruta en cada fila correspondiente; revisar los datos antes de entregarlo. No se generan reportes a partir de respuestas ficticias.
