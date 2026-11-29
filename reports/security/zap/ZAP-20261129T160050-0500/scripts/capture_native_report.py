"""Real Chrome screenshot of the native ZAP HTML. No reconstructed HTML or image generation."""
from pathlib import Path
import ctypes,ctypes.wintypes as W,json,time,subprocess,urllib.request,websocket
from PIL import ImageGrab
from zap_api import PRIVATE,PUBLIC
target=(PUBLIC/'zap-native.html').resolve().as_uri()
args=[r'C:\Program Files\Google\Chrome\Application\chrome.exe','--user-data-dir='+str(PRIVATE/'report-chrome-profile'),'--remote-debugging-port=9541','--remote-debugging-address=127.0.0.1','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--proxy-server=http://127.0.0.1:9','--start-maximized','about:blank']
with (PRIVATE/'report-chrome.log').open('wb') as log:p=subprocess.Popen(args,stdout=log,stderr=log)
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}));ws=None
try:
 deadline=time.monotonic()+15
 while True:
  try:
   pages=json.load(opener.open('http://127.0.0.1:9541/json',timeout=2));page=next(x for x in pages if x['type']=='page');ws=websocket.create_connection(page['webSocketDebuggerUrl'],suppress_origin=True,timeout=5);break
  except Exception:
   if time.monotonic()>deadline:raise RuntimeError('Native report viewer did not start')
   time.sleep(.2)
 seq=0
 def call(method,params=None):
  global seq
  seq+=1;ident=seq;ws.send(json.dumps({'id':ident,'method':method,'params':params or {}}))
  while True:
   d=json.loads(ws.recv())
   if d.get('method')=='Fetch.requestPaused':
    seq+=1;ws.send(json.dumps({'id':seq,'method':'Fetch.failRequest','params':{'requestId':d['params']['requestId'],'errorReason':'BlockedByClient'}}))
   if d.get('id')==ident:return d.get('result',{})
 def js(expr):return call('Runtime.evaluate',{'expression':expr,'returnByValue':True})['result'].get('value')
 call('Fetch.enable',{'patterns':[{'urlPattern':'http://*','requestStage':'Request'},{'urlPattern':'https://*','requestStage':'Request'}]})
 call('Page.navigate',{'url':target})
 deadline=time.monotonic()+10
 while not js('document.readyState==="complete" && document.body.innerText.includes("RandomFates") && document.body.innerText.includes("10038")'):
  if time.monotonic()>deadline:raise RuntimeError('Native report content not ready')
  time.sleep(.1)
 assert js('location.href')==target
 u=ctypes.WinDLL('user32');u.SetProcessDPIAware();u.GetForegroundWindow.restype=W.HWND
 found=[];callback=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
 @callback
 def enum(hwnd,_):
  actual=W.DWORD();u.GetWindowThreadProcessId(hwnd,ctypes.byref(actual))
  if actual.value==p.pid and u.IsWindowVisible(hwnd):
   cls=ctypes.create_unicode_buffer(256);u.GetClassNameW(hwnd,cls,256)
   if cls.value=='Chrome_WidgetWin_1':found.append(int(hwnd))
  return True
 u.EnumWindows(enum,0);assert len(found)==1;hwnd=found[0];u.ShowWindow(hwnd,3);u.SetForegroundWindow(hwnd);time.sleep(.25);assert u.GetForegroundWindow()==hwnd
 r=W.RECT();u.GetWindowRect(hwnd,ctypes.byref(r));bounds=(max(0,r.left),max(0,r.top),min(u.GetSystemMetrics(0),r.right),min(u.GetSystemMetrics(1),r.bottom))
 ImageGrab.grab(bbox=bounds).save(PUBLIC/'captures/07-native-report.png')
 metadata={'file':'captures/07-native-report.png','pid':p.pid,'hwnd':hwnd,'source':'Actual Chrome window displaying the native ZAP HTML export; no generated/reconstructed report content','url_type':'local file','network':'HTTP/S blocked in viewer; no application navigation','bounds':bounds}
 (PUBLIC/'native-report-capture.json').write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf-8');print(json.dumps(metadata))
finally:
 if ws:
  try:call('Browser.close')
  except Exception:pass
  ws.close()
