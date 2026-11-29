from pathlib import Path
import json,subprocess,os,hashlib
QA=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e'
RUN_ID=os.environ['RF_RUN_ID'];RUN=QA/'runs'/RUN_ID
assert RUN_ID.startswith('E2E-PW-') and RUN.is_dir()
code=r'''
from pathlib import Path
import json,subprocess,os,hashlib,stat,urllib.parse,re
base=Path.home()/'lab/randomfates';run=base/'reports/e2e/playwright'/RUN_ID
run.mkdir(parents=True,exist_ok=False);os.chmod(run,0o700)
repos={}
for label,folder in [('backend','randomfates-backend'),('frontend','random-fates-frontend')]:
 repo=base/'repos'/folder;names=subprocess.check_output(['git','-C',str(repo),'ls-files','-z']).decode().split('\0')
 repos[label]={'path':str(repo),'commit':subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip(),'branch':subprocess.check_output(['git','-C',str(repo),'branch','--show-current'],text=True).strip(),'status_before':subprocess.check_output(['git','-C',str(repo),'status','--porcelain=v1'],text=True),'tracked_sha256':{n:hashlib.sha256((repo/n).read_bytes()).hexdigest() for n in names if n and (repo/n).is_file() and not (repo/n).is_symlink()}}
isolation={}
for port in [3001,5173]:
 listener=subprocess.check_output(['ss','-lntp','sport = :'+str(port)],text=True);pids=set(re.findall(r'pid=(\d+)',listener));assert len(pids)==1
 pid=pids.pop();proc=Path('/proc')/pid;env=dict(x.split(b'=',1) for x in (proc/'environ').read_bytes().split(b'\0') if b'=' in x)
 record={'pid':int(pid),'port':port,'cwd':str((proc/'cwd').resolve())}
 if port==3001:
  u=urllib.parse.urlparse(env[b'DATABASE_URL'].decode());assert u.hostname=='127.0.0.1' and u.port==55434 and u.path=='/randomfates_blackbox'
  record['database_target']={'host':u.hostname,'port':u.port,'database':u.path[1:]}
 else:
  url=env.get(b'REACT_APP_API_URL',b'').decode();assert url=='http://127.0.0.1:13001/v1';record['api_url']=url
 isolation[str(port)]=record
(run/'source-before.json').write_text(json.dumps(repos,indent=2)+'\n');(run/'isolation-before.json').write_text(json.dumps(isolation,indent=2)+'\n')
lab=base/'infra/blackbox';p=lab/'runtime/fixture-manifest.private.json';assert stat.S_IMODE(p.stat().st_mode)==0o600
manifest=json.loads(p.read_text())
cred=lab/'.env.blackbox';assert stat.S_IMODE(cred.stat().st_mode)==0o600
allowed={'BLACKBOX_USER_A_EMAIL','BLACKBOX_USER_A_PASSWORD','BLACKBOX_ADMIN_EMAIL','BLACKBOX_ADMIN_PASSWORD'};credentials={}
for line in cred.read_text().splitlines():
 if not line or line.lstrip().startswith('#') or '=' not in line:continue
 k,v=line.split('=',1)
 if k not in allowed:continue
 v=v.strip()
 if len(v)>1 and v[0]==v[-1] and v[0] in ['"',"'"]:v=v[1:-1]
 credentials[k]=v
front=base/'repos/random-fates-frontend'
sources={n:(front/n).read_text() for n in ['src/pages/Login.js','src/pages/OtpVerify.js','src/pages/Account.js','src/pages/Dashboard.js','src/pages/Raffle.js','src/pages/Games.js','src/pages/NotFound.js','src/pages/About.js','src/pages/Contact.js','src/components/Navbar.jsx','src/components/Footer.jsx','src/admin/pages/AdminDashboard.jsx','src/admin/pages/AdminUsers.jsx','src/services/dashboardService.js','src/services/billingService.js','src/admin/components/AdminSidebar.jsx','src/components/home/HeroSection.jsx'] if (front/n).is_file()}
print(json.dumps({'credentials':credentials,'manifest':manifest,'repos':repos,'isolation':isolation,'sources':sources}))
'''.replace('RUN_ID',repr(RUN_ID))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
if p.returncode:raise RuntimeError('Scoped blackbox bootstrap failed; stderr withheld to protect private details')
data=json.loads(p.stdout);(RUN/'private/blackbox-bundle.json').write_bytes(p.stdout)
for key in ['repos','isolation']:(RUN/(key+'-before.json')).write_text(json.dumps(data[key],indent=2)+'\n',encoding='utf-8')
sources=RUN/'private/source-reference';sources.mkdir()
for name,text in data['sources'].items():(sources/Path(name).name).write_text(text,encoding='utf-8')
print(json.dumps({'scope':'blackbox only','private_bundle_received':True,'accounts':['USER_A','ADMIN'],'front_API_target_confirmed':data['isolation']['5173']['api_url'],'blackbox_database':data['isolation']['3001']['database_target'],'repositories':{k:{x:v[x] for x in ['commit','branch','status_before']} for k,v in data['repos'].items()}},ensure_ascii=True))
