-- Read-only PERF-02 integrity check. JTL timestamps are epoch milliseconds UTC.
-- Execution windows use executions.started_at and include +/- 10 seconds around each JTL.
-- Results without an execution/raffle ownership path cannot be attributed to perf users
-- because results has no user_id; huerfanos is NULL rather than an unscoped database count.
-- hashes_duplicados counts duplicate non-empty hash groups per corrida.
WITH
runs (
  corrida,
  ventana_inicio_utc,
  ventana_fin_utc,
  execute_ok_jtl,
  execute_fail_jtl
) AS (
  VALUES
    (
      'perf02-10h',
      TIMESTAMPTZ '2026-11-27T04:41:53.332Z',
      TIMESTAMPTZ '2026-11-27T04:42:26.517Z',
      30,
      0
    ),
    (
      'perf02-25h',
      TIMESTAMPTZ '2026-11-27T04:43:02.224Z',
      TIMESTAMPTZ '2026-11-27T04:43:42.408Z',
      75,
      0
    ),
    (
      'perf02-50h',
      TIMESTAMPTZ '2026-11-27T04:43:45.402Z',
      TIMESTAMPTZ '2026-11-27T04:44:47.016Z',
      150,
      0
    )
),
perf_users AS (
  SELECT u.id
  FROM users AS u
  WHERE u.email LIKE 'perf-%@example.test'
),
scoped_executions AS (
  SELECT
    runs.corrida,
    e.id AS execution_id,
    e.raffle_id,
    rf.user_id,
    e.status
  FROM runs
  JOIN executions AS e
    ON e.started_at >= runs.ventana_inicio_utc
   AND e.started_at <= runs.ventana_fin_utc
  JOIN raffles AS rf ON rf.id = e.raffle_id
  JOIN perf_users AS pu ON pu.id = rf.user_id
),
execution_counts AS (
  SELECT
    runs.corrida,
    COUNT(se.execution_id) FILTER (WHERE se.status = 'SUCCESS') AS success_bd,
    COUNT(se.execution_id) FILTER (WHERE se.status <> 'SUCCESS') AS otras_bd
  FROM runs
  LEFT JOIN scoped_executions AS se ON se.corrida = runs.corrida
  GROUP BY runs.corrida
),
success_without_result AS (
  SELECT
    se.corrida,
    COUNT(*) AS success_sin_resultado
  FROM scoped_executions AS se
  LEFT JOIN results AS r ON r.execution_id = se.execution_id
  WHERE se.status = 'SUCCESS'
    AND r.id IS NULL
  GROUP BY se.corrida
),
scoped_results AS (
  SELECT
    se.corrida,
    r.id AS result_id,
    r.verification_hash
  FROM scoped_executions AS se
  JOIN results AS r ON r.execution_id = se.execution_id
),
results_without_hash AS (
  SELECT
    corrida,
    COUNT(*) AS resultados_sin_hash
  FROM scoped_results
  WHERE NULLIF(BTRIM(verification_hash), '') IS NULL
  GROUP BY corrida
),
duplicate_hash_groups AS (
  SELECT
    corrida,
    verification_hash
  FROM scoped_results
  WHERE NULLIF(BTRIM(verification_hash), '') IS NOT NULL
  GROUP BY corrida, verification_hash
  HAVING COUNT(*) > 1
),
duplicate_hash_counts AS (
  SELECT
    corrida,
    COUNT(*) AS hashes_duplicados
  FROM duplicate_hash_groups
  GROUP BY corrida
),
multi_success_raffles AS (
  SELECT
    corrida,
    raffle_id
  FROM scoped_executions
  WHERE status = 'SUCCESS'
  GROUP BY corrida, raffle_id
  HAVING COUNT(*) > 1
),
multi_success_counts AS (
  SELECT
    corrida,
    COUNT(*) AS sorteos_con_mas_de_1_success
  FROM multi_success_raffles
  GROUP BY corrida
),
success_per_user AS (
  SELECT
    corrida,
    user_id,
    COUNT(*) AS success_count
  FROM scoped_executions
  WHERE status = 'SUCCESS'
  GROUP BY corrida, user_id
),
max_success_counts AS (
  SELECT
    corrida,
    MAX(success_count) AS max_success_por_usuario
  FROM success_per_user
  GROUP BY corrida
),
orphan_counts AS (
  SELECT
    corrida,
    NULL::bigint AS huerfanos
  FROM runs
)
SELECT
  runs.corrida,
  TO_CHAR(
    runs.ventana_inicio_utc AT TIME ZONE 'UTC',
    'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
  ) AS ventana_inicio_utc,
  TO_CHAR(
    runs.ventana_fin_utc AT TIME ZONE 'UTC',
    'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
  ) AS ventana_fin_utc,
  runs.execute_ok_jtl,
  runs.execute_fail_jtl,
  execution_counts.success_bd,
  execution_counts.otras_bd,
  COALESCE(success_without_result.success_sin_resultado, 0) AS success_sin_resultado,
  COALESCE(results_without_hash.resultados_sin_hash, 0) AS resultados_sin_hash,
  COALESCE(duplicate_hash_counts.hashes_duplicados, 0) AS hashes_duplicados,
  orphan_counts.huerfanos,
  COALESCE(multi_success_counts.sorteos_con_mas_de_1_success, 0)
    AS sorteos_con_mas_de_1_success,
  COALESCE(max_success_counts.max_success_por_usuario, 0) AS max_success_por_usuario,
  CASE
    WHEN orphan_counts.huerfanos IS NULL THEN NULL
    WHEN execution_counts.success_bd = runs.execute_ok_jtl
     AND runs.execute_fail_jtl = 0
     AND execution_counts.otras_bd = 0
     AND COALESCE(success_without_result.success_sin_resultado, 0) = 0
     AND COALESCE(results_without_hash.resultados_sin_hash, 0) = 0
     AND COALESCE(duplicate_hash_counts.hashes_duplicados, 0) = 0
     AND orphan_counts.huerfanos = 0
     AND COALESCE(multi_success_counts.sorteos_con_mas_de_1_success, 0) = 0
     AND COALESCE(max_success_counts.max_success_por_usuario, 0) <= 3
    THEN 'SI'
    ELSE 'NO'
  END AS coincide
FROM runs
JOIN execution_counts ON execution_counts.corrida = runs.corrida
LEFT JOIN success_without_result
  ON success_without_result.corrida = runs.corrida
LEFT JOIN results_without_hash
  ON results_without_hash.corrida = runs.corrida
LEFT JOIN duplicate_hash_counts
  ON duplicate_hash_counts.corrida = runs.corrida
JOIN orphan_counts ON orphan_counts.corrida = runs.corrida
LEFT JOIN multi_success_counts
  ON multi_success_counts.corrida = runs.corrida
LEFT JOIN max_success_counts
  ON max_success_counts.corrida = runs.corrida
ORDER BY runs.corrida;
