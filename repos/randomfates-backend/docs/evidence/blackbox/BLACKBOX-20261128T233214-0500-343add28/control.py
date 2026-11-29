"""One authorized, sequential blackbox run. Never prints raw HTTP/SSH/CLI output."""
from pathlib import Path
import base64, csv, datetime, hashlib, html, json, os, re, shutil, stat
import subprocess, tempfile, time, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
import yaml

RUN = Path(__file__).resolve().parent
ROOT = RUN.parents[2]
BASE = 'http://127.0.0.1:13001/v1'
REMOTE = '/home/emma3tc/lab/randomfates/infra/blackbox'
CASES = [4, 5, 6, 10, 11, 14, 15, 16, 17]
HTTP_EXPECTED = {4:200, 5:403, 6:400, 10:404, 11:403, 14:403, 15:404, 16:200, 17:403}
TZ = datetime.timezone(datetime.timedelta(hours=-5))

class Block(Exception):
    pass

def stamp():
    return datetime.datetime.now(TZ).isoformat()

def write_json(path, obj):
    with path.open('x', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write('\n')

class ControlledRun:
    def __init__(self):
        self.private = None
        self.redactions = {}
        self.sessions = {}
        self.auth = []
        self.cases = []
        self.started = stamp()
        self.phase = 'initialization'
        self.env = {}
        self.fixtures_verified = False
        self.isolation = None
        self.cleanup = {'local_private_removed':False, 'remote_otp_log_cleared':0}

    def mark(self, value, label):
        if isinstance(value, str) and len(value) >= 3:
            self.redactions[value] = '[' + label + ']'

    def sanitize(self, text):
        for value, replacement in sorted(self.redactions.items(), key=lambda kv:len(kv[0]), reverse=True):
            variants = {value, urllib.parse.quote(value, safe=''), urllib.parse.quote_plus(value),
                        html.escape(value), json.dumps(value, ensure_ascii=True)[1:-1]}
            for encoded in variants:
                text = text.replace(encoded, replacement)
        text = re.sub(r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', '[REDACTED_JWT]', text)
        text = re.sub(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '[REDACTED_EMAIL]', text)
        return text

    def check_clean(self, text):
        for value in self.redactions:
            for variant in {value, urllib.parse.quote(value, safe=''), urllib.parse.quote_plus(value), html.escape(value)}:
                if variant in text:
                    raise Block('Sensitive material remained after sanitization')
        if re.search(r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', text):
            raise Block('JWT shape remained after sanitization')

    def ssh(self, code):
        p = subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],
                           input=code.encode('utf-8'), stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=25)
        if p.returncode:
            raise Block('Scoped SSH operation failed; raw stderr not published')
        return p.stdout

    def private_storage(self):
        parent = Path(os.environ['LOCALAPPDATA']).resolve()
        self.private = Path(tempfile.mkdtemp(prefix='RandomFates-'+RUN.name+'-', dir=parent)).resolve()
        if self.private.parent != parent or 'OneDrive' in str(self.private):
            raise Block('Private directory is outside the approved local application-data root')
        identity = subprocess.check_output(['whoami.exe','/user','/fo','csv','/nh'], text=True)
        sid = re.search(r'S-1-5-[0-9-]+', identity).group()
        p = subprocess.run(['icacls.exe',str(self.private),'/inheritance:r','/grant:r',
                            '*'+sid+':(OI)(CI)F','*S-1-5-18:(OI)(CI)F'], capture_output=True)
        if p.returncode:
            raise Block('Could not restrict the temporary directory ACL')
        acl = subprocess.check_output(['powershell.exe','-NoProfile','-Command',
            '(Get-Acl -LiteralPath $env:RF_PRIVATE_DIRECTORY).AreAccessRulesProtected'],
            env={**os.environ,'RF_PRIVATE_DIRECTORY':str(self.private)}, text=True).strip()
        if acl != 'True':
            raise Block('Private ACL inheritance is not disabled')
        self.cleanup['private_acl_inheritance_disabled'] = True
        self.mark(str(self.private), 'PRIVATE_TEMP')
        self.mark(str(self.private).replace('\\','/'), 'PRIVATE_TEMP')

    def http(self, path, method='GET', data=None, token=None):
        if not path.startswith('/') or '://' in path:
            raise Block('HTTP path rejected')
        allowed_posts = {'/auth/login','/auth/otp/verify'}
        if method != 'GET' and not (method == 'POST' and path in allowed_posts):
            raise Block('Unapproved HTTP write rejected')
        headers={'Accept':'application/json'}
        if data is not None: headers['Content-Type']='application/json'
        if token: headers['Authorization']='Bearer '+token
        request=urllib.request.Request(BASE+path, data=json.dumps(data).encode() if data is not None else None,
                                       headers=headers, method=method)
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            with opener.open(request, timeout=15) as response:
                status=response.status; raw=response.read()
        except urllib.error.HTTPError as e:
            status=e.code; raw=e.read()
        except Exception:
            raise Block('QA HTTP transport unavailable; request details withheld') from None
        try: body=json.loads(raw)
        except Exception: raise Block('QA HTTP response is not JSON') from None
        return status,body

    def verify_isolation(self):
        self.phase='isolation'
        proof=json.loads(self.ssh('''import pathlib,subprocess,re,json,urllib.parse
listen=subprocess.check_output(['ss','-lntp','sport = :3001'],text=True)
pids=set(re.findall(r'pid=(\\d+)',listen))
assert len(pids)==1
pid=pids.pop(); proc=pathlib.Path('/proc')/pid
env=dict(x.split(b'=',1) for x in (proc/'environ').read_bytes().split(b'\\0') if b'=' in x)
u=urllib.parse.urlparse(env[b'DATABASE_URL'].decode())
target={'host':u.hostname,'port':u.port,'database':u.path.lstrip('/')}
obj=json.loads(subprocess.check_output(['docker','inspect','randomfates-blackbox-postgres'],text=True))[0]
dbvars=dict(x.split('=',1) for x in obj['Config']['Env'] if '=' in x)
labels=obj['Config']['Labels']; ports=obj['NetworkSettings']['Ports']
assert labels['com.docker.compose.project']=='randomfates-blackbox'
assert target=={'host':'127.0.0.1','port':55434,'database':dbvars['POSTGRES_DB']}
assert target['database']=='randomfates_blackbox' and env[b'PORT']==b'3001'
assert {'HostIp':'127.0.0.1','HostPort':'55434'} in ports['5432/tcp']
print(json.dumps({'ssh_host':subprocess.check_output(['hostname'],text=True).strip(),'project':'randomfates-blackbox','api_pid':int(pid),'api_port':3001,'database_target':target,'postgres_bind':'127.0.0.1:55434','verified':True}))
'''))
        for path in ['/health','/health/db']:
            status,body=self.http(path)
            if status != 200 or body.get('success') is not True:
                raise Block('Isolated QA health check failed')
            proof[path]={'http':status,'success':True}
        proof.update({'checked_at':stamp(),'windows_base_url':BASE,'development_port_used':False})
        self.isolation=proof
        write_json(RUN/'isolation.json', proof)
        print('ISOLATION_CONFIRMED health=200 health_db=200 project=randomfates-blackbox',flush=True)

    def recover(self):
        self.phase='private_fixture_recovery'
        raw=self.ssh('''import pathlib,json,stat
base=pathlib.Path('/home/emma3tc/lab/randomfates/infra/blackbox')
def loadenv(rel,allowed=None):
 p=base/rel; assert stat.S_IMODE(p.stat().st_mode)==0o600
 data={}
 for line in p.read_text().splitlines():
  if not line.strip() or line.lstrip().startswith('#') or '=' not in line: continue
  k,v=line.split('=',1); k=k.strip(); v=v.strip()
  if allowed is not None and k not in allowed: continue
  if len(v)>1 and v[0]==v[-1] and v[0] in ['"',"'"]: v=v[1:-1]
  data[k]=v
 return data
p=base/'runtime/fixture-manifest.private.json'; assert stat.S_IMODE(p.stat().st_mode)==0o600
keys={'BLACKBOX_USER_A_EMAIL','BLACKBOX_USER_A_PASSWORD','BLACKBOX_ADMIN_EMAIL','BLACKBOX_ADMIN_PASSWORD'}
vars=loadenv('runtime/bruno-vars.local.env')
vars.pop('bbTokenUser',None); vars.pop('bbTokenAdmin',None)
print(json.dumps({'manifest':json.loads(p.read_text()),'credentials':loadenv('.env.blackbox',keys),'variables':vars}))
''')
        (self.private/'private-bundle.json').write_bytes(raw)
        bundle=json.loads(raw); self.bundle=bundle
        accounts=bundle['manifest']['accounts']; fixtures=bundle['manifest']['fixtures']
        self.env=bundle['variables']; self.env.update(baseUrl=BASE,bbRunCase='',bbTokenUser='',bbTokenAdmin='')
        for k,v in bundle['credentials'].items(): self.mark(v,'PRIVATE_'+k)
        def catalog(obj,prefix):
            if isinstance(obj,dict):
                for k,v in obj.items(): catalog(v,prefix+'_'+k)
            elif isinstance(obj,list):
                for i,v in enumerate(obj): catalog(v,prefix+'_'+str(i))
            elif isinstance(obj,str) and prefix.rsplit('_',1)[-1] in ['id','email','ownerId','raffleId','executionId','verificationHash','missingRaffleId']:
                self.mark(obj,prefix.upper())
        catalog(bundle['manifest'],'fixture')
        mapping={'bbUserId':accounts['userA']['id'],'bbOwnRaffleId':fixtures['ownRaffle']['id'],
                 'bbForeignRaffleId':fixtures['foreignRaffle']['id'],'bbForeignExecutionId':fixtures['foreignExecution']['id'],
                 'bbPrivateResultHash':fixtures['privateResult']['verificationHash'],'bbMissingRaffleId':fixtures['missingRaffleId']}
        if any(self.env.get(k)!=v for k,v in mapping.items()):
            raise Block('Private fixture variable names do not match the prepared manifest')
        if len({accounts[k]['id'] for k in ['userA','userB','admin']})!=3:
            raise Block('Prepared identities are not distinct')
        if [accounts[k]['expectedRole'] for k in ['userA','userB','admin']]!=['USER','USER','ADMIN']:
            raise Block('Prepared roles do not match the authorized cases')
        if fixtures['foreignRaffle']['ownerId']!=accounts['userB']['id'] or fixtures['foreignRaffle']['isPublic'] is not False:
            raise Block('Foreign raffle ownership/privacy precondition failed')
        if fixtures['foreignExecution']['raffleId']!=fixtures['foreignRaffle']['id'] or fixtures['privateResult']['executionId']!=fixtures['foreignExecution']['id']:
            raise Block('Execution/result fixture references are inconsistent')
        self.fixtures_verified=True
        write_json(RUN/'fixture-checks.json',{'source':'private laboratory manifest and Bruno variables, both mode 0600',
            'distinct_accounts':True,'expected_roles_match':True,'foreign_owner_and_privacy_match':True,
            'execution_result_links_match':True,'variable_names_match':True,'private_values_archived':False,
            'user_b_authenticated_in_this_run':False})

    def log_size(self):
        return int(self.ssh("import pathlib,stat\np=pathlib.Path('"+REMOTE+"/runtime/api.private.log')\nassert stat.S_IMODE(p.stat().st_mode)==0o600\nprint(p.stat().st_size)\n"))

    def clear_log(self):
        self.ssh("import pathlib,stat,os\np=pathlib.Path('"+REMOTE+"/runtime/api.private.log')\nassert p.resolve()==p and not p.is_symlink()\nassert stat.S_IMODE(p.stat().st_mode)==0o600 and p.stat().st_uid==os.getuid()\nwith p.open('r+') as f: f.truncate(0)\nassert p.stat().st_size==0\nprint('cleared')\n")
        self.cleanup['remote_otp_log_cleared']+=1

    def authenticate(self, actor):
        self.phase='authentication_'+actor
        label='USER_A' if actor=='userA' else 'ADMIN'
        prefix='BLACKBOX_USER_A' if actor=='userA' else 'BLACKBOX_ADMIN'
        creds=self.bundle['credentials']; email=creds[prefix+'_EMAIL']; password=creds[prefix+'_PASSWORD']
        account=self.bundle['manifest']['accounts'][actor]
        if email!=account['email']: raise Block('Synthetic credential does not match prepared identity')
        offset=self.log_size(); touched=False
        record={'actor':label,'started_at':stamp(),'login_http':None,'verify_http':None,'me_http':None,'confirmed':False}
        try:
            touched=True
            status,body=self.http('/auth/login','POST',{'email':email,'password':password})
            record['login_http']=status
            if status!=200 or body.get('success') is not True: raise Block('Synthetic login was rejected')
            challenge=body.get('data',{}).get('challengeToken')
            if not isinstance(challenge,str) or not challenge: raise Block('Login did not return an OTP challenge')
            self.mark(challenge,'PRIVATE_CHALLENGE')
            chunk=b''
            # The only OTP source is the private log explicitly designated by the laboratory README.
            for attempt in range(4):
                chunk=self.ssh("import pathlib,base64\np=pathlib.Path('"+REMOTE+"/runtime/api.private.log')\nwith p.open('rb') as f:\n f.seek("+str(offset)+")\n print(base64.b64encode(f.read()).decode())\n")
                text=base64.b64decode(chunk.strip()).decode('utf-8',errors='replace')
                codes=set(re.findall(r'(?<![A-Za-z0-9])([0-9]{6})(?![A-Za-z0-9])',text))
                if email in text and len(codes)==1: break
                time.sleep(0.3)
            else: raise Block('OTP unavailable or ambiguous in the authorized private log; no alternative channel used')
            otp=codes.pop(); self.mark(otp,'PRIVATE_OTP')
            status,body=self.http('/auth/otp/verify','POST',{'challengeToken':challenge,'otp':otp})
            record['verify_http']=status
            if status!=200 or body.get('success') is not True: raise Block('OTP verification was rejected')
            tokens=body.get('data',{}).get('tokens',{})
            for k,v in tokens.items():
                if k in ['accessToken','refreshToken']: self.mark(v,'PRIVATE_'+label+'_'+k)
            token=tokens.get('accessToken')
            if not isinstance(token,str) or not token: raise Block('OTP verification did not return access token')
            issued=time.time()
            status,me=self.http('/auth/me',token=token); record['me_http']=status
            user=me.get('data') or {}
            if status!=200 or me.get('success') is not True or user.get('id')!=account['id'] or user.get('role')!=account['expectedRole'] or user.get('isActive') is not True:
                raise Block('Authenticated identity, persisted role or active status mismatch')
            record.update(confirmed=True,role=user['role'],active=True,confirmed_at=stamp(),mfa_source='fresh login + OTP verification',mfa_window_seconds=900 if actor=='admin' else None)
            self.sessions[actor]={'token':token,'verified_at':issued}
            self.env['bbTokenUser' if actor=='userA' else 'bbTokenAdmin']=token
            print('SESSION_CONFIRMED actor='+label+' role='+user['role'],flush=True)
        finally:
            if touched:
                try:
                    self.clear_log()
                except Exception:
                    self.sessions.pop(actor,None)
                    self.env['bbTokenUser' if actor=='userA' else 'bbTokenAdmin']=''
                    raise Block('Could not clear the authorized private OTP log before evidence') from None
            self.auth.append(record)

    def environment_file(self):
        path=self.private/'bruno-session.json'
        content={'name':'RandomFates blackbox temporary','variables':[{'name':k,'value':v,'type':'text','enabled':True} for k,v in self.env.items()]}
        path.write_text(json.dumps(content,ensure_ascii=False),encoding='utf-8')
        parsed=json.loads(path.read_text(encoding='utf-8'))
        if not isinstance(parsed.get('variables'),list) or next(v['value'] for v in parsed['variables'] if v['name']=='baseUrl')!=BASE:
            raise Block('Temporary CLI JSON environment validation failed')
        return path

    def run_case(self,n):
        cid=f'BB-API-{n:03}'; self.phase=cid
        record={'case_id':cid,'state':'BLOCKED','http_expected':HTTP_EXPECTED[n],'http_observed':None,'reason':'','attempted':False,'started_at':stamp()}
        try:
            if not self.fixtures_verified: raise Block('Private fixtures have not been reconciled')
            if n!=15 and 'userA' not in self.sessions and n!=6: raise Block('USER A session is not confirmed')
            if n==6:
                if 'admin' not in self.sessions: raise Block('ADMIN session is not confirmed')
                record['admin_mfa_age_seconds']=round(time.time()-self.sessions['admin']['verified_at'],3)
                if record['admin_mfa_age_seconds']>=900: raise Block('ADMIN MFA is older than 15 minutes')
            source=ROOT/f'BB-API/01-Lectura/{cid}.yml'
            d=yaml.safe_load(source.read_text(encoding='utf-8')); h=d['http']
            if h['method']!='GET' or not h['url'].startswith('{{baseUrl}}/') or h.get('body'):
                raise Block('Case is outside the approved GET scope')
            if any(x in s['code'] for s in d['runtime']['scripts'] for x in ['bru.sendRequest','bru.runRequest','fetch(']):
                raise Block('Case contains an additional HTTP action')
            if n==15 and h['auth'].get('type')!='none': raise Block('Private-result request must be anonymous')
            if next(x['value'] for x in d['runtime']['assertions'] if x['expression']=='res.status')!=str(HTTP_EXPECTED[n]):
                raise Block('Expected HTTP differs from approved design')
            rawdir=self.private/cid; rawdir.mkdir()
            envpath=self.environment_file()
            args=['bru.cmd','run',str(source.relative_to(ROOT)),'--env-file',str(envpath),'--env-var','bbRunCase='+cid,
                  '--sandbox','safe','--noproxy','--disable-cookies','--reporter-skip-all-headers','--reporter-skip-body',
                  '--reporter-json',str(rawdir/'results.json'),'--reporter-junit',str(rawdir/'results.xml'),
                  '--reporter-html',str(rawdir/'results.html')]
            record['attempted']=True
            p=subprocess.run(args,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=40)
            (rawdir/'stdout.txt').write_bytes(p.stdout); (rawdir/'stderr.txt').write_bytes(p.stderr)
            record['cli_exit_code']=p.returncode
            payload=json.loads((rawdir/'results.json').read_text(encoding='utf-8-sig'))
            if len(payload)!=1 or len(payload[0]['results'])!=1: raise Block('CLI did not report exactly one request')
            result=payload[0]['results'][0]
            if result['request']['method']!='GET' or not result['request']['url'].startswith(BASE+'/'):
                raise Block('Actual request URL is outside the isolated target')
            response=result.get('response') or {}; record['http_observed']=response.get('status')
            record['response_time_ms']=response.get('responseTime')
            record['assertions']=result.get('assertionResults',[]); record['tests']=result.get('testResults',[])
            verdict=result.get('status')
            passed=verdict=='pass' and p.returncode==0 and response.get('status')==HTTP_EXPECTED[n] and all(x['status']=='pass' for x in record['assertions']+record['tests'])
            record['state']='PASS' if passed else ('FAIL' if record['http_observed'] is not None else 'BLOCKED')
            record['reason']='' if passed else ('Observable result differs from unchanged case; review HTTP and failed checks' if record['http_observed'] is not None else 'No HTTP response established by the native report')
            native={name:self.sanitize((rawdir/name).read_text(encoding='utf-8-sig')) for name in ['results.json','results.xml','results.html','stdout.txt','stderr.txt']}
            # Native verdicts, test/assertion statuses, HTTP and JUnit counts must survive sanitization exactly.
            clean_result=json.loads(native['results.json'])[0]['results'][0]
            if clean_result['status']!=result['status'] or [x['status'] for x in clean_result['assertionResults']+clean_result['testResults']]!=[x['status'] for x in record['assertions']+record['tests']]:
                raise Block('Sanitization changed a native verdict')
            original_xml=ET.parse(rawdir/'results.xml').getroot(); clean_xml=ET.fromstring(native['results.xml'])
            if [x.attrib for x in original_xml.iter('testsuite')]!=[x.attrib for x in clean_xml.iter('testsuite')]:
                raise Block('Sanitization changed JUnit suite metadata')
            for text in native.values(): self.check_clean(text)
            dest=RUN/cid; dest.mkdir()
            for name,text in native.items(): (dest/name).write_text(text,encoding='utf-8')
            clean_args=self.sanitize(json.dumps({'executable':args[0],'arguments':args[1:]}))
            self.check_clean(clean_args)
            (dest/'command-sanitized.json').write_text(clean_args,encoding='utf-8')
            record['reports']={k:f'{cid}/{v}' for k,v in [('json','results.json'),('junit','results.xml'),('html','results.html')]}
        except Block as e:
            record['state']='BLOCKED'; record['reason']=str(e)
        except Exception as e:
            record['state']='BLOCKED'; record['reason']='Controlled execution problem: '+type(e).__name__+'; sensitive diagnostics withheld'
        record['finished_at']=stamp()
        clean=json.loads(self.sanitize(json.dumps(record,ensure_ascii=False)))
        self.check_clean(json.dumps(clean))
        self.cases.append(clean)
        if (RUN/cid).exists(): write_json(RUN/cid/'summary.json',clean)
        print(json.dumps({k:clean.get(k) for k in ['case_id','state','http_observed','cli_exit_code','response_time_ms','reason']},ensure_ascii=True),flush=True)

    def execute(self):
        self.private_storage()
        self.verify_isolation()
        self.recover()
        try: self.authenticate('userA')
        except Exception as e:
            print('USER_A_AUTH_BLOCKED type='+type(e).__name__+'; no secret details emitted',flush=True)
        for n in CASES:
            if n==6:
                try: self.authenticate('admin')
                except Exception as e:
                    print('ADMIN_AUTH_BLOCKED type='+type(e).__name__+'; no secret details emitted',flush=True)
            self.run_case(n)

    def finish(self, global_error=None):
        if self.private is not None and self.private.exists():
            approved=Path(os.environ['LOCALAPPDATA']).resolve()
            resolved=self.private.resolve()
            if resolved.parent!=approved or not resolved.name.startswith('RandomFates-'+RUN.name+'-'):
                raise Block('Refused cleanup outside the exact authorized temporary directory')
            shutil.rmtree(resolved)
            self.cleanup['local_private_removed']=not resolved.exists()
        done={c['case_id'] for c in self.cases}
        for n in CASES:
            cid=f'BB-API-{n:03}'
            if cid not in done:
                self.cases.append({'case_id':cid,'state':'BLOCKED','http_expected':HTTP_EXPECTED[n],'http_observed':None,'attempted':False,
                                   'reason':'Phase blocked before this case: '+(global_error or self.phase)})
        summary={'run_id':RUN.name,'started_at':self.started,'finished_at':stamp(),'base_url':BASE,'cli_version':'4.4.0',
                 'planned_cases':len(CASES),'actual_http_case_responses':sum(c.get('http_observed') is not None for c in self.cases),
                 'counts':{s:sum(c['state']==s for c in self.cases) for s in ['PASS','FAIL','BLOCKED']},
                 'auth':self.auth,'cleanup':self.cleanup,'global_error':global_error,'cases':self.cases,
                 'excluded_cases':['BB-API-001..003 (not repeated)','BB-API-007..009','BB-API-012..013','BB-API-018..025']}
        clean=self.sanitize(json.dumps(summary,ensure_ascii=False)); self.check_clean(clean)
        write_json(RUN/'summary.json',json.loads(clean))
        print('FINAL '+json.dumps({'counts':summary['counts'],'actual_http_case_responses':summary['actual_http_case_responses'],'cleanup':self.cleanup},ensure_ascii=True),flush=True)

if __name__=='__main__':
    runner=ControlledRun(); error=None
    try: runner.execute()
    except Exception as e:
        error=runner.phase+': '+type(e).__name__+'; no sensitive details emitted'
        print('CONTROLLED_BLOCK '+error,flush=True)
    finally: runner.finish(error)
