"""Close an existing evidence delivery offline and transfer only missing public files.
Does not import IDE controls, run tests, contact the application, or alter prior evidence.
"""
from pathlib import Path
import csv,datetime,hashlib,json,re,subprocess,tempfile,zipfile

ROOT=Path(__file__).resolve().parents[1]
REMOTE='/home/emma3tc/lab/randomfates/reports/quality/selenium-ide/SIDE-20261129T163143-0500'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def write_new(p,d):
 text=json.dumps(d,indent=2,ensure_ascii=False)+'\n'
 if p.exists():raise RuntimeError('Existing closure artifact: preserve it and inspect before continuing')
 p.write_text(text,encoding='utf-8')
def ssh(code):
 p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode('utf-8'),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=45)
 if p.returncode:raise RuntimeError('Remote archive operation failed; no success claimed')
 return json.loads(p.stdout)
def scp(files,destination):
 p=subprocess.run(['scp.exe','-o','BatchMode=yes','-o','ConnectTimeout=8',*[str(x) for x in files],'neon:'+destination],stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=60)
 if p.returncode:raise RuntimeError('SCP failed; no success claimed')
project=json.loads((ROOT/'RandomFates-Complementaria.side').read_text(encoding='utf-8'))
matrix=list(csv.DictReader((ROOT/'matriz-resultados.csv').open(encoding='utf-8-sig')))
assert project['version']=='3.0' and project['url']=='http://127.0.0.1:5173' and len(project['tests'])==len(matrix)==12
assert all(r['Estado']=='PASS' for r in matrix)
final_assertions=0
for t in project['tests']:
 case=t['name'].split(' | ')[0];attempt='attempt2' if case=='SIDE-010' else 'attempt1'
 d=json.loads((ROOT/'results'/attempt/(case+'.json')).read_text(encoding='utf-8'))
 assert d['native']['result']['state']=='passed'
 assert all(d['native']['playback']['commands'][c['id']]['state']=='passed' for c in t['commands'])
 final_assertions+=sum(c['command'].startswith('assert') for c in t['commands'])
assert final_assertions==38
figures=list(csv.DictReader((ROOT/'indice-capturas.csv').open(encoding='utf-8-sig')))
assert len(figures)==len(list((ROOT/'captures').glob('*.png')))==12
for row in figures:assert sha(ROOT/row['Archivo'])==row['SHA256']
original_lines=(ROOT/'SHA256SUMS.txt').read_text().splitlines();assert len(original_lines)==55
for line in original_lines:
 h,n=line.split('  ',1);assert sha(ROOT/n)==h
history=list(csv.DictReader((ROOT/'historial-ejecucion.csv').open(encoding='utf-8-sig')))
assert [(r['Estado'],r['Aserciones_PASS']) for r in history if r['ID']=='SIDE-010']==[('BLOCKED','3'),('PASS','5')]
assertions=list(csv.DictReader((ROOT/'aserciones.csv').open(encoding='utf-8-sig')))
assert len(assertions)==41 and all(r['Estado_nativo']=='passed' for r in assertions)
privacy=[];checked=0
for f in ROOT.rglob('*'):
 if not f.is_file():continue
 assert f.suffix.lower() not in ['.pyc','.env','.session','.lck'], 'Private/generated artifact in public delivery'
 if f.suffix.lower() not in ['.json','.jsonl','.side','.md','.csv','.py','.txt']:continue
 checked+=1;s=f.read_text(encoding='utf-8-sig')
 if re.search(r'\beyJ[\w-]+\.[\w-]+\.[\w-]+\b',s):privacy.append(f.relative_to(ROOT).as_posix())
 if re.search(r'(?im)^(?:Authorization: Bearer|X-ZAP-API-Key:|Cookie:)\s+\S',s):privacy.append(f.relative_to(ROOT).as_posix())
