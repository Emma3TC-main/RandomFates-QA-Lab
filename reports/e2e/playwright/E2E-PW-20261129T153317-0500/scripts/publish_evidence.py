"""Publish actual results only. Raw HTML/JSON/JUnit and failure artifacts remain private."""
from pathlib import Path
import os,json,re,shutil,zipfile,base64,io,csv,html
QA=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e'
RUN=QA/'runs'/os.environ['RF_RUN_ID']; OUT=Path(os.environ['RF_PUBLIC_DIR'])
bundle=json.loads((RUN/'private/blackbox-bundle.json').read_text(encoding='utf-8'))
private=[]
def collect(v):
 if isinstance(v,dict):
  for x in v.values():collect(x)
 elif isinstance(v,list):
  for x in v:collect(x)
 elif isinstance(v,str) and len(v)>=6:private.append(v)
collect(bundle['credentials'])
def collect_ids(v):
 if isinstance(v,dict):
  for k,x in v.items():
   if k in ['id','ownerId','raffleId','executionId','verificationHash','email','missingRaffleId']:collect(x)
   elif isinstance(x,dict):collect_ids(x)
collect_ids(bundle['manifest'])
def redact(s):
 for v in sorted(set(private),key=len,reverse=True):s=s.replace(v,'[REDACTED]')
 s=re.sub(r'\x1b\[[0-9;]*m','',s)
 s=re.sub(r'[\w.*%+-]+@[\w.-]+\.[A-Za-z]{2,}','[EMAIL]',s)
 s=re.sub(r'\b[0-9a-f]{8}-[0-9a-f-]{27,}\b','[ID]',s,flags=re.I)
 s=re.sub(r'\beyJ[\w-]+\.[\w-]+\.[\w-]+\b','[JWT]',s)
 return s
removed=0
def sanitize(v,key=''):
 global removed
 if key=='attachments' and isinstance(v,list):removed+=len(v);return []
 if isinstance(v,dict):return {k:sanitize(x,k) for k,x in v.items()}
 if isinstance(v,list):return [sanitize(x,key) for x in v]
 if isinstance(v,str):
  if key=='title' and re.search(r'\bfill\b',v,re.I):return 'Rellenar campo (argumentos ocultos)'
  return redact(v)
 return v
def write_json(p,obj):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def native_tests(report):
 found=[]
 def walk(s):
  for spec in s.get('specs',[]):
   for t in spec['tests']:found.append({'id':re.search(r'E2E-\d+',spec['title']).group(),'title':spec['title'],'result':t['results'][-1],'outcome':t['status']})
  for child in s.get('suites',[]):walk(child)
 walk(report);return found
attempts={};audits={};assertions=[]
for attempt in ['attempt1','attempt2']:
 raw=RUN/'private'/attempt; dest=OUT/'reports'/attempt;dest.mkdir(parents=True,exist_ok=True)
 result=json.loads((raw/'results.json').read_text(encoding='utf-8'));attempts[attempt]=native_tests(result)
 write_json(dest/'results.json',sanitize(result))
 (dest/'junit.xml').write_text(redact((raw/'junit.xml').read_text(encoding='utf-8')),encoding='utf-8')
 for f in (RUN/'safe'/attempt).iterdir():
  d=OUT/'artifacts'/attempt/f.name;d.parent.mkdir(parents=True,exist_ok=True)
  if f.suffix=='.json':
   a=json.loads(f.read_text(encoding='utf-8'));audits[(attempt,a['id'])]=a;write_json(d,sanitize(a))
  else:shutil.copy2(f,d)
 template=(raw/'html/index.html').read_text(encoding='utf-8')
 match=re.search(r'data:application/zip;base64,([A-Za-z0-9+/=]+)',template);assert match
 original=zipfile.ZipFile(io.BytesIO(base64.b64decode(match.group(1))));buffer=io.BytesIO()
 with zipfile.ZipFile(buffer,'w',zipfile.ZIP_DEFLATED) as clean:
  for n in original.namelist():
   assert n.endswith('.json'),'Unexpected embedded artifact'
   data=json.loads(original.read(n))
   # Preserve the actual native expect steps as an assertion ledger.
   def steps(v,case=None):
    if isinstance(v,dict):
     if isinstance(v.get('title'),str) and re.match(r'E2E-\d+',v['title']):case=v['title'][:7]
     if v.get('category')=='expect' or str(v.get('title','')).startswith('Expect "'):
      assertions.append({'attempt':attempt,'case':case or 'unmapped','assertion':redact(v.get('title','')),'result':'FAIL' if v.get('error') else 'PASS'})
     for x in v.values():steps(x,case)
    elif isinstance(v,list):
     for x in v:steps(x,case)
   if n!='report.json':steps(data)
   clean.writestr(n,json.dumps(sanitize(data),ensure_ascii=False))
 clean_html=template[:match.start(1)]+base64.b64encode(buffer.getvalue()).decode()+template[match.end(1):]
 (dest/'html').mkdir(exist_ok=True);(dest/'html/index.html').write_text(clean_html,encoding='utf-8')
 # Runner stdout can contain code frames. It is intentionally not copied.
 for f in [RUN/(attempt+'-exit.json')]:write_json(dest/f.name,json.loads(f.read_text(encoding='utf-8-sig')))
