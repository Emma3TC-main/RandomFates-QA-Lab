"""Small explicit navigation set through the ZAP proxy. Not a crawler or Playwright campaign."""
from pathlib import Path
import ctypes,json,os,subprocess,time,urllib.request,urllib.parse,websocket
from zap_api import Api,PRIVATE,PUBLIC
ALLOWED={'http://127.0.0.1:5173','http://127.0.0.1:13001'}
class Browser:
 def __init__(self):
  self.seq=0;self.events=[];self.blocked=[]
  opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
  pages=json.load(opener.open('http://127.0.0.1:9540/json',timeout=3));target=next(x for x in pages if x['type']=='page')
  self.ws=websocket.create_connection(target['webSocketDebuggerUrl'],suppress_origin=True,timeout=20)
 def send(self,method,params=None):
  self.seq+=1;self.ws.send(json.dumps({'id':self.seq,'method':method,'params':params or {}}));return self.seq
 def event(self,d):
  method=d.get('method');p=d.get('params',{})
  if method=='Fetch.requestPaused':
   req=p['request'];u=urllib.parse.urlsplit(req['url']);origin=u.scheme+'://'+u.netloc
   if origin in ALLOWED and req['method'] in ['GET','HEAD','OPTIONS']:
    self.send('Fetch.continueRequest',{'requestId':p['requestId']})
   else:
    if u.scheme not in ['data','blob']:self.blocked.append({'method':req['method'],'origin':origin,'path':u.path,'reason':'Not an authorized origin or HTTP method'})
    self.send('Fetch.failRequest',{'requestId':p['requestId'],'errorReason':'BlockedByClient'})
  elif method=='Network.responseReceived':
   r=p['response'];u=urllib.parse.urlsplit(r['url']);origin=u.scheme+'://'+u.netloc
   if origin in ALLOWED:self.events.append({'url':origin+u.path,'status':r['status'],'mimeType':r['mimeType']})
 def call(self,method,params=None):
  seq=self.send(method,params)
  while True:
   d=json.loads(self.ws.recv())
   if d.get('id')==seq:
    if 'error' in d:raise RuntimeError('Browser CDP control failed')
    return d.get('result',{})
   self.event(d)
 def js(self,expression):
  d=self.call('Runtime.evaluate',{'expression':expression,'returnByValue':True,'awaitPromise':True})
  if d.get('exceptionDetails'):raise RuntimeError('Browser evaluation failed; private details withheld')
  return d.get('result',{}).get('value')
 def wait(self,expression,timeout=30):
  end=time.monotonic()+timeout
  while time.monotonic()<end:
   try:
    if self.js(expression):return
   except RuntimeError:pass
   time.sleep(.15)
  raise RuntimeError('Expected browser condition did not occur')
api=Api();assert api.call('core','view','mode')['mode']=='safe'
assert api.call('core','view','numberOfMessages')['numberOfMessages']=='0','Do not rerun navigation into an existing capture'
args=[r'C:\Program Files\Google\Chrome\Application\chrome.exe','--user-data-dir='+str(PRIVATE/'chrome-profile'),
 '--remote-debugging-address=127.0.0.1','--remote-debugging-port=9540','--proxy-server=http://127.0.0.1:18080',
 '--proxy-bypass-list=<-loopback>','--no-first-run','--no-default-browser-check','--disable-sync','--disable-background-networking',
 '--disable-component-update','--disable-default-apps','--disable-features=Translate,MediaRouter','--start-maximized','about:blank']
with (PRIVATE/'chrome.log').open('wb') as log:p=subprocess.Popen(args,stdout=log,stderr=log)
(PRIVATE/'browser-process.json').write_text(json.dumps({'pid':p.pid,'proxy':'127.0.0.1:18080','loopback_override':True}))
b=None
try:
 deadline=time.monotonic()+15
 while True:
  try:b=Browser();break
  except Exception:
   if time.monotonic()>deadline:raise RuntimeError('Controlled Chrome did not start')
   time.sleep(.2)
 b.call('Page.enable');b.call('Network.enable');b.call('Fetch.enable',{'patterns':[{'urlPattern':'*','requestStage':'Request'}]})
 b.call('Page.navigate',{'url':'http://127.0.0.1:5173/'})
 b.wait('document.readyState==="complete" && document.body.innerText.includes("Sorteos digitales en")')
 end=time.monotonic()+20
 while not any(e['url'].endswith('/v1/health') for e in b.events):
  if time.monotonic()>end:raise RuntimeError('Browser did not observe Blackbox API health')
  b.js('document.readyState');time.sleep(.15)
 messages=api.call('core','view','messages',{'start':0,'count':200})['messages']
 front=[m for m in messages if m['requestHeader'].startswith('GET http://127.0.0.1:5173/')]
 back=[m for m in messages if 'http://127.0.0.1:13001/v1/health' in m['requestHeader']]
 assert front and back,'ZAP history must contain both frontend and API before continuing'
 proof={'frontend_message_id':front[0]['id'],'api_health_message_id':back[0]['id'],'source':'ZAP core messages from actual browser proxy traffic','proxy':'127.0.0.1:18080','frontend_API_origin':'http://127.0.0.1:13001','global_windows_proxy_modified':False}
 (PUBLIC/'interception-proof.json').write_text(json.dumps(proof,indent=2)+'\n',encoding='utf-8')
 navigations=[{'path':'/','observed':'Home rendered; API response and both ZAP history entries confirmed'}]
 for route,text in [('/about','Conoce'),('/contact','Ponte en contacto'),('/login','Iniciar sesión'),('/qa-zap-ruta-inexistente','Esta ruleta'),('/account','Iniciar sesión')]:
  b.call('Page.navigate',{'url':'http://127.0.0.1:5173'+route})
  b.wait('document.readyState==="complete" && document.body.innerText.includes('+json.dumps(text)+')')
  navigations.append({'requested':route,'observed_path':b.js('location.pathname'),'visible_marker':text})
 queries=[]
 for route,expected in [('/health',200),('/health/db',200),('/auth/me',401),('/qa-zap-missing-route',404)]:
  # Ordinary read-only fetch with the same JSON content type used by the UI API client.
  result=b.js('(async()=>{try{const r=await fetch('+json.dumps('http://127.0.0.1:13001/v1'+route)+',{headers:{"Content-Type":"application/json"}});await r.text();return {status:r.status,type:r.type};}catch(e){return {browserError:e.name};}})()')
  queries.append({'method':'GET','path':'/v1'+route,'expected':expected,'observed':result})
 b.wait('document.readyState==="complete"')
 result={'browser':'Chrome via CDP; no Playwright invoked','browser_version':b.call('Browser.getVersion')['product'],'proxy':'127.0.0.1:18080','proxy_loopback_bypass_disabled':True,'authentication':'none','navigations':navigations,'explicit_read_only_fetches':queries,'browser_responses':b.events,'blocked_before_proxy':b.blocked,'session_tokens_present':b.js('Boolean(localStorage.getItem("rf_accessToken")||localStorage.getItem("rf_refreshToken"))')}
 assert not result['session_tokens_present']
 (PUBLIC/'browser-navigation.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
 print(json.dumps({'interception':proof,'navigations':len(navigations),'explicit_queries':queries,'browser_responses':len(b.events),'external_or_write_requests_blocked':len(b.blocked)}))
finally:
 if b:
  try:b.send('Browser.close')
  except Exception:pass
  b.ws.close()
