from pathlib import Path
import os,json,hashlib,subprocess,urllib.request
OUT=Path(os.environ['RF_PUBLIC_DIR']);root=Path(os.environ['RF_COLLECTION_ROOT']);run_id=os.environ['RF_RUN_ID']
before=json.loads((OUT/'source-local-before.json').read_text(encoding='utf-8-sig'))
# The baseline is a map of existing relative paths to SHA-256.
changes=[]
for name,digest in before.items():
 p=root/name
 if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=digest:changes.append(name)
code=r'''
from pathlib import Path
import os,json,hashlib,subprocess,re,urllib.parse,stat
base=Path.home()/'lab/randomfates';run=base/'reports/e2e/playwright'/RUN_ID
before=json.loads((run/'source-before.json').read_text());iso=json.loads((run/'isolation-before.json').read_text());out={}
for k,b in before.items():
 repo=Path(b['path']);changed=[]
 for n,h in b['tracked_sha256'].items():
  f=repo/n
  if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=h:changed.append(n)
 out[k]={'branch':subprocess.check_output(['git','-C',str(repo),'branch','--show-current'],text=True).strip(),'commit':subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip(),'git_status':subprocess.check_output(['git','-C',str(repo),'status','--porcelain=v1'],text=True),'tracked_files_verified':len(b['tracked_sha256']),'changed_tracked_files':changed}
 assert not changed and out[k]['git_status']==b['status_before'] and out[k]['commit']==b['commit']
services={}
for port in [3001,5173]:
 s=subprocess.check_output(['ss','-lntp','sport = :'+str(port)],text=True);pids=set(re.findall(r'pid=(\d+)',s));assert len(pids)==1
 pid=int(pids.pop());assert pid==iso[str(port)]['pid']
 env=dict(x.split(b'=',1) for x in (Path('/proc')/str(pid)/'environ').read_bytes().split(b'\0') if b'=' in x)
 if port==3001:
  u=urllib.parse.urlparse(env[b'DATABASE_URL'].decode());assert u.hostname=='127.0.0.1' and u.port==55434 and u.path=='/randomfates_blackbox'
 else:assert env[b'REACT_APP_API_URL'].decode()=='http://127.0.0.1:13001/v1'
 services[str(port)]={'pid':pid,'same_process':True,'target_unchanged':True}
log=base/'infra/blackbox/runtime/api.private.log';assert stat.S_IMODE(log.stat().st_mode)==0o600
# Authorized lab OTP cleanup; no session, fixture or database cleanup.
with log.open('r+b') as f:f.truncate(0)
result={'repositories':out,'services':services,'otp_log_mode':'0600','otp_log_cleared':log.stat().st_size==0,'database_target':'127.0.0.1:55434/randomfates_blackbox','direct_database_access':False}
(run/'scope-after.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
'''.replace('RUN_ID',repr(run_id))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
if p.returncode:raise RuntimeError('Remote scope verification failed; private stderr withheld')
remote=json.loads(p.stdout)
statuses={}
for name,url in [('frontend','http://127.0.0.1:5173/'),('health','http://127.0.0.1:13001/v1/health'),('health_db','http://127.0.0.1:13001/v1/health/db')]:
 with urllib.request.urlopen(url,timeout=10) as r:statuses[name]=r.status
assert not changes and all(x==200 for x in statuses.values())
result={'local_preexisting_files_verified':len(before),'changed_local_preexisting_files':changes,'remote':remote,'final_http_availability':statuses,'note':'No assertion of database immutability: authorized login/OTP/logout create normal auth records. No direct DB queries.'}
(OUT/'scope-verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result))
