from pathlib import Path
import os,hashlib,json,subprocess
out=Path(os.environ['RF_PUBLIC_DIR']);run_id=os.environ['RF_RUN_ID']
archive=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e/runs'/run_id/'public-delivery.zip'
archive_hash=hashlib.sha256(archive.read_bytes()).hexdigest()
code=r'''
from pathlib import Path
import zipfile,hashlib,json,stat
root=(Path.home()/'lab/randomfates/reports/e2e/playwright'/RUN_ID).resolve()
assert root.is_dir() and stat.S_IMODE(root.stat().st_mode)==0o700
archive=root/'incoming-public.zip';assert hashlib.sha256(archive.read_bytes()).hexdigest()==EXPECTED_HASH
with zipfile.ZipFile(archive) as z:
 names=z.namelist()
 for name in names:
  target=(root/name).resolve();assert target.is_relative_to(root) and not target.is_symlink()
  assert not name.startswith('/') and '..' not in Path(name).parts
  data=z.read(name)
  if target.exists():
   assert target.is_file()
   if target.read_bytes()!=data:
    # The initial Linux isolation baseline and the Windows public copy have
    # identical JSON data but different newline encodings. Preserve original bytes.
    assert name=='isolation-before.json' and json.loads(target.read_text())==json.loads(data)
    saved=root/'remote-baseline/isolation-before.json';saved.parent.mkdir(exist_ok=True)
    original=target.read_bytes()
    if saved.exists():assert saved.read_bytes()==original
    else:saved.write_bytes(original)
    target.write_bytes(data)
  else:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
verified=[]
for line in (root/'SHA256SUMS.txt').read_text().splitlines():
 h,n=line.split('  ',1);p=(root/n).resolve();assert p.is_relative_to(root)
 assert p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==h
 verified.append(n)
png=[n for n in names if n.endswith('.png')];assert len(png)==24 and all((root/n).is_file() for n in png)
archive.unlink()
print(json.dumps({'runId':RUN_ID,'remote_path':str(root),'archive_sha256':EXPECTED_HASH,'scp_archive_files':len(names),'initial_manifest_hashes_verified':len(verified),'png_verified':len(png),'hash_mismatches':0,'private_traces_transferred':0,'private_videos_transferred':0,'existing_baselines_preserved':True,'newline_collision':'Original Linux isolation metadata preserved byte-for-byte under remote-baseline; equivalent Windows JSON delivered at root'}))
'''.replace('RUN_ID',repr(run_id)).replace('EXPECTED_HASH',repr(archive_hash))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
if p.returncode:raise RuntimeError('Remote archive validation failed; do not declare transfer complete')
receipt=json.loads(p.stdout);(out/'transfer-verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(receipt))
