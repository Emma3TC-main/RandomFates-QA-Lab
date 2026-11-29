"""Transfer sanitized evidence only; preserve current-run remote baseline bytes."""
from pathlib import Path
import json,hashlib,subprocess,zipfile
from zap_api import PRIVATE,PUBLIC
assert json.loads((PUBLIC/'privacy-verification.json').read_text())['secret_findings']==[]
for line in (PUBLIC/'SHA256SUMS.txt').read_text().splitlines():
 h,n=line.split('  ',1);assert hashlib.sha256((PUBLIC/n).read_bytes()).hexdigest()==h
archive=PRIVATE/'public-delivery.zip';assert not archive.exists(),'Preserve previously created archives'
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
 for f in sorted(PUBLIC.rglob('*')):
  if f.is_file():
   assert f.suffix not in ['.pyc','.session','.lck','.data','.script'] and f.name!='config.xml'
   z.write(f,f.relative_to(PUBLIC).as_posix())
digest=hashlib.sha256(archive.read_bytes()).hexdigest()
remote='/home/emma3tc/lab/randomfates/reports/security/zap/ZAP-20261129T160050-0500'
p=subprocess.run(['scp.exe','-o','BatchMode=yes','-o','ConnectTimeout=8',str(archive),'neon:'+remote+'/incoming-public.zip'],stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=60)
if p.returncode:raise RuntimeError('SCP sanitized archive failed')
code=r'''
from pathlib import Path
import zipfile,json,hashlib,stat,datetime
root=Path.home()/'lab/randomfates/reports/security/zap/ZAP-20261129T160050-0500';assert root.is_dir() and stat.S_IMODE(root.stat().st_mode)==0o700
archive=root/'incoming-public.zip';assert hashlib.sha256(archive.read_bytes()).hexdigest()==DIGEST
preserved=[]
with zipfile.ZipFile(archive) as z:
 names=z.namelist()
 for name in names:
  dest=(root/name).resolve();assert dest.is_relative_to(root.resolve()) and not dest.is_symlink() and '..' not in Path(name).parts
  data=z.read(name)
  if dest.exists():
   if dest.read_bytes()!=data:
    assert name in ['scope-before.json','scope-after.json'] and json.loads(dest.read_text())==json.loads(data),'Do not overwrite previous results'
    backup=root/'remote-baseline'/name;backup.parent.mkdir(exist_ok=True);assert not backup.exists();backup.write_bytes(dest.read_bytes());preserved.append(name)
   else:continue
  dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
verified=0
for line in (root/'SHA256SUMS.txt').read_text().splitlines():
 h,n=line.split('  ',1);p=root/n;assert p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==h;verified+=1
assert len(list((root/'captures').glob('*.png')))==8
assert (root/'zap-native.html').is_file() and (root/'zap-native.json').is_file()
assert not list(root.rglob('*.session')) and not list(root.rglob('config.xml'))
archive.unlink()
print(json.dumps({'runId':'ZAP-20261129T160050-0500','remote_path':str(root),'initial_archive_sha256':DIGEST,'initial_archive_files':len(names),'manifest_files_verified':verified,'hash_mismatches':0,'real_png_verified':8,'native_html_present':True,'native_json_present':True,'private_sessions_transferred':False,'newline_equivalent_baselines_preserved':preserved,'verifiedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}))
'''.replace('DIGEST',repr(digest))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
if p.returncode:raise RuntimeError('Remote extraction/integrity failed; do not declare delivery complete')
receipt=json.loads(p.stdout);(PUBLIC/'transfer-verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
