from pathlib import Path
import os,json,csv,re,zipfile,io,base64,hashlib,collections
OUT=Path(os.environ['RF_PUBLIC_DIR']);RUN=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e/runs'/os.environ['RF_RUN_ID']
summary=json.loads((OUT/'summary.json').read_text(encoding='utf-8'))
assertions=list(csv.DictReader((OUT/'aserciones-nativas.csv').open(encoding='utf-8-sig')))
final=[x for x in assertions if (x['case'] in ['E2E-003','E2E-017'])==(x['attempt']=='attempt2')]
summary.update({'public_png_total':len(list(OUT.rglob('*.png'))),'final_native_expect_steps':len(final),'final_native_expect_results':dict(collections.Counter(x['result'] for x in final))})
(OUT/'summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
index=list(csv.DictReader((OUT/'indice-figuras.csv').open(encoding='utf-8-sig')))
for file,action,observed in [('reports-summary.png','Resumen consolidado','18 PASS finales; historial inicial 16 PASS y 2 FAIL de automatización'),('native-attempt1.png','Reporte nativo inicial','16 PASS y 2 FAIL preservados'),('native-attempt2.png','Reporte nativo repetición','E2E-003 y E2E-017 PASS')]:
 name='report-captures/'+file
 if not any(x['file']==name for x in index):index.append({'case':'E2E-SUMMARY','action':action,'expected':'Mostrar resultados nativos y resumen trazable','observed':observed,'file':name,'attempt':'reporting','final_case_status':'EVIDENCE'})
with (OUT/'indice-figuras.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=index[0].keys());w.writeheader();w.writerows(index)
bundle=json.loads((RUN/'private/blackbox-bundle.json').read_text(encoding='utf-8'));secrets=set(bundle['credentials'].values())
for f in (RUN/'private').glob('session-*.json'):
 state=json.loads(f.read_text(encoding='utf-8'))
 for origin in state.get('origins',[]):
  for pair in origin['localStorage']:
   if pair['name'] in ['rf_accessToken','rf_refreshToken']:secrets.add(pair['value'])
for account in bundle['manifest']['accounts'].values():
 secrets.update(str(account[k]) for k in ['email','id'] if k in account)
# Recover transient fill arguments from restricted traces in memory for privacy checks.
for zpath in (RUN/'private/attempt1/test-results').rglob('trace.zip'):
 with zipfile.ZipFile(zpath) as z:
  for n in z.namelist():
   if not n.endswith('.trace'):continue
   for line in z.read(n).decode('utf-8',errors='replace').splitlines():
    try:d=json.loads(line)
    except ValueError:continue
    if d.get('method')=='fill' and isinstance(d.get('params',{}).get('value'),str) and d['params']['value']:secrets.add(d['params']['value'])
findings=[];checked=0;embedded=0
for p in sorted(OUT.rglob('*')):
 if not p.is_file() or p.suffix.lower() not in ['.html','.json','.xml','.md','.csv','.txt','.cjs','.ps1','.py']:continue
 s=p.read_text(encoding='utf-8-sig');parts=[s]
 if p.suffix=='.html':
  m=re.search('data:application/zip;base64,([A-Za-z0-9+/=]+)',s)
  if m:
   z=zipfile.ZipFile(io.BytesIO(base64.b64decode(m.group(1))));parts=[s[:m.start(1)]+s[m.end(1):]]
   for n in z.namelist():parts.append(z.read(n).decode('utf-8'));embedded+=1
 for text in parts:
  if any(v and len(v)>=6 and v in text for v in secrets):findings.append({'file':p.relative_to(OUT).as_posix(),'issue':'Private value detected (value withheld)'})
  if re.search(r'\beyJ[\w-]+\.[\w-]+\.[\w-]+\b',text):findings.append({'file':p.relative_to(OUT).as_posix(),'issue':'JWT-like value'})
 checked+=1
for p in OUT.rglob('*'):
 if p.is_file() and (p.name in ['blackbox-bundle.json','session-USER_A.json','session-ADMIN.json','trace.zip'] or p.suffix in ['.webm','.env']):findings.append({'file':p.relative_to(OUT).as_posix(),'issue':'Private artifact in public delivery'})
privacy={'text_files_checked':checked,'embedded_html_json_checked':embedded,'private_artifact_or_secret_findings':findings,'public_png_count':summary['public_png_total'],'screenshots':'Inputs and identity fields masked at capture; selected account/admin/report images visually inspected. No OCR claim.','originals':'Retained outside repository in restricted QA workspace'}
(OUT/'privacy-verification.json').write_text(json.dumps(privacy,indent=2)+'\n',encoding='utf-8')
if findings:raise RuntimeError('Publication blocked by privacy verification; no values printed')
files=[p for p in sorted(OUT.rglob('*')) if p.is_file() and p.name!='SHA256SUMS.txt']
(OUT/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(OUT).as_posix()+'\n' for p in files),encoding='utf-8')
print(json.dumps({'privacy_findings':len(findings),'public_png':summary['public_png_total'],'final_expect_steps':len(final),'final_expect_results':summary['final_native_expect_results'],'manifest_files':len(files)}))