assert not privacy
closure={'runId':ROOT.name,'closedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'test_execution_during_closure':False,'project_format':'3.0','native_cases_confirmed':12,'final_PASS':12,'final_assertions_PASS':38,'historical_assertions_PASS':41,'SIDE010_history':['attempt1 BLOCKED, 3 prior assertions PASS','attempt2 PASS, 5 assertions PASS'],'png_local':12,'original_manifest_entries_verified':55,'original_manifest_sha256':sha(ROOT/'SHA256SUMS.txt'),'privacy_text_files_checked':checked,'privacy_findings':privacy,'privacy_limitations':'Pattern scan and original privacy record; negative synthetic test strings preserved; no exhaustive OCR/secret certification','services_and_repository_state':'Historical scope-verification.json preserved; no new application requests, repository audit or service intervention'}
write_new(ROOT/'closure-verification.json',closure)
inventory=ssh("from pathlib import Path\nimport json,hashlib\np=Path("+repr(REMOTE)+")\nprint(json.dumps({'exists':p.is_dir(),'files':{f.relative_to(p).as_posix():hashlib.sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()} if p.exists() else {}}))")
assert inventory['exists'],'Expected existing run directory; do not create another run'
local={f.relative_to(ROOT).as_posix():sha(f) for f in ROOT.rglob('*') if f.is_file()}
conflicts=[n for n,h in local.items() if n in inventory['files'] and inventory['files'][n]!=h]
assert not conflicts,'Remote conflicting evidence must not be overwritten'
missing=[n for n in sorted(local) if n not in inventory['files']]
if missing:
 with tempfile.TemporaryDirectory(prefix='rf-side-public-') as tmp:
  archive=Path(tmp)/'public-missing.zip'
  with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
   for n in missing:z.write(ROOT/n,n)
  digest=sha(archive);remotezip=REMOTE+'/incoming-close-'+digest[:16]+'.zip'
  scp([archive],remotezip)
  code='''from pathlib import Path
import json,zipfile,hashlib
root=Path(REMOTE);archive=Path(ARCHIVE)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==DIGEST
count=0
with zipfile.ZipFile(archive) as z:
 for name in z.namelist():
  target=(root/name).resolve();assert target.is_relative_to(root.resolve()) and not target.is_symlink() and '..' not in Path(name).parts
  data=z.read(name)
  if target.exists():assert target.is_file() and target.read_bytes()==data
  else:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data);count+=1
archive.unlink()
print(json.dumps({'new_files_written':count}))
'''.replace('REMOTE',repr(REMOTE)).replace('ARCHIVE',repr(remotezip)).replace('DIGEST',repr(digest))
  extraction=ssh(code);assert extraction['new_files_written']==len(missing)
verify_code='''from pathlib import Path
import json,hashlib
p=Path(REMOTE);expected=EXPECTED;bad=[]
for n,h in expected.items():
 f=p/n
 if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=h:bad.append(n)
assert not bad
print(json.dumps({'files_verified':len(expected),'hash_mismatches':bad,'png_count':len(list((p/'captures').glob('*.png'))),'side_present':(p/'RandomFates-Complementaria.side').is_file(),'report_present':(p/'QA_FUNCIONAL_SELENIUM_IDE_REPORT.md').is_file(),'matrix_present':(p/'matriz-resultados.csv').is_file(),'all_remote_files':len([f for f in p.rglob('*') if f.is_file()])}))
'''
verification=ssh(verify_code.replace('REMOTE',repr(REMOTE)).replace('EXPECTED',repr(local)))
assert verification['png_count']==12
receipt={'runId':ROOT.name,'remote_path':REMOTE,'initial_remote_files':len(inventory['files']),'preserved_initial_files':sorted(inventory['files']),'new_public_files_transferred':len(missing),'existing_public_files_already_matching':len(local)-len(missing),'initial_integrity_check':verification,'final_expected_delivery_files':len(local)+2,'final_expected_remote_files':verification['all_remote_files']+2,'sha256_manifest':'SHA256SUMS-CIERRE.txt','original_manifest_preserved':True,'private_material_transferred':False,'tests_repeated':False,'note':'The final manifest covers this receipt and every other public file except itself; remote verification is performed after uploading both.'}
write_new(ROOT/'transfer-verification.json',receipt)
all_files={f.relative_to(ROOT).as_posix():sha(f) for f in sorted(ROOT.rglob('*')) if f.is_file() and f.name!='SHA256SUMS-CIERRE.txt'}
manifest=ROOT/'SHA256SUMS-CIERRE.txt';assert not manifest.exists();manifest.write_text(''.join(h+'  '+n+'\n' for n,h in all_files.items()),encoding='utf-8')
scp([ROOT/'transfer-verification.json',manifest],REMOTE+'/')
all_files['SHA256SUMS-CIERRE.txt']=sha(manifest)
last=ssh(verify_code.replace('REMOTE',repr(REMOTE)).replace('EXPECTED',repr(all_files)))
assert last['files_verified']==receipt['final_expected_delivery_files'] and last['all_remote_files']==receipt['final_expected_remote_files']
for line in original_lines:
 h,n=line.split('  ',1);assert sha(ROOT/n)==h
print(json.dumps({'ARCHIVE':'VERIFIED','final_integrity':last,'local_files':len(all_files),'original_evidence_files_unchanged':55,'manifest_sha256':sha(manifest),'no_tests_executed':True},ensure_ascii=True))
