import json,csv,hashlib,datetime,re,os
from pathlib import Path
from ide_control import PRIVATE,PUBLIC,IDE,windows,u
root=Path.cwd();baseline=json.loads((PUBLIC/'source-local-before.json').read_text(encoding='utf-8'))
changed=[n for n,h in baseline.items() if not (root/n).is_file() or hashlib.sha256((root/n).read_bytes()).hexdigest()!=h];assert not changed
summary=json.loads((PUBLIC/'summary.json').read_text(encoding='utf-8'));assert summary['final_results']['PASS']==12
records={}
for line in (PRIVATE/'captures.jsonl').read_text(encoding='utf-8').splitlines():
 d=json.loads(line);records[d['file']]=d
captions={
 '00-tool-about.png':('SIDE-TOOL','Identificación de Selenium IDE','About muestra Selenium IDE 4.1.0.0; FileVersion/package identifica 4.1.0-beta.3'),
 '01-project-suite.png':('SIDE-SUITE','Organización de suite','Doce casos presentes; Parallel y Persist Session desmarcados'),
 '02-recording-validation.png':('SIDE-001','Grabación real preliminar','Registro vacío y mensaje visible; captura de grabación, no prueba PASS por sí sola'),
 'SIDE-001-attempt1.png':('SIDE-001','Reproducción y aserciones','Comandos nativos verdes y validación de registro vacío'),
 'SIDE-002-attempt1.png':('SIDE-002','Formato incorrecto','Aserciones de typeMismatch y mensaje HTML nativo aprobadas'),
 'SIDE-004-attempt1.png':('SIDE-004','Error y conservación','Contraseñas ficticias distintas; valores preservados y mensaje de diferencia'),
 'SIDE-005-attempt1.png':('SIDE-005','Atrás y Adelante','Contacto restaurado; comprobaciones nativas de historial aprobadas'),
 'SIDE-010-attempt1-blocked.png':('SIDE-010','Intento bloqueado conservado','Esperaba validación de campos vacíos; seguía visible la de longitud; no se marca PASS'),
 'SIDE-010-attempt2.png':('SIDE-010','Única repetición corregida','Cinco aserciones PASS tras Backspace real; mensaje correcto de campos vacíos'),
 'SIDE-011-attempt1.png':('SIDE-011','Menú adaptable','Apertura, navegación y cierre comprobados por comandos nativos PASS'),
 'SIDE-012-attempt1.png':('SIDE-012','Flujo OTP no permitido','Sin desafío OTP; regreso al login y campo OTP ausente'),
 '11-native-results-summary.png':('SIDE-SUMMARY','Resumen nativo','Lista de doce casos con resultado nativo verde; sin reconstrucción gráfica'),
}
figures=[]
for i,(name,(case,action,observed)) in enumerate(captions.items(),1):
 key='captures/'+name;f=PUBLIC/key;assert f.is_file();meta=records.get(key)
 if meta is None:
  assert name=='SIDE-010-attempt1-blocked.png';meta=records['SIDE-010-current-before-stop.png'];assert hashlib.sha256(f.read_bytes()).hexdigest()==hashlib.sha256((PRIVATE/'previews/SIDE-010-current-before-stop.png').read_bytes()).hexdigest()
 figures.append({'Figura':f'SIDE-F{i:02d}','Caso':case,'Accion':action,'Resultado_esperado':'Captura auténtica de la herramienta y estado observado','Resultado_observado':observed,'Archivo':key,'PID':meta['pid'],'HWND':meta['hwnd'],'Fecha_UTC':meta['capturedUTC'],'Fuente':meta['source'],'SHA256':hashlib.sha256(f.read_bytes()).hexdigest()})
