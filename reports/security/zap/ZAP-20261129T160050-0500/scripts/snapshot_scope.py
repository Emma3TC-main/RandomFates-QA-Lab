from pathlib import Path
import os,subprocess,json,sys
from zap_api import PUBLIC,PRIVATE
phase=sys.argv[1];assert phase in ['before','after']
code=r'''
from pathlib import Path
import hashlib,json,os,re,subprocess,urllib.parse
base=Path.home()/'lab/randomfates';run=base/'reports/security/zap/ZAP-20261129T160050-0500'
if PHASE=='before':run.mkdir(parents=True,exist_ok=False);os.chmod(run,0o700)
repos={}
for label,name in [('backend','randomfates-backend'),('frontend','random-fates-frontend')]:
 p=base/'repos'/name;names=subprocess.check_output(['git','-C',str(p),'ls-files','-z']).decode().split('\0')
 repos[label]={'branch':subprocess.check_output(['git','-C',str(p),'branch','--show-current'],text=True).strip(),'commit':subprocess.check_output(['git','-C',str(p),'rev-parse','HEAD'],text=True).strip(),'git_status':subprocess.check_output(['git','-C',str(p),'status','--porcelain=v1'],text=True),'tracked_sha256':{n:hashlib.sha256((p/n).read_bytes()).hexdigest() for n in names if n and (p/n).is_file() and not (p/n).is_symlink()}}
services={}
for port in [3001,5173]:
 s=subprocess.check_output(['ss','-lntp','sport = :'+str(port)],text=True);pids=set(re.findall(r'pid=(\d+)',s));assert len(pids)==1
 pid=pids.pop();proc=Path('/proc')/pid;env=dict(x.split(b'=',1) for x in (proc/'environ').read_bytes().split(b'\0') if b'=' in x)
 v={'pid':int(pid),'port':port}
 if port==3001:
  u=urllib.parse.urlparse(env[b'DATABASE_URL'].decode());assert u.hostname=='127.0.0.1' and u.port==55434 and u.path=='/randomfates_blackbox';v['database']='127.0.0.1:55434/randomfates_blackbox'
 else:
  assert env.get(b'REACT_APP_API_URL',b'').decode()=='http://127.0.0.1:13001/v1';v['api']='http://127.0.0.1:13001/v1'
 services[str(port)]=v
result={'phase':PHASE,'repositories':repos,'services':services,'direct_database_access':False}
if PHASE=='after':
 b=json.loads((run/'scope-before.json').read_text());result['repositories_and_services_unchanged']=b['repositories']==repos and b['services']==services;assert result['repositories_and_services_unchanged']
(run/('scope-'+PHASE+'.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
'''.replace('PHASE',repr(phase))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
if p.returncode:raise RuntimeError('Scoped Blackbox snapshot failed; private details withheld')
d=json.loads(p.stdout);(PUBLIC/('scope-'+phase+'.json')).write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'phase':phase,'repositories':{k:{'branch':v['branch'],'commit':v['commit'],'git_status':v['git_status'],'tracked_files':len(v['tracked_sha256'])} for k,v in d['repositories'].items()},'services':d['services'],'unchanged':d.get('repositories_and_services_unchanged')}))
