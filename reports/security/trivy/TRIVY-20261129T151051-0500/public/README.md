# Trivy — ejecución y evidencias RandomFates

Corrida independiente: **TRIVY-20261129T151051-0500**. Fecha: 29 de noviembre de 2026. Trivy oficial **0.76.2**, instalado solo en el usuario de KDE neon y verificado mediante SHA-256 del release.

Abrir [QA_SEGURIDAD_TRIVY_REPORT.md](QA_SEGURIDAD_TRIVY_REPORT.md) para el informe completo, [index.html](index.html) para el panel académico derivado y [CAPTURAS_INDICE.md](CAPTURAS_INDICE.md) para las ocho capturas reales de Chrome y sus pies académicos. Los cinco reportes HTML generados con la plantilla oficial de Trivy están en `native-html/`.

| Alcance | CRITICAL | HIGH | MEDIUM | LOW | Total |
|---|---:|---:|---:|---:|---:|
| Backend producción | 1 | 13 | 42 | 5 | 61 |
| Backend producción + desarrollo | 1 | 18 | 47 | 5 | 71 |
| Frontend producción según lock | 3 | 60 | 50 | 15 | 128 |
| Frontend producción + desarrollo | 3 | 60 | 50 | 15 | 128 |

Los totales son ocurrencias de advisory asociado a paquete/versión, no CVE únicas ni explotaciones demostradas. No sumar alcances solapados. Los cuatro análisis terminaron con salida 0 porque se configuró `--exit-code 0`; eso no es un PASS de seguridad. El CSV tiene 388 filas para preservar la trazabilidad de los cuatro alcances.

Dockerfile frontend: **25 controles exitosos, 2 incumplimientos** (HIGH por USER y LOW por HEALTHCHECK). Compose blackbox: **no evaluado por tipo no reconocido**, aunque se suministró como entrada. El fallo inicial de flag `--no-progress` en el subcomando config y la repetición compatible están registrados; no se repitieron los cuatro análisis principales.

La igualdad frontend se explica por herramientas compartidas alcanzables desde `react-scripts`, que figura en dependencies. El Dockerfile utiliza builder Node y entrega build mediante nginx: no se infiere que todas las dependencias vulnerables estén en el navegador ni se escaneó una imagen. Se conserva la discrepancia CRITICAL de Trivy frente a HIGH del mantenedor para shell-quote.

`commands.json`, `tool/`, `logs/`, `json/`, `severity-summary.json`, `configuration-summary.json`, `dependency-classification.json` y `TRIVY_HALLAZGOS_CONSOLIDADOS.csv` contienen los datos técnicos. `TRANSFER_SHA256.json` registra el snapshot saneado transferido inicialmente por SCP; `SHA256SUMS.txt` es el manifiesto de la entrega final. `RAW_JSON_SHA256.json` identifica los JSON originales preservados remotamente en `results/`; las copias locales en `json/` están saneadas y no se presentan como byte a byte idénticas a los originales.

Las ocho imágenes, de **1920 × 1048**, proceden de la ventana Chrome **PID 21656, HWND 67452**. Muestran HTML reales derivados de JSON, con esa procedencia señalada en pantalla; no se presenta una interfaz simulada de Trivy. No se editaron sus píxeles. El perfil temporal del navegador y los archivos de visualización estaban bajo LOCALAPPDATA con ACL restringida y se retiran al terminar; las copias archivadas están revisadas.

Rutas:

- Remota canónica: `~/lab/randomfates/reports/security/trivy/TRIVY-20261129T151051-0500/`.
- Entrega remota saneada: `public/` dentro de esa corrida.
- Local: `QA-BB/evidencias/security/trivy/TRIVY-20261129T151051-0500/`.

No se realizaron peticiones a la API, reinicios, cambios de bases de datos, instalación npm, actualizaciones o remediaciones. No se repitieron campañas anteriores. Los repositorios remotos se compararon antes/después: commits, ramas, estado limpio y hashes de todos los archivos tracked sin cambios. La colección Bruno, matriz, evidencias CLI/GUI y restantes archivos locales históricos también se conservaron. No hubo commits ni push.

## Limitación final de limpieza local

Chrome PID 21656 se cerró. Windows denegó retirar un archivo LOCK del perfil temporal incluso con la aplicación cerrada; la inspección de Restart Manager no identificó un proceso que lo retuviera. La eliminación del directorio temporal quedó parcial y se registra en `cleanup.json`. Ese directorio estuvo restringido por ACL y solo contenía informes saneados y el perfil temporal; esta fase no recuperó ni usó credenciales, OTP, JWT o fixtures. No se cerraron procesos ajenos ni se prolongó la fase con cambios de permisos del sistema. Los informes y ocho PNG archivados permanecen válidos.
