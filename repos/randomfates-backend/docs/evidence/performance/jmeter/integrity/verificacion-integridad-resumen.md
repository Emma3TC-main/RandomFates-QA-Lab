# Verificación de integridad PERF-02

Se compararon los `.jtl` de JMeter con PostgreSQL local (`randomfates_dev`) en
el contenedor `randomfates-postgres`. El SQL fue de solo lectura y filtró
usuarios por `email LIKE 'perf-%@example.test'`; las ejecuciones se acotaron
por `executions.started_at` a la ventana UTC de cada `.jtl`, ampliada 10
segundos antes y después.

## Resultados

| Corrida | Ventana inicio UTC | Ventana fin UTC | Execute OK JTL | Execute fail JTL | SUCCESS BD | Otros estados BD | SUCCESS sin resultado | Resultados sin hash | Grupos de hash duplicado | Huérfanos | Sorteos con >1 SUCCESS | Máx. SUCCESS por usuario | Coincide |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| perf02-10h | 2026-11-27T04:41:53.332Z | 2026-11-27T04:42:26.517Z | 30 | 0 | 30 | 0 | 0 | 0 | 0 |  | 0 | 3 |  |
| perf02-25h | 2026-11-27T04:43:02.224Z | 2026-11-27T04:43:42.408Z | 75 | 0 | 75 | 0 | 0 | 0 | 0 |  | 0 | 3 |  |
| perf02-50h | 2026-11-27T04:43:45.402Z | 2026-11-27T04:44:47.016Z | 150 | 0 | 150 | 0 | 0 | 0 | 0 |  | 0 | 3 |  |

El CSV descargable está en
[verificacion-integridad-resultado.csv](./verificacion-integridad-resultado.csv).
Las celdas vacías se dejaron sin valor porque no se pudieron verificar bajo el
alcance requerido; no representan cero ni un resultado negativo.

## Conclusiones

- JMeter registró 30, 75 y 150 muestras `Execute raffle` exitosas y 0 fallidas.
- PostgreSQL contiene exactamente 30, 75 y 150 ejecuciones `SUCCESS` en las
  respectivas ventanas; el conteo coincide con las muestras exitosas de JMeter.
- No se encontraron ejecuciones en otro estado, ejecuciones `SUCCESS` sin
  resultado, resultados sin hash, grupos de hash duplicado ni sorteos con más
  de una ejecución `SUCCESS` dentro del alcance consultado.
- El máximo fue de 3 ejecuciones `SUCCESS` por usuario en cada corrida.
- **Huérfanos no verificable por usuario/ventana:** `results` no tiene `user_id`.
  Si falta `execution_id` relacionado o el sorteo de esa ejecución, el esquema
  no permite demostrar que ese resultado pertenece a un usuario `perf-%` ni a
  una ventana basada en `executions.started_at`. Para respetar el filtro, no se
  consultaron huérfanos globales ni se asumió que su conteo fuera cero.
- Por esa limitación, `huerfanos` y `coincide` permanecen vacíos en el CSV.
  Los contadores medibles coinciden, pero no se puede confirmar el criterio
  completo de `coincide` sin poder medir el control de huérfanos bajo el alcance
  solicitado.

## Consultas ejecutadas

Se ejecutó una única sentencia `WITH ... SELECT` desde
[verificacion-integridad.sql](../verificacion-integridad.sql), mediante
`docker exec -i randomfates-postgres psql -U randomfates -d randomfates_dev`.
La sentencia define las tres ventanas, forma el conjunto de usuarios con el
filtro de email, selecciona ejecuciones por `started_at` y calcula:

1. Conteos de ejecuciones `SUCCESS` y de otros estados.
2. Ejecuciones exitosas sin resultado.
3. Resultados sin hash y grupos de hashes no vacíos duplicados.
4. Sorteos con más de una ejecución exitosa y máximo de éxitos por usuario.
5. `huerfanos` como `NULL`, porque no se pueden atribuir al grupo PERF-02 las
   filas que carecen de su relación de ejecución/sorteo.

No se ejecutaron sentencias de escritura ni consultas fuera del filtro de
usuarios y ventanas temporales descritos.
