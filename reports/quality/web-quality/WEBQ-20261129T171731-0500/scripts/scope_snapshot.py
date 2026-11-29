from pathlib import Path
import json,hashlib,subprocess,os,sys
RUN='WEBQ-20261129T171731-0500';PUBLIC=Path(__file__).resolve().parents[1]
phase=sys.argv[1];assert phase in ['before','after']
if phase=='before':
 root=Path.cwd();baseline={f.relative_to(root).as_posix():hashlib.sha256(f.read_bytes()).hexdigest() for f in root.rglob('*') if f.is_file() and '.git' not in f.relative_to(root).parts and not f.is_relative_to(PUBLIC)}
 (PUBLIC/'manifests/local-before.json').write_text(json.dumps(baseline,indent=2)+'\n',encoding='utf-8')
code=r'''
from pathlib import Path
import json,subprocess,re,hashlib,urllib.parse,os
base=Path.home()/'lab/randomfates';run=base/'reports/quality/web-quality/WEBQ-20261129T171731-0500'
if PHASE=='before':run.mkdir(parents=True,exist_ok=False);os.chmod(run,0o700)
repos={}
for label,name in [('backend','randomfates-backend'),('frontend','random-fates-frontend')]:
 p=base/'repos'/name;names=subprocess.check_output(['git','-C',str(p),'ls-files','-z']).decode().split('\0');repos[label]={'branch':subprocess.check_output(['git','-C',str(p),'branch','--show-current'],text=True).strip(),'commit':subprocess.check_output(['git','-C',str(p),'rev-parse','HEAD'],text=True).strip(),'status':subprocess.check_output(['git','-C',str(p),'status','--porcelain=v1'],text=True),'hashes':{n:hashlib.sha256((p/n).read_bytes()).hexdigest() for n in names if n and (p/n).is_file() and not (p/n).is_symlink()}}
services={}
for port in [3001,5173]:
 s=subprocess.check_output(['ss','-lntp','sport = :'+str(port)],text=True);ids=set(re.findall(r'pid=(\d+)',s));assert len(ids)==1;pid=ids.pop();env=dict(x.split(b'=',1) for x in (Path('/proc')/pid/'environ').read_bytes().split(b'\0') if b'=' in x);v={'pid':int(pid),'port':port}
 if port==3001:
  u=urllib.parse.urlparse(env[b'DATABASE_URL'].decode());assert u.hostname=='127.0.0.1' and u.port==55434 and u.path=='/randomfates_blackbox';v['database']='127.0.0.1:55434/randomfates_blackbox'
 else:assert env[b'REACT_APP_API_URL'].decode()=='http://127.0.0.1:13001/v1';v['api_url']='http://127.0.0.1:13001/v1'
 services[str(port)]=v
r={'repositories':repos,'services':services,'direct_database_access':False}
if PHASE=='after':
 b=json.loads((run/'scope-before.json').read_text());r['unchanged']=b['repositories']==repos and b['services']==services;assert r['unchanged']
(run/('scope-'+PHASE+'.json')).write_text(json.dumps(r,indent=2)+'\n')
print(json.dumps({'repositories':{k:{'branch':v['branch'],'commit':v['commit'],'status':v['status'],'files_verified':len(v['hashes'])} for k,v in repos.items()},'services':services,'unchanged':r.get('unchanged'),'direct_database_access':False}))
'''.replace('PHASE',repr(phase))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=35)
if p.returncode:raise RuntimeError('Scoped Blackbox verification failed; private details withheld')
r=json.loads(p.stdout)
if phase=='after':
 root=Path.cwd();b=json.loads((PUBLIC/'manifests/local-before.json').read_text(encoding='utf-8'));r['local_original_files_verified']=len(b);r['local_original_changes']=[n for n,h in b.items() if not (root/n).is_file() or hashlib.sha256((root/n).read_bytes()).hexdigest()!=h];assert not r['local_original_changes']
(PUBLIC/('manifests/scope-'+phase+'.json')).write_text(json.dumps(r,indent=2)+'\n',encoding='utf-8');print(json.dumps(r))
