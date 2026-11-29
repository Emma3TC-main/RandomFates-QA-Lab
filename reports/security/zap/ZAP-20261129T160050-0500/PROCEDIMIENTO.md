# Procedimiento ejecutado — ZAP complementario

Run: `ZAP-20261129T160050-0500`. Todas las interacciones de aplicación fueron anónimas y de lectura. Los comandos de control usaron la clave solo en memoria y cabecera privada; no copiar `config.xml` ni la sesión a la entrega.

1. Identificar `javaw.exe`/ZAP, sus ventanas y puertos mediante Get-CimInstance, Get-Process y Get-NetTCPConnection. La instancia previa quedó intacta.
2. Crear directorio QA con ACL privada, inventariar hashes locales y sesiones anteriores. `snapshot_scope.py before` registró identidad de repositorios y configuración Blackbox por SSH, sin consultas DB.
3. Consultar ayuda real con `java.exe -jar <zap-2.16.0.jar> -dir <home-privado> -help`. La ayuda sin `-dir` encontró el bloqueo del home existente y no inició otra instancia allí.
4. `prepare_zap.py` preparó la configuración privada antes de iniciar el proceso; nunca expuso la clave en argumentos.
5. Iniciar GUI con la instalación existente:

```text
javaw.exe -Xmx2048m -jar "C:\Program Files\ZAP\Zed Attack Proxy\zap-2.16.0.jar"
  -dir <HOME_PRIVADO> -host 127.0.0.1 -port 18080
  -newsession <SESION_PRIVADA_NUEVA> -silent -notel
```

6. `configure_context.py`: Safe mode, contexto Blackbox, solo puertos 5173/13001, análisis pasivo solo dentro del alcance. Se validaron las expresiones antes de navegar.
7. `browse_anonymous.py`: Chrome temporal con `--proxy-server=http://127.0.0.1:18080` y `--proxy-bypass-list=<-loopback>`. Navegación explícita de seis rutas y cuatro GET, con interceptación en historial confirmada antes de continuar. No usa Playwright ni crawler.
8. `collect_results.py`: consultar `recordsToScan` hasta cero; extraer mensajes/alertas; separar nodos virtuales y tráfico externo automático; generar HTML/JSON nativos mediante `reports/action/generate` con sitios separados por `|`.
9. `zap_gui.py`: localizar y activar únicamente el PID 18380, verificar HWND, capturar píxeles Win32 de la ventana real. Las selecciones de paneles y menús no ejecutaron escaneos. Previews quedaron privados.
10. `capture_native_report.py`: abrir el HTML nativo ya exportado en otro Chrome con HTTP/S bloqueado. Capturar la ventana real y cerrar el visor.
11. `compare_previous.py`: identificar los JSON de plantillas, sin confundirlos con resultados de campañas. No abrir sesiones anteriores.
12. `snapshot_scope.py after`, `finalize_evidence.py`: comprobar conservación, índice de figuras, privacidad y SHA-256. Los cuerpos HTTP, clave, perfiles y sesión permanecen privados.
13. Transferir solo el paquete saneado mediante SCP al directorio remoto de esta corrida y comprobar los archivos listados en SHA256SUMS, los dos reportes y las ocho PNG.

Los helpers API admiten configuración/exportación y vistas de estado; no incluyen acciones para iniciar Active Scan o Spider. `control-commands.jsonl` registra operaciones exitosas sin la clave. Durante preparación se corrigieron `getLocalServers`, la ausencia de `pscan/isEnabled`, el parámetro `contextFile` y el escape de expresiones. Estas correcciones no cambiaron expectativas funcionales ni el producto.

Los scripts contienen la identidad y contexto de esta corrida. No relanzar `browse_anonymous.py` sobre una sesión con tráfico: su guardia lo impide. Para otra ejecución autorizada, adaptar explícitamente RUN_ID, directorios y contexto y preservar el historial. No instalar paquetes, activar escaneos ni añadir rutas como parte de la consulta de esta entrega.
