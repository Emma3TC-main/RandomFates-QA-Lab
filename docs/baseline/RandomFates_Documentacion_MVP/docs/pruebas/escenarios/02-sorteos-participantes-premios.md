# Escenario 02 Sorteos participantes y premios

## RAF-01 Crear y consultar sorteo

- **Objetivo/funcionalidad:** gestión de sorteos.
- **Precondiciones:** usuario autenticado con capacidad disponible.
- **Datos:** título de 3-150 caracteres, tipo válido y configuración segura.
- **Procedimiento:** 1) Abra `/raffles`. 2) Cree el sorteo. 3) Registre el ID. 4) Liste y consulte el detalle. 5) Verifique propietario, `DRAFT`, conteos cero y configuración.
- **Resultado esperado:** sorteo persistido en `DRAFT`; usuario no admin solo ve los propios.
- **Aprobación/evidencia:** response de alta y detalle/lista coherentes.
- **Resultado obtenido:** Pendiente de ejecución.

## RAF-02 Validaciones y límites de creación

- **Objetivo/funcionalidad:** esquema y entitlement Free.
- **Precondiciones:** cuenta Free y tres sorteos no eliminados para el límite.
- **Datos:** título corto/largo, tipo inválido y cuarto sorteo válido.
- **Procedimiento:** 1) Envíe cada dato inválido. 2) Registre error de campo. 3) Intente crear el cuarto sorteo. 4) Confirme que no se persiste.
- **Resultado esperado:** datos inválidos son rechazados; el cuarto sorteo Free recibe 403.
- **Aprobación/evidencia:** responses y listado final con máximo tres.
- **Resultado obtenido:** Pendiente de ejecución.

## RAF-03 Editar, publicar, cancelar y eliminar

- **Objetivo/funcionalidad:** transiciones de sorteo.
- **Precondiciones:** sorteos separados en `DRAFT`, `ACTIVE` y `FINISHED`.
- **Datos:** cambios de título/visibilidad.
- **Procedimiento:** 1) Edite DRAFT. 2) Intente publicar sin participantes/premios. 3) Agregue ambos y publique. 4) Edite ACTIVE. 5) Cancele un sorteo no finalizado. 6) Intente editar/publicar/cancelar/eliminar uno FINISHED. 7) Elimine lógicamente otro no finalizado.
- **Resultado esperado:** DRAFT/ACTIVE se editan; publicación incompleta falla; publicado queda ACTIVE/público; FINISHED bloquea operaciones indicadas; borrado lógico desaparece de listas.
- **Aprobación/evidencia:** secuencia de estados y responses.
- **Resultado obtenido:** Pendiente de ejecución.

## RAF-04 Vista pública

- **Objetivo/funcionalidad:** enlace público sin filtrar datos sensibles.
- **Precondiciones:** sorteo publicado con token y sorteo privado.
- **Datos:** token público válido, inválido y de sorteo privado.
- **Procedimiento:** 1) Consulte `/public/raffles/:token` válido sin JWT. 2) Repita con inválido. 3) Intente con sorteo privado. 4) Revise campos devueltos.
- **Resultado esperado:** el válido devuelve título, descripción, tipo, estado, premios y conteo; los demás, 404; no devuelve participantes ni propietario.
- **Aprobación/evidencia:** bodies sanitizados.
- **Resultado obtenido:** Pendiente de ejecución.

## PAR-01 Alta manual y duplicado

- **Objetivo/funcionalidad:** participantes manuales y unicidad.
- **Precondiciones:** sorteo modificable y usuario propietario.
- **Datos:** nombre, identificador mixto y correo válido; luego el mismo identificador.
- **Procedimiento:** 1) Cree participante. 2) Confirme identificador en mayúsculas. 3) Repita con igual identificador. 4) Liste participantes.
- **Resultado esperado:** primer registro exitoso; duplicado rechazado; solo uno activo.
- **Aprobación/evidencia:** alta, error y listado.
- **Resultado obtenido:** Pendiente de ejecución.

## PAR-02 Validación y búsqueda

- **Objetivo/funcionalidad:** campos obligatorios, correo y paginación/búsqueda.
- **Precondiciones:** sorteo modificable con datos conocidos.
- **Datos:** nombre menor a 2, identificador vacío, correo inválido; búsquedas por nombre/ID/correo.
- **Procedimiento:** 1) Envíe cada registro inválido. 2) Liste con `page`, `limit` y `search`. 3) Compare total e items.
- **Resultado esperado:** entradas inválidas no se persisten; búsqueda insensible a mayúsculas encuentra coincidencias; límites válidos.
- **Aprobación/evidencia:** errores por campo y respuestas de paginación.
- **Resultado obtenido:** Pendiente de ejecución.

## PAR-03 Lote CSV lógico y duplicados

- **Objetivo/funcionalidad:** validación/limpieza de lote.
- **Precondiciones:** cuenta Premium; sorteo modificable.
- **Datos:** lote válido; lote con ID duplicado interno; lote con ID ya existente; más del límite del plan.
- **Procedimiento:** 1) Importe el lote válido desde la UI. 2) Registre `ImportJob`. 3) Repita con cada variante inválida. 4) Liste participantes después de cada intento.
- **Resultado esperado:** válido crea todos y job `COMPLETED`; duplicados y exceso rechazan el lote sin altas parciales.
- **Aprobación/evidencia:** job, responses y conteos antes/después.
- **Resultado obtenido:** Pendiente de ejecución.

## PAR-04 Restricciones por plan y estado

- **Objetivo/funcionalidad:** entitlements y bloqueo de cambios.
- **Precondiciones:** cuenta Free; sorteos ACTIVE/FINISHED/CANCELLED; ejecución activa preparada de forma controlada.
- **Datos:** carga CSV y alta que exceda 25 participantes.
- **Procedimiento:** 1) En Free intente CSV. 2) Intente superar 25. 3) Intente alta/eliminación en FINISHED y CANCELLED. 4) Intente modificar durante ejecución activa.
- **Resultado esperado:** todas las operaciones no permitidas reciben 403/409 y no alteran datos.
- **Aprobación/evidencia:** responses y conteos estables.
- **Resultado obtenido:** Pendiente de ejecución.

## PRI-01 Crear listar y eliminar premio

- **Objetivo/funcionalidad:** premios.
- **Precondiciones:** sorteo modificable.
- **Datos:** nombre válido, descripción y cantidad 1-100.
- **Procedimiento:** 1) Cree premio. 2) Liste. 3) Elimine. 4) Liste nuevamente. 5) Repita con cantidad 0/101 y nombre corto.
- **Resultado esperado:** ciclo válido funciona; datos inválidos fallan; premio eliminado desaparece.
- **Aprobación/evidencia:** responses y listados.
- **Resultado obtenido:** Pendiente de ejecución.

## PRI-02 Restricciones de premios y edición ausente

- **Objetivo/funcionalidad:** estados y alcance real.
- **Precondiciones:** sorteos FINISHED/CANCELLED y premio existente.
- **Datos:** alta/eliminación; intento de actualización.
- **Procedimiento:** 1) Intente alta/eliminación en estados finales. 2) Revise rutas disponibles para edición. 3) No invente PATCH. 4) Registre la brecha frente a “CRUD completo”.
- **Resultado esperado:** cambios bloqueados; edición queda N/A porque no existe ruta.
- **Aprobación/evidencia:** responses e inventario de rutas.
- **Resultado obtenido:** Pendiente de ejecución.

