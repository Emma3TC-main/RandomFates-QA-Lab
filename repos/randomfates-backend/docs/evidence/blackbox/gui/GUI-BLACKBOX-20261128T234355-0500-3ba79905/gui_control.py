"""Controls the real temporary Bruno renderer; screenshots come from Win32 desktop pixels."""
from pathlib import Path
import ctypes, ctypes.wintypes as w, json, time, urllib.request, websocket, re
from PIL import ImageGrab, ImageDraw

PRIVATE=Path(r'C:\Users\PC\AppData\Local\RandomFates-GUI-0386c44cf43540d2849af348703c1e9c')
U=ctypes.WinDLL('user32',use_last_error=True)
U.SetProcessDPIAware()
U.GetForegroundWindow.restype=w.HWND

def window():
    pid=json.loads((PRIVATE/'desktop-process.json').read_text())['pid']
    found=[]
    callback=ctypes.WINFUNCTYPE(w.BOOL,w.HWND,w.LPARAM)
    @callback
    def enum(hwnd,_):
        actual=w.DWORD(); U.GetWindowThreadProcessId(hwnd,ctypes.byref(actual))
        if actual.value==pid and U.IsWindowVisible(hwnd):
            title=ctypes.create_unicode_buffer(512); U.GetWindowTextW(hwnd,title,512)
            cls=ctypes.create_unicode_buffer(256); U.GetClassNameW(hwnd,cls,256)
            if cls.value=='Chrome_WidgetWin_1' and title.value=='Bruno':
                found.append((int(hwnd),title.value))
        return True
    U.EnumWindows(enum,0)
    if len(found)!=1: raise RuntimeError('Expected exactly one visible window for the private Bruno process')
    return pid,found[0][0],found[0][1]

def activate():
    pid,hwnd,title=window()
    U.ShowWindow(hwnd,3); U.SetForegroundWindow(hwnd); time.sleep(.25)
    if U.GetForegroundWindow()!=hwnd: raise RuntimeError('Private Bruno is not the foreground window')
    return pid,hwnd,title

class Browser:
    def __init__(self):
        pages=json.load(urllib.request.urlopen('http://127.0.0.1:9537/json',timeout=3))
        target=next(x for x in pages if x['type']=='page' and not x.get('url','').startswith('devtools:'))
        self.ws=websocket.create_connection(target['webSocketDebuggerUrl'],suppress_origin=True,timeout=10)
        self.seq=0
    def call(self,method,params=None):
        self.seq+=1; seq=self.seq
        self.ws.send(json.dumps({'id':seq,'method':method,'params':params or {}}))
        while True:
            result=json.loads(self.ws.recv())
            if result.get('id')==seq:
                if 'error' in result: raise RuntimeError('Renderer control protocol error')
                return result.get('result',{})
    def js(self,expression):
        result=self.call('Runtime.evaluate',{'expression':expression,'returnByValue':True,'awaitPromise':True})
        if result.get('exceptionDetails'): raise RuntimeError('Renderer evaluation failed; private details withheld')
        return result.get('result',{}).get('value')
    def click(self,selector):
        activate()
        rect=self.js('(()=>{const e=[...document.querySelectorAll('+json.dumps(selector)+')].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.height;});if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()')
        if not rect: raise RuntimeError('Control not found: '+selector)
        self.click_xy(rect['x'],rect['y'])
    def click_text(self,text,tag='button'):
        activate()
        rect=self.js('(()=>{const e=[...document.querySelectorAll('+json.dumps(tag)+')].find(e=>e.innerText.trim()==='+json.dumps(text)+');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()')
        if not rect: raise RuntimeError('Named control not found')
        self.click_xy(rect['x'],rect['y'])
    def click_label(self,text,last=False):
        rect=self.js('(()=>{const list=[...document.querySelectorAll("*")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&e.childElementCount===0&&e.innerText?.trim()==='+json.dumps(text)+';});const e=list.at('+('-1' if last else '0')+');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()')
        if not rect: raise RuntimeError('Visible label not found')
        self.click_xy(rect['x'],rect['y'])
    def click_xy(self,x,y):
        activate()
        self.call('Input.dispatchMouseEvent',{'type':'mousePressed','x':x,'y':y,'button':'left','clickCount':1})
        self.call('Input.dispatchMouseEvent',{'type':'mouseReleased','x':x,'y':y,'button':'left','clickCount':1})
        time.sleep(.2)
    def insert(self,text):
        self.call('Input.insertText',{'text':text})
    def key(self,key,code=None,modifiers=0):
        args={'key':key,'code':code or key,'modifiers':modifiers}
        if key=='Enter': args['windowsVirtualKeyCode']=13
        if key=='Tab': args['windowsVirtualKeyCode']=9
        self.call('Input.dispatchKeyEvent',{'type':'keyDown',**args})
        self.call('Input.dispatchKeyEvent',{'type':'keyUp',**args})
    def controls(self):
        return self.js('JSON.stringify([...document.querySelectorAll("button,input,select,[role=button]")].map(e=>({tag:e.tagName,type:e.type||"",text:(e.innerText||e.getAttribute("aria-label")||e.getAttribute("title")||"").slice(0,80),placeholder:e.placeholder||"",id:e.id,role:e.getAttribute("role")})))')

