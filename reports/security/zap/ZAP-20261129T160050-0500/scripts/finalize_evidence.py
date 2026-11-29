from pathlib import Path
import os,json,csv,hashlib,datetime,re,shutil,collections
from zap_api import Api,PRIVATE,PUBLIC
api=Api();root=Path.cwd()
before=json.loads((PUBLIC/'source-local-before.json').read_text(encoding='utf-8-sig'))
changed=[n for n,h in before.items() if not (root/n).is_file() or hashlib.sha256((root/n).read_bytes()).hexdigest()!=h]
assert not changed,'Preexisting collection/evidence changed'
old=Path.home()/'ZAP';prior=json.loads((PRIVATE/'previous-zap-baseline.json').read_text());changed_old=[]
for n,b in prior.items():
 p=old/n
 if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=b['sha256']:changed_old.append(n)
volatile=[n for n in changed_old if n.endswith('.lck')];unexpected=[n for n in changed_old if n not in volatile];assert not unexpected
scope=json.loads((PUBLIC/'scope-after.json').read_text());assert scope['repositories_and_services_unchanged']
process=json.loads((PRIVATE/'desktop-process.json').read_text(encoding='utf-8-sig'))
from zap_gui import windows
window=next(x for x in windows() if 'ZAP 2.16.0' in x['title']);process['window']=window
(PUBLIC/'desktop-identification.json').write_text(json.dumps(process,indent=2)+'\n',encoding='utf-8')
captured={}
for line in (PRIVATE/'gui-captures.jsonl').read_text(encoding='utf-8').splitlines():
 d=json.loads(line);captured[Path(d['file']).as_posix()]=d
specs=[('00-preparation.png','ZAP Desktop y versión','Instancia aislada en modo seguro; título ZAP 2.16.0'),('01-context-scope.png','Contexto y alcance','Dos expresiones de inclusión para loopback 5173 y 13001'),('02-sites-tree.png','Árbol Blackbox','Árbol de sitios expandido con filtro de alcance'),('03-http-history.png','Historial HTTP','Solicitudes GET y OPTIONS reales; health 200, /auth/me 401 y ruta inexistente 404'),('04-http-response.png','Respuesta API','Cabeceras y JSON reales de GET /v1/health'),('05-passive-alerts.png','Panel de alertas','Ocho grupos de alerta en el panel nativo'),('06-alert-detail.png','Detalle de alerta','CSP ausente: riesgo Medium, confianza High; cabeceras reales del frontend'),('07-native-report.png','Reporte nativo abierto','HTML generado por ZAP abierto en Chrome: 0 altos, 3 medios, 3 bajos, 2 informativos por grupo')]
figures=[]
for i,(name,title,observed) in enumerate(specs,1):
 f=PUBLIC/'captures'/name;assert f.is_file();key='captures/'+name
 meta=captured.get(key)
 if meta is None:meta=json.loads((PUBLIC/'native-report-capture.json').read_text())
 figures.append({'figure_id':f'ZAP-F{i:02d}','file':key,'action':title,'expected':'Evidencia auténtica de configuración, tráfico o resultados de esta corrida','observed':observed,'pid':meta['pid'],'hwnd':meta['hwnd'],'capturedUTC':meta.get('capturedUTC',datetime.datetime.fromtimestamp(f.stat().st_mtime,datetime.timezone.utc).isoformat()),'source':meta['source'],'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
assert len(list((PUBLIC/'captures').glob('*.png')))==len(figures)==8
assert len({x['sha256'] for x in figures})==8
with (PUBLIC/'capture-index.csv').open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=figures[0]);w.writeheader();w.writerows(figures)
(PUBLIC/'capture-index.json').write_text(json.dumps(figures,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
# Narrow false-positive assessment, backed by code already delivered in the observed HTTP body.
assessments=[{'pluginId':'10096','evidence':'1836589329','context':'React Router comment links to GitHub issuecomment-1836589329','assessment':'False positive for timestamp disclosure: identifier in a comment URL','native_alert_modified':False},{'pluginId':'10096','evidence':'2080374784','context':'lanes & 2080374784 ? "Idle" : "Other"','assessment':'False positive for timestamp disclosure: JavaScript bitmask constant','native_alert_modified':False}]
(PUBLIC/'analyst-assessments.json').write_text(json.dumps(assessments,indent=2)+'\n',encoding='utf-8')
# Audit trail contains operation names and non-secret parameters only; the key was never in a URL.
commands=(PRIVATE/'control-commands.jsonl').read_text(encoding='utf-8');assert api.key not in commands
(PUBLIC/'control-commands.jsonl').write_text(commands,encoding='utf-8')
verification={'preexisting_collection_files_verified':len(before),'changed_preexisting_collection_files':changed,'previous_zap_files_in_baseline':len(prior),'unchanged_previous_zap_files':len(prior)-len(changed_old),'volatile_previous_locks_changed':volatile,'unexpected_previous_evidence_changes':unexpected,'remote_repositories_and_processes_unchanged':True,'direct_database_access':False,'browser_business_writes':0,'authentication_used':False,'captures':8,'active_scans':api.call('ascan','view','scans'),'spider_scans':api.call('spider','view','scans'),'ajax_spider':api.call('ajaxSpider','view','status'),'passive_queue_final':api.call('pscan','view','recordsToScan')}
assert verification['passive_queue_final']['recordsToScan']=='0'
(PUBLIC/'scope-verification.json').write_text(json.dumps(verification,indent=2)+'\n',encoding='utf-8')
# Remove generated bytecode from this new evidence directory only; no original/result file is removed.
cache=PUBLIC/'scripts/__pycache__'
if cache.exists():
 for f in cache.iterdir():
  assert f.resolve().is_relative_to((PUBLIC/'scripts').resolve()) and f.suffix=='.pyc';f.unlink()
 cache.rmdir()
findings=[];checked=0
for f in PUBLIC.rglob('*'):
 if not f.is_file() or f.suffix.lower() not in ['.json','.jsonl','.html','.csv','.md','.txt','.py','.context']:continue
 s=f.read_text(encoding='utf-8-sig');checked+=1
 if api.key in s:findings.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'ZAP API key'})
 if re.search(r'\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b',s):findings.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'JWT-like value'})
 if f.name in ['messages-original.json','alerts-original.json','config.xml'] or f.suffix in ['.session','.lck','.data','.script']:findings.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'Private session/original in delivery'})
privacy={'text_files_checked':checked,'secret_findings':findings,'authentication':'not used; no account password/OTP/JWT collected','images':'Eight real captures visually reviewed; no API settings/key, cookie values or authenticated data displayed','originals':'Restricted ACL under LOCALAPPDATA; not transferred','excluded_external_query':'Not exported; only origin and status retained'}
(PUBLIC/'privacy-verification.json').write_text(json.dumps(privacy,indent=2)+'\n',encoding='utf-8');assert not findings
files=[f for f in sorted(PUBLIC.rglob('*')) if f.is_file() and f.name!='SHA256SUMS.txt']
(PUBLIC/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.relative_to(PUBLIC).as_posix()+'\n' for f in files),encoding='utf-8')
print(json.dumps({'local_original_files_verified':len(before),'original_changes':len(changed),'previous_zap_stable_files':len(prior)-len(changed_old),'volatile_prior_lock_changes':len(volatile),'unexpected_prior_changes':len(unexpected),'captures':8,'privacy_findings':len(findings),'manifest_files':len(files),'zap_pid':window['pid'],'zap_hwnd':window['hwnd']}))