final={x['id']:dict(x,attempt='attempt1') for x in attempts['attempt1']}
for x in attempts['attempt2']:final[x['id']]=dict(x,attempt='attempt2')
rows=[];figures=[]
for case,item in sorted(final.items()):
 a=audits.get((item['attempt'],case),{});r=item['result'];status={'passed':'PASS','failed':'FAIL','timedOut':'FAIL','skipped':'BLOCKED','interrupted':'NOT_EXECUTED'}.get(r['status'],'NOT_EXECUTED')
 history='; '.join(t+':'+x['result']['status'] for t,xs in attempts.items() for x in xs if x['id']==case)
 rows.append({'ID':case,'Escenario':item['title'].split(' | ',1)[1],'Estado_final':status,'Intento_final':item['attempt'],'Historial':history,'Inicio_UTC':r.get('startTime',''),'Duracion_ms':r.get('duration',0),'HTTP_observados':'; '.join(f"{n['method']} {n['path']} {n['status']}" for n in a.get('network',[])),'Grupos_asercion_PASS':len(a.get('checks',[])),'Motivo_bloqueo':'','Requisito':{'E2E-012':'CR-06 propiedad; Raffle.js y contrato HTTP','E2E-014':'CR-06 RBAC; AdminGuard.jsx','E2E-015':'CR-06 MFA; AdminDashboard.jsx'}.get(case,'Contrato observable de rutas y pantallas; véase informe'),'Evidencia':f'artifacts/{item["attempt"]}/{case}.json'})
for (attempt,case),a in sorted(audits.items()):
 for f in a.get('figures',[]):figures.append(dict(f,attempt=attempt,file=f'artifacts/{attempt}/{f["file"]}',final_case_status=next(x['Estado_final'] for x in rows if x['ID']==case)))
def csvwrite(name,items):
 with (OUT/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=items[0].keys());w.writeheader();w.writerows(items)
csvwrite('matriz-resultados.csv',rows);csvwrite('indice-figuras.csv',figures)
if assertions:csvwrite('aserciones-nativas.csv',assertions)
summary={'runId':os.environ['RF_RUN_ID'],'counts':{s:sum(x['Estado_final']==s for x in rows) for s in ['PASS','FAIL','BLOCKED','NOT_EXECUTED']},'executed_unique':len(final),'test_invocations':sum(len(x) for x in attempts.values()),'attempts':{k:{'executed':len(v),'pass':sum(x['result']['status']=='passed' for x in v),'fail':sum(x['result']['status'] in ['failed','timedOut'] for x in v)} for k,v in attempts.items()},'raw_private_artifacts':{'traces':len(list((RUN/'private/attempt1/test-results').rglob('trace.zip'))),'videos':len(list((RUN/'private/attempt1/test-results').rglob('video.webm'))),'automatic_failure_screenshots':len(list((RUN/'private/attempt1/test-results').rglob('test-failed*.png')))},'public_png_application':len(list((OUT/'artifacts').rglob('*.png'))),'native_expect_steps':len(assertions),'removed_attachment_references':removed,'rows':rows}
write_json(OUT/'summary.json',summary)
for name in ['preflight.json','isolation-before.json','repos-before.json','attempt2-launcher-exit.json']:
 write_json(OUT/name,sanitize(json.loads((RUN/name).read_text(encoding='utf-8-sig'))))
items=''.join('<tr>'+''.join('<td>'+html.escape(str(row[k]))+'</td>' for k in ['ID','Escenario','Estado_final','Historial','Duracion_ms'])+'</tr>' for row in rows)
doc=f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>RandomFates E2E · {os.environ['RF_RUN_ID']}</title><style>body{{font:16px system-ui;max-width:1350px;margin:35px auto;background:#f4f7fc;color:#17233b}}h1{{font-size:28px}}table{{background:white;border-collapse:collapse;width:100%;font-size:14px}}td,th{{padding:10px;text-align:left;border-bottom:1px solid #ccd5e0}}a{{color:#1359a0}}.kpi{{background:#d7f4e4;padding:20px;font-size:23px;border-radius:12px}}small{{color:#46556c}}</style><h1>RandomFates — ejecución E2E real</h1><p>{os.environ['RF_RUN_ID']} · Chrome 158 · Playwright 1.55.1 · Windows 10</p><p class="kpi">{summary['counts']['PASS']} PASS · {summary['counts']['FAIL']} FAIL · {summary['counts']['BLOCKED']} BLOCKED · {summary['counts']['NOT_EXECUTED']} NOT_EXECUTED</p><p>18 escenarios únicos, 20 invocaciones. Corrida inicial: 16 PASS y 2 fallos del script. Repetición limitada: 2 PASS.</p><p><a href="reports/attempt1/html/index.html">HTML nativo: primera corrida (16 PASS / 2 FAIL)</a> · <a href="reports/attempt2/html/index.html">HTML nativo: repetición (2 PASS)</a> · <a href="QA_E2E_PLAYWRIGHT_REPORT.md">Informe académico</a></p><table><thead><tr><th>Caso</th><th>Escenario</th><th>Resultado final</th><th>Historial real</th><th>ms finales</th></tr></thead><tbody>{items}</tbody></table><p><small>Resumen derivado de los JSON nativos; conserva los fallos iniciales. Los originales con trazas, vídeo y sesión están restringidos fuera del repositorio. No se han ejecutado pagos ni sorteos.</small></p></html>'''
(OUT/'index.html').write_text(doc,encoding='utf-8')
print(json.dumps({k:v for k,v in summary.items() if k!='rows'},ensure_ascii=True))
