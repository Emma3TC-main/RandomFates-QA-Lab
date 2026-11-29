from pathlib import Path
import os,json,subprocess,time,urllib.request,urllib.parse,websocket,ctypes,ctypes.wintypes as W,datetime
from PIL import ImageGrab
PUBLIC=Path(__file__).resolve().parents[1]
QA=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/web-quality'
PRIVATE=QA/'runs/WEBQ-20261129T171731-0500'
CHROME=r'C:\Program Files\Google\Chrome\Application\chrome.exe'
PORT=9550
def targets():
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}));return json.load(op.open(f'http://127.0.0.1:{PORT}/json',timeout=3))
def start():
 args=[CHROME,'--user-data-dir='+str(PRIVATE/'inspection-profile'),f'--remote-debugging-port={PORT}','--remote-debugging-address=127.0.0.1','--no-first-run','--no-default-browser-check','--disable-sync','--disable-background-networking','--disable-extensions','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','--auto-open-devtools-for-tabs','--start-maximized','about:blank']
 assert not (PRIVATE/'browser-process.json').exists()
 with (PRIVATE/'inspection-chrome.log').open('wb') as log:p=subprocess.Popen(args,stdout=log,stderr=log)
 (PRIVATE/'browser-process.json').write_text(json.dumps({'pid':p.pid,'args':args}),encoding='utf-8')
 end=time.monotonic()+15
 while True:
  try:return targets()
  except Exception:
   if time.monotonic()>end:raise
   time.sleep(.2)
class CDP:
 def __init__(self,url=None,devtools=False):
  pages=targets()
  if url:target=next(x for x in pages if x['url']==url)
  else:target=next(x for x in pages if x['url'].startswith('devtools://')) if devtools else next(x for x in pages if x['type']=='page' and not x['url'].startswith('devtools://'))
  self.ws=websocket.create_connection(target['webSocketDebuggerUrl'],suppress_origin=True,timeout=60);self.seq=0;self.events=[];self.network=[];self.blocked=[]
 def send(self,method,params=None):
  self.seq+=1;self.ws.send(json.dumps({'id':self.seq,'method':method,'params':params or {}}));return self.seq
 def event(self,d):
  name=d.get('method');p=d.get('params',{})
  if name=='Fetch.requestPaused':
   r=p['request'];u=urllib.parse.urlsplit(r['url']);origin=u.scheme+'://'+u.netloc
   if origin in ['http://127.0.0.1:5173','http://127.0.0.1:13001'] and r['method'] in ['GET','HEAD','OPTIONS']:self.send('Fetch.continueRequest',{'requestId':p['requestId']})
   else:self.blocked.append({'method':r['method'],'origin':origin,'path':u.path});self.send('Fetch.failRequest',{'requestId':p['requestId'],'errorReason':'BlockedByClient'})
  elif name=='Network.responseReceived':
   r=p['response'];u=urllib.parse.urlsplit(r['url']);origin=u.scheme+'://'+u.netloc
   if origin in ['http://127.0.0.1:5173','http://127.0.0.1:13001']:self.network.append({'origin':origin,'path':u.path,'status':r['status'],'mimeType':r['mimeType']})
 def call(self,method,params=None):
  seq=self.send(method,params)
  while True:
   d=json.loads(self.ws.recv())
   if d.get('id')==seq:
    if 'error' in d:raise RuntimeError('CDP '+method+' error '+str(d['error'].get('message','')))
    return d.get('result',{})
   self.event(d)
 def js(self,expr):
  r=self.call('Runtime.evaluate',{'expression':expr,'returnByValue':True,'awaitPromise':True})
  if r.get('exceptionDetails'):raise RuntimeError('Browser expression failed; details retained privately')
  return r.get('result',{}).get('value')
 def wait(self,expr,timeout=30):
  end=time.monotonic()+timeout
  while time.monotonic()<end:
   try:
    if self.js(expr):return
   except RuntimeError:pass
   time.sleep(.1)
  raise RuntimeError('Browser condition timed out')
 def navigate(self,path):
  self.call('Page.navigate',{'url':'http://127.0.0.1:5173'+path});self.wait('document.readyState==="complete" && document.querySelector("#root")?.innerText.length>100')
 def click(self,selector):
  b=self.js('(()=>{const e=document.querySelector('+json.dumps(selector)+');if(!e)return null;e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()');assert b
  for kind in ['mousePressed','mouseReleased']:self.call('Input.dispatchMouseEvent',{'type':kind,'x':b['x'],'y':b['y'],'button':'left','clickCount':1})
 def key(self,key,code=None,modifiers=0):
  vk={'Enter':13,'Tab':9,'Escape':27,' ':32,'Backspace':8,'+':187,'-':189,'0':48}.get(key,ord(key.upper()) if len(key)==1 else 0)
  p={'key':key,'code':code or key,'modifiers':modifiers,'windowsVirtualKeyCode':vk,'nativeVirtualKeyCode':vk}
  for kind in ['keyDown','keyUp']:
   text={'text':'\r','unmodifiedText':'\r'} if kind=='keyDown' and key=='Enter' else {'text':' ','unmodifiedText':' '} if kind=='keyDown' and key==' ' else {}
   self.call('Input.dispatchKeyEvent',{'type':kind,**p,**text})
u=ctypes.WinDLL('user32');u.SetProcessDPIAware();u.GetForegroundWindow.restype=W.HWND
def window():
 pid=json.loads((PRIVATE/'browser-process.json').read_text())['pid'];found=[];callback=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
 @callback
 def enum(hwnd,_):
  own=W.DWORD();u.GetWindowThreadProcessId(hwnd,ctypes.byref(own))
  if own.value==pid and u.IsWindowVisible(hwnd):
   title=ctypes.create_unicode_buffer(1024);u.GetWindowTextW(hwnd,title,1024);r=W.RECT();u.GetWindowRect(hwnd,ctypes.byref(r));found.append({'pid':pid,'hwnd':int(hwnd),'title':title.value,'rect':[r.left,r.top,r.right,r.bottom]})
  return True
 u.EnumWindows(enum,0);assert found
 return max(found,key=lambda x:(x['rect'][2]-x['rect'][0])*(x['rect'][3]-x['rect'][1]))
def capture(name,page,action,relation='',public=True):
 w=window();u.ShowWindow(w['hwnd'],3);u.SetForegroundWindow(w['hwnd']);time.sleep(.2);assert u.GetForegroundWindow()==w['hwnd']
 r=W.RECT();u.GetWindowRect(w['hwnd'],ctypes.byref(r));bounds=(max(0,r.left),max(0,r.top),min(u.GetSystemMetrics(0),r.right),min(u.GetSystemMetrics(1),r.bottom))
 folder=PUBLIC/'captures' if public else PRIVATE/'previews';folder.mkdir(exist_ok=True);file=folder/name;assert not file.exists()
 ImageGrab.grab(bbox=bounds).save(file)
 d={'file':('captures/'+name) if public else name,'page':page,'tool':'Chrome 158 / real DevTools or rendered page','action':action,'relation':relation,'pid':w['pid'],'hwnd':w['hwnd'],'timeUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'Actual Win32 desktop pixels; no reconstructed tool UI'}
 with (PRIVATE/'capture-records.jsonl').open('a',encoding='utf-8') as f:f.write(json.dumps(d,ensure_ascii=False)+'\n')
 return d