def capture(name):
    pid,hwnd,title=activate(); rect=w.RECT(); U.GetWindowRect(hwnd,ctypes.byref(rect))
    bounds=(max(0,rect.left),max(0,rect.top),min(U.GetSystemMetrics(0),rect.right),min(U.GetSystemMetrics(1),rect.bottom))
    im=ImageGrab.grab(bbox=bounds); path=PRIVATE/(name+'.png'); im.save(path)
    return path,{'pid':pid,'hwnd':hwnd,'title':title,'bounds':bounds,'size':im.size}

def safe_capture(browser,name):
    """Only opaque redactions; no HTTP, JSON, status, counters or tests are fabricated."""
    auth=json.loads((PRIVATE/'gui-auth-private.json').read_text(encoding='utf-8'))
    secrets=list(auth['redactions'])
    expression=r'''(()=>{
      const known=KNOWN;
      const rx=/(?:eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}|[a-fA-F0-9]{32,}|Authorization)/g;
      const boxes=[];const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      while(walk.nextNode()){
        const node=walk.currentNode;if(['SCRIPT','STYLE'].includes(node.parentElement?.tagName))continue;
        const value=node.nodeValue;const hits=[];
        for(const m of value.matchAll(rx))hits.push([m.index,m.index+m[0].length]);
        for(const secret of known){let at=value.indexOf(secret);while(at>=0){hits.push([at,at+secret.length]);at=value.indexOf(secret,at+secret.length);}}
        for(const [start,end] of hits){const range=document.createRange();range.setStart(node,start);range.setEnd(node,end);for(const r of range.getClientRects()){if(r.width&&r.height)boxes.push({x:r.x,y:r.y,w:r.width,h:r.height});}}
      }
      for(const e of document.querySelectorAll('input,textarea')){
        const value=e.value||'';rx.lastIndex=0;
        if(rx.test(value)||known.some(s=>value.includes(s))){const r=e.getBoundingClientRect();if(r.width&&r.height)boxes.push({x:r.x,y:r.y,w:r.width,h:r.height});}
      }
      return {boxes,dpr:window.devicePixelRatio,viewport:[innerWidth,innerHeight]};
    })()'''.replace('KNOWN',json.dumps(secrets))
    layout=browser.js(expression)
    raw,metadata=capture(name+'-RAW')
    im=ImageGrab.Image.open(raw).convert('RGB')
    point=w.POINT(0,0); U.ClientToScreen(metadata['hwnd'],ctypes.byref(point))
    offsetx=point.x-metadata['bounds'][0]; offsety=point.y-metadata['bounds'][1]
    draw=ImageDraw.Draw(im); scale=layout['dpr']
    for box in layout['boxes']:
        left=round(box['x']*scale+offsetx)-2;top=round(box['y']*scale+offsety)-2
        right=round((box['x']+box['w'])*scale+offsetx)+2;bottom=round((box['y']+box['h'])*scale+offsety)+2
        draw.rectangle((left,top,right,bottom),fill=(0,0,0))
    path=PRIVATE/(name+'-SAFE.png');im.save(path)
    metadata.update(redaction_rectangles=len(layout['boxes']),source='Win32 desktop pixels, verified Bruno foreground',safe_preview=str(path))
    return metadata
