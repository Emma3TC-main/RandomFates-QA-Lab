"""GUI-only observations. No CLI campaign, no test injection, no image reconstruction."""
from pathlib import Path
import datetime, importlib.util, json, re, sys, time, yaml
from gui_control import Browser, PRIVATE, safe_capture, window

PUBLIC=Path(__file__).resolve().parent
ROOT=PUBLIC.parents[3]
TZ=datetime.timezone(datetime.timedelta(hours=-5))

def now(): return datetime.datetime.now(TZ).isoformat()
def load(): return json.loads((PRIVATE/'gui-auth-private.json').read_text(encoding='utf-8'))

def authenticate_admin():
    spec=importlib.util.spec_from_file_location('previous_authorized_auth_helpers',ROOT/'QA-BB/evidencias/BLACKBOX-20261128T233214-0500-343add28/control.py')
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);m.RUN=PUBLIC
    state=load();r=m.ControlledRun();r.private=PRIVATE
    for key in ['env','redactions','auth','sessions','bundle']: setattr(r,key,state[key])
    r.authenticate('admin')
    for key in ['env','redactions','auth','sessions','bundle']: state[key]=getattr(r,key)
    (PRIVATE/'gui-auth-private.json').write_text(json.dumps(state),encoding='utf-8')
    path=PRIVATE/'collection/environments/Blackbox QA GUI - BB-API-006.yml'
    data=yaml.safe_load(path.read_text(encoding='utf-8'))
    for var in data['variables']:
        if var['name']=='bbTokenAdmin':var['value']=r.env['bbTokenAdmin']
    path.write_text(yaml.safe_dump(data,sort_keys=False,allow_unicode=True),encoding='utf-8')
    time.sleep(.6)

def select_environment(b,cid):
    current=b.js('(()=>{const e=[...document.querySelectorAll("*")].find(e=>{const r=e.getBoundingClientRect();return r.y<90&&r.width&&r.height&&e.childElementCount===0&&e.innerText?.startsWith("Blackbox QA GUI - BB-API-");});return e?.innerText.trim();})()')
    if not current: raise RuntimeError('Private blackbox environment selector not found')
    if current!='Blackbox QA GUI - '+cid:
        b.click_label(current);b.click_label('Blackbox QA GUI - '+cid);time.sleep(.35)
    selected=b.js('(()=>{const e=[...document.querySelectorAll("*")].find(e=>{const r=e.getBoundingClientRect();return r.y<90&&r.width&&r.height&&e.childElementCount===0&&e.innerText?.startsWith("Blackbox QA GUI - BB-API-");});return e?.innerText.trim();})()')
    if selected!='Blackbox QA GUI - '+cid:raise RuntimeError('Wrong selected GUI environment')
    data=yaml.safe_load((PRIVATE/f'collection/environments/Blackbox QA GUI - {cid}.yml').read_text(encoding='utf-8'))
    variables={v['name']:v['value'] for v in data['variables']}
    if variables['baseUrl']!='http://127.0.0.1:13001/v1' or variables['bbRunCase']!=cid:raise RuntimeError('Private environment target or per-case authorization mismatch')

def hover_base_url(b):
    rect=b.js('(()=>{const e=[...document.querySelectorAll("span.cm-variable-valid")].find(e=>e.textContent==="{{baseUrl}}"&&e.getBoundingClientRect().width);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()')
    if rect:
        b.call('Input.dispatchMouseEvent',{'type':'mouseMoved',**rect});time.sleep(.5)
    return bool(b.js('document.body.innerText.includes("http://127.0.0.1:13001/v1")'))

def observe(b):
    status=b.js('document.querySelector("[data-testid=response-status-code]")?.innerText')
    duration=b.js('document.querySelector("[data-testid=response-time]")?.innerText')
    native=b.js('JSON.stringify({tests:document.querySelector("[data-testid=test-summary-tests]")?.innerText,assertions:document.querySelector("[data-testid=test-summary-assertions]")?.innerText,pass:document.querySelectorAll("[data-testid=test-result-icon-pass]").length,fail:document.querySelectorAll("[data-testid=test-result-icon-fail]").length})')
    data=json.loads(native)
    data.update(http=int(re.match(r'\d+',status).group()),status_label=status.strip(),duration=duration)
    for key in ['tests','assertions']:
        match=re.search(r'\((\d+)\),\s*Passed:\s*(\d+),\s*Failed:\s*(\d+)',data[key])
        if not match:raise RuntimeError('Native GUI test summary not visible')
        data[key+'_counts']={'total':int(match[1]),'passed':int(match[2]),'failed':int(match[3])}
    return data

def one(n,gui_id,label,expected):
    cid=f'BB-API-{n:03}'; b=Browser()
    if n==6: authenticate_admin()
    select_environment(b,cid)
    source=ROOT/f'BB-API/01-Lectura/{cid}.yml'
    d=yaml.safe_load(source.read_text(encoding='utf-8'))
    if d['http']['method']!='GET':raise RuntimeError('Not an allowed read request')
    b.click_label(d['info']['name']);time.sleep(.15)
    started=now();b.click_text('Send')
    for _ in range(70):
        if b.js('!!document.querySelector("[data-testid=response-status-code]")'):break
        time.sleep(.15)
    else:raise RuntimeError('No native GUI response visible')
    b.click('[data-testid=response-pane] [data-testid=responsive-tab-tests]');time.sleep(.2)
    data=observe(b);data.update(case_id=cid,gui_id=gui_id,started_at=started,observed_at=now(),method='GET',endpoint=d['http']['url'].replace('{{baseUrl}}',''),expected_http=expected)
    data['state']='PASS' if data['http']==expected and not data['fail'] and all(data[k+'_counts']['failed']==0 and data[k+'_counts']['passed']==data[k+'_counts']['total'] for k in ['tests','assertions']) else 'FAIL'
    data['resolved_base_url_visible']=hover_base_url(b)
    captures=[]
    captures.append(safe_capture(b,f'{gui_id}_{cid}_{label}'))
    if n==4:
        b.click('[data-testid=response-pane] [data-testid=responsive-tab-response]');time.sleep(.2);hover_base_url(b)
        captures.append(safe_capture(b,f'{gui_id}_{cid}_{label}_JSON'))
        b.click('[data-testid=response-pane] [data-testid=responsive-tab-tests]')
    data['captures']=captures
    p=PRIVATE/'gui-observations.json'
    records=json.loads(p.read_text()) if p.exists() else []
    records.append(data);p.write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:data[k] for k in ['gui_id','case_id','http','state','duration','tests_counts','assertions_counts','resolved_base_url_visible']},ensure_ascii=True),flush=True)

if __name__=='__main__':
    selected=[(2,'GUI-02','AUTH_401',401),(4,'GUI-03','USER_200',200),(5,'GUI-04','FORBIDDEN_403',403),(6,'GUI-05','ADMIN_400',400),(11,'GUI-06','PROPIEDAD_403',403),(14,'GUI-07','EJECUCION_AJENA_403',403),(15,'GUI-08','PRIVACIDAD_404',404),(16,'GUI-09','SUSCRIPCION_AUSENTE_200',200)]
    for n,gui_id,label,expected in selected:
        try:one(n,gui_id,label,expected)
        except Exception as error:
            print(json.dumps({'gui_id':gui_id,'case_id':f'BB-API-{n:03}','state':'BLOCKED','error_type':type(error).__name__,'details':'private diagnostic details withheld'}),flush=True)
