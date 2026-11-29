"""Operate the installed Selenium IDE renderer. Test execution remains in Selenium IDE."""
from pathlib import Path
import ctypes,ctypes.wintypes as W,datetime,json,os,time,urllib.request,websocket,sys
from PIL import ImageGrab
PRIVATE=Path(os.environ.get('RF_SIDE_PRIVATE',str(Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/selenium-ide/SIDE-20261129T163143-0500')))
PUBLIC=Path(os.environ.get('RF_SIDE_PUBLIC',str(Path.cwd()/'QA-BB/evidencias/functional/selenium-ide/SIDE-20261129T163143-0500')))
u=ctypes.WinDLL('user32');u.SetProcessDPIAware();u.GetForegroundWindow.restype=W.HWND
PID=1764
def windows():
 out=[];callback=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
 @callback
 def cb(hwnd,_):
  pid=W.DWORD();u.GetWindowThreadProcessId(hwnd,ctypes.byref(pid))
  if pid.value==PID and u.IsWindowVisible(hwnd):
   title=ctypes.create_unicode_buffer(1024);cl=ctypes.create_unicode_buffer(256);u.GetWindowTextW(hwnd,title,1024);u.GetClassNameW(hwnd,cl,256);r=W.RECT();u.GetWindowRect(hwnd,ctypes.byref(r));out.append({'pid':PID,'hwnd':int(hwnd),'title':title.value,'class':cl.value,'rect':[r.left,r.top,r.right,r.bottom]})
  return True
 u.EnumWindows(cb,0);return out
def activate():
 ws=windows();candidates=[x for x in ws if 'Selenium IDE' in x['title'] or x['title'].startswith('Project Editor:')];assert candidates
 main=max(candidates,key=lambda x:((x['rect'][2]-x['rect'][0])*(x['rect'][3]-x['rect'][1])))
 u.ShowWindow(main['hwnd'],3);u.SetForegroundWindow(main['hwnd']);time.sleep(.2)
 foreground=u.GetForegroundWindow();pid=W.DWORD();u.GetWindowThreadProcessId(foreground,ctypes.byref(pid));assert pid.value==PID
 return main
def capture(name,public=False):
 main=activate();r=W.RECT();u.GetWindowRect(main['hwnd'],ctypes.byref(r));bounds=(max(0,r.left),max(0,r.top),min(u.GetSystemMetrics(0),r.right),min(u.GetSystemMetrics(1),r.bottom))
 directory=PUBLIC/'captures' if public else PRIVATE/'previews';directory.mkdir(exist_ok=True)
 image=ImageGrab.grab(bbox=bounds);image.save(directory/name)
 metadata={'file':('captures/'+name) if public else name,'pid':PID,'hwnd':main['hwnd'],'title':main['title'],'bounds':bounds,'capturedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'Actual Windows desktop pixels; Selenium IDE window identified by process and HWND'}
 with (PRIVATE/'captures.jsonl').open('a',encoding='utf-8') as f:f.write(json.dumps(metadata,ensure_ascii=False)+'\n')
 return metadata
class IDE:
 def __init__(self,index=0,title=None):
  opener=urllib.request.build_opener(urllib.request.ProxyHandler({}));pages=json.load(opener.open('http://127.0.0.1:8315/json',timeout=3));pages=[x for x in pages if x['type']=='page']
  selected=next(x for x in pages if title in x['title']) if title else pages[index]
  self.ws=websocket.create_connection(selected['webSocketDebuggerUrl'],suppress_origin=True,timeout=20);self.seq=0;self.target=selected
 def call(self,method,params=None):
  self.seq+=1;ident=self.seq;self.ws.send(json.dumps({'id':ident,'method':method,'params':params or {}}))
  while True:
   d=json.loads(self.ws.recv())
   if d.get('id')==ident:
    if 'error' in d:raise RuntimeError('Selenium IDE renderer control error')
    return d.get('result',{})
 def js(self,expression):
  r=self.call('Runtime.evaluate',{'expression':expression,'returnByValue':True,'awaitPromise':True})
  if r.get('exceptionDetails'):raise RuntimeError('IDE renderer expression failed')
  return r.get('result',{}).get('value')
 def click_text(self,text,selector='button'):
  activate();box=self.js('(()=>{const es=[...document.querySelectorAll('+json.dumps(selector)+')];const e=es.find(e=>e.innerText.trim()==='+json.dumps(text)+');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');assert box,'IDE control not found'
  self.click_xy(box['x'],box['y'])
 def click_xy(self,x,y):
  activate();self.call('Input.dispatchMouseEvent',{'type':'mousePressed','x':x,'y':y,'button':'left','clickCount':1});self.call('Input.dispatchMouseEvent',{'type':'mouseReleased','x':x,'y':y,'button':'left','clickCount':1})
 def click(self,selector):
  box=self.js('(()=>{const e=document.querySelector('+json.dumps(selector)+');if(!e)return null;e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()');assert box,'IDE selector not found';self.click_xy(box['x'],box['y'])
 def insert(self,text):self.call('Input.insertText',{'text':text})
 def key(self,key,code=None,modifiers=0):
  vk={'Enter':13,'Tab':9,'Escape':27,'Backspace':8,'Delete':46,'ArrowDown':40,'ArrowUp':38,'ArrowLeft':37,'ArrowRight':39,'End':35,'Home':36}.get(key,ord(key.upper()) if len(key)==1 else 0)
  p={'key':key,'code':code or key,'modifiers':modifiers,'windowsVirtualKeyCode':vk,'nativeVirtualKeyCode':vk};self.call('Input.dispatchKeyEvent',{'type':'keyDown',**p});self.call('Input.dispatchKeyEvent',{'type':'keyUp',**p})
 def controls(self):return self.js('JSON.stringify([...document.querySelectorAll("button,input,select,[role=button]")].map(e=>({tag:e.tagName,type:e.type,text:(e.innerText||e.getAttribute("aria-label")||e.getAttribute("title")||"").slice(0,140),placeholder:e.placeholder,id:e.id})))')
if __name__=='__main__':
 if sys.argv[1]=='windows':print(json.dumps(windows(),ensure_ascii=True))
 elif sys.argv[1]=='capture':print(json.dumps(capture(sys.argv[2],len(sys.argv)>3 and sys.argv[3]=='public')))