assert len(list((PUBLIC/'captures').glob('*.png')))==12 and len({f['SHA256'] for f in figures})==12
with (PUBLIC/'indice-capturas.csv').open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=figures[0]);w.writeheader();w.writerows(figures)
(PUBLIC/'indice-capturas.json').write_text(json.dumps(figures,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
remote=json.loads((PUBLIC/'scope-verification-remote.json').read_text(encoding='utf-8-sig'));assert remote['same_service_processes'] and all(not x['changed_files'] for x in remote['repositories'].values())
scope={'local_preexisting_files_verified':len(baseline),'changed_local_preexisting_files':changed,'remote':remote,'product_changes':False,'direct_database_queries':False,'successful_registration_or_login_executed':False,'fixtures_created_or_deleted':False,'new_dependencies_installed':False,'no_commits_or_push':True,'note':'No claim of complete DB immutability: normal read-only page loads may have internal backend effects not audited here.'}
(PUBLIC/'scope-verification.json').write_text(json.dumps(scope,indent=2)+'\n',encoding='utf-8')
ws=windows();main=next(x for x in ws if x['title'].startswith('Project Editor:'))
metadata={'name':'Selenium IDE','distribution':'Standalone Electron application','file_version':'4.1.0-beta.3','product_version_and_About':'4.1.0.0','declared_company':'Todd','declared_repository':'https://github.com/SeleniumHQ/selenium-ide','pid':main['pid'],'editor_hwnd':main['hwnd'],'original_splash_hwnd':1509498,'format':'.side 3.0','recording_and_playback':'Confirmed by actual recorder commands, GUI PLAY and native playback events','browser':{'mode':'Integrated Electron driver','electron':'45.2.2','chromium':'156.0.8078.80','system_chrome_158_tested':False},'system_node':'22.23.2','standalone_runner':{'version':'4.0.13','version_and_help_consulted':True,'test_execution':False,'junit':'Not generated; installed help offers JSON output, no --output-format option'},'exports_observed':['File > Save Project / Save Project As: native .side','Native events/state captured as JSON via installed sideAPI','CSV derived from actual native events'],'exports_not_claimed':['Code export not exercised','No native GUI JUnit export verified'],'native_capture_source':'Win32 desktop pixels of PID/HWND, ImageGrab; no synthesized UI'}
(PUBLIC/'tool-identification.json').write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf-8')
# Only generated Python bytecode under this new run is removed; no prior/evidence file.
cache=PUBLIC/'scripts/__pycache__'
if cache.exists():
 for f in cache.iterdir():assert f.resolve().is_relative_to((PUBLIC/'scripts').resolve()) and f.suffix=='.pyc';f.unlink()
 cache.rmdir()
issues=[];count=0
for f in PUBLIC.rglob('*'):
 if not f.is_file() or f.suffix.lower() not in ['.side','.json','.jsonl','.csv','.md','.txt','.py']:continue
 s=f.read_text(encoding='utf-8-sig');count+=1
 if re.search(r'\beyJ[\w-]+\.[\w-]+\.[\w-]+\b',s):issues.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'JWT-like value'})
 if re.search(r'(?im)^(?:Authorization: Bearer|X-ZAP-API-Key:|Cookie:)\s+\S',s):issues.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'Credential-like HTTP header'})
 for email in re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',s):
  if not email.endswith('.invalid'):issues.append({'file':f.relative_to(PUBLIC).as_posix(),'issue':'Non-synthetic email (value withheld)'})
privacy={'text_files_checked':count,'findings':issues,'authentication':'None. No Blackbox credential, OTP or token was fetched.','synthetic_literals':'side.consultoria@example.invalid, Negativa8A/Negativa8B and 7-character strings are deliberately invalid registration test data, never credentials of a created account. Preserved for repeatability.','screenshots':'Actual GUI captures; representative images visually reviewed. Login fields were cleared before final screenshots. No exhaustive OCR claim.','private_artifacts':'Source references, complete app state and intermediate observations retained under restricted LOCALAPPDATA directory.'}
(PUBLIC/'privacy-verification.json').write_text(json.dumps(privacy,indent=2)+'\n',encoding='utf-8');assert not issues
files=[p for p in sorted(PUBLIC.rglob('*')) if p.is_file() and p.name!='SHA256SUMS.txt']
(PUBLIC/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.relative_to(PUBLIC).as_posix()+'\n' for f in files),encoding='utf-8')
print(json.dumps({'original_files_verified':len(baseline),'original_changes':len(changed),'PNG':12,'native_cases':12,'final_assertions':38,'all_attempt_assertions':41,'manifest_files':len(files),'privacy_findings':len(issues),'pid':main['pid'],'hwnd':main['hwnd']}))
