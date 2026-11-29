"""Continue only the unfinished manual/mobile portion. Preserve four completed axe runs."""
from pathlib import Path
import json
source=Path(__file__).with_name('accessibility_review.py').read_text(encoding='utf-8')
exec(compile(source.split('# Keep DevTools')[0],str(Path(__file__).with_name('accessibility_review.py')),'exec'))
for name in ['home-desktop','register-desktop','contact-desktop','register-error']:
 f=PUBLIC/'accessibility'/('axe-'+name+'.json');r=json.loads(f.read_text(encoding='utf-8'))
 scans.append({'state':name,'description':'Completed original scan preserved before continuation','url':r['url'],'version':r['testEngine']['version'],'tags':r['toolOptions']['runOnly']['values'],'counts':{k:len(r[k]) for k in ['violations','passes','incomplete','inapplicable']},'nodes_violations':sum(len(x['nodes']) for x in r['violations']),'file':f.relative_to(PUBLIC).as_posix()})
focus=json.loads((PUBLIC/'accessibility/keyboard-home.json').read_text(encoding='utf-8'))
error=json.loads((PUBLIC/'accessibility/register-error-observation.json').read_text(encoding='utf-8'))
add('MAN-01','Inicio desktop','Tab: orden y foco en muestra','OBSERVED',json.dumps(focus,ensure_ascii=False),'2.1.1;2.4.3;2.4.7','accessibility/keyboard-home.json; captures/07-keyboard-focus.png')
add('MAN-02','Registro','Etiqueta visible y asociación programática','REVIEW_REQUIRED','AX original y captura conservados; las etiquetas visibles se inspeccionaron; confirmar sus asociaciones en el análisis','1.3.1;3.3.2;4.1.2','accessibility/register-AX.json; captures/06-register-labels.png')
add('MAN-03','Registro error','Mensaje asociado y anunciado programáticamente','ISSUE',json.dumps(error,ensure_ascii=False),'3.3.1;3.3.2;4.1.3','accessibility/register-error-observation.json; captures/08-error-semantics.png')
tasks.extend([{'ID':'TASK-01','Tarea':'Localizar registro desde enlace público','Interacciones':1,'Ruta_inicial':'/','Ruta_final':'/register','Tiempo_instrumentado_ms':None,'Resultado_observado':'Formulario alcanzado; acción completada antes de interrupción del auxiliar; tiempo no persistido','Tipo_tiempo':'No disponible; no se inventa duración'},{'ID':'TASK-02','Tarea':'Comprender feedback de registro vacío','Interacciones':1,'Ruta_inicial':'/register','Ruta_final':'/register','Tiempo_instrumentado_ms':None,'Resultado_observado':error['text'],'Tipo_tiempo':'No disponible tras interrupción; evidencia JSON y PNG preservada'}])
observations['continuation_note']='Only uncompleted mobile/menu/zoom/help checks resumed. Four original axe scans and their captures preserved. Prior interruption was a Python/JavaScript selector escaping error, not a product finding.'
p.call('Page.bringToFront')
exec(compile(source[source.index('# Keyboard menu'):],str(Path(__file__).with_name('accessibility_review.py')),'exec'))
