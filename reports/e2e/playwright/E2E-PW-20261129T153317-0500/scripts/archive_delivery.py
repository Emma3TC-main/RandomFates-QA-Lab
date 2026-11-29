from pathlib import Path
import os,json,hashlib,zipfile
root=Path(os.environ['RF_PUBLIC_DIR']);run=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e/runs'/os.environ['RF_RUN_ID']
privacy=json.loads((root/'privacy-verification.json').read_text());assert privacy['private_artifact_or_secret_findings']==[]
for line in (root/'SHA256SUMS.txt').read_text().splitlines():
 h,n=line.split('  ',1);assert hashlib.sha256((root/n).read_bytes()).hexdigest()==h
dest=run/'public-delivery.zip';assert not dest.exists(),'Do not overwrite an existing delivery archive'
with zipfile.ZipFile(dest,'x',zipfile.ZIP_DEFLATED) as z:
 for f in sorted(root.rglob('*')):
  if f.is_file():z.write(f,f.relative_to(root).as_posix())
print(json.dumps({'archive':str(dest),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'files':len(zipfile.ZipFile(dest).namelist())}))
