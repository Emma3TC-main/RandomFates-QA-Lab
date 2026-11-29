"""Capture a real Chrome window showing sanitized Trivy reports; no image synthesis."""
from pathlib import Path
import ctypes,ctypes.wintypes as W,datetime,json,os,subprocess,time,urllib.request
import websocket
from PIL import ImageGrab

PRIVATE=Path(r'C:\Users\PC\AppData\Local\RandomFates-Trivy-addb791f09a34f508470813a8b0911f9')
u=ctypes.WinDLL('user32',use_last_error=True);u.SetProcessDPIAware();u.GetForegroundWindow.restype=W.HWND
TZ=datetime.timezone(datetime.timedelta(hours=-5))
SECTIONS=[('herramienta','01_HERRAMIENTA.png'),('backend-production','02_BACKEND_PRODUCCION.png'),('backend-production-development','03_BACKEND_DESARROLLO.png'),('cve-backend','04_CVE_BACKEND.png'),('frontend-production','05_FRONTEND_PRODUCCION.png'),('frontend-production-development','06_FRONTEND_DESARROLLO.png'),('cve-frontend','07_CVE_FRONTEND.png'),('comparacion','08_COMPARACION_CONFIGURACION.png')]

class Chrome:
    def __init__(self):
        pages=json.load(urllib.request.urlopen('http://127.0.0.1:9538/json',timeout=3))
        page=next(x for x in pages if x.get('type')=='page')
        self.ws=websocket.create_connection(page['webSocketDebuggerUrl'],suppress_origin=True,timeout=5);self.seq=0
    def call(self,method,params=None):
        self.seq+=1;self.ws.send(json.dumps({'id':self.seq,'method':method,'params':params or {}}))
        while True:
            obj=json.loads(self.ws.recv())
            if obj.get('id')==self.seq:
                if 'error' in obj:raise RuntimeError('Chrome control failed')
                return obj.get('result',{})
    def js(self,expr):
        obj=self.call('Runtime.evaluate',{'expression':expr,'returnByValue':True,'awaitPromise':True})
        if obj.get('exceptionDetails'):raise RuntimeError('Chrome DOM inspection failed')
        return obj.get('result',{}).get('value')

def start():
    env={**os.environ};env.pop('ELECTRON_RUN_AS_NODE',None)
    args=[r'C:\Program Files\Google\Chrome\Application\chrome.exe','--user-data-dir='+str(PRIVATE/'chrome-profile'),
          '--remote-debugging-port=9538','--remote-debugging-address=127.0.0.1','--no-first-run','--no-default-browser-check',
          '--disable-sync','--disable-background-networking','--start-maximized',(PRIVATE/'public/index.html').as_uri()]
    with (PRIVATE/'chrome.log').open('wb') as output:
        p=subprocess.Popen(args,env=env,stdout=output,stderr=output)
    (PRIVATE/'chrome-process.json').write_text(json.dumps({'pid':p.pid}))
    for _ in range(40):
        try:
            c=Chrome()
            if c.js('document.readyState')=='complete':return p.pid,c
        except Exception:pass
        time.sleep(.15)
    raise RuntimeError('Private Chrome did not initialize')

def get_window(pid):
    found=[];callback=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
    @callback
    def enum(hwnd,_):
        owner=W.DWORD();u.GetWindowThreadProcessId(hwnd,ctypes.byref(owner))
        if owner.value==pid and u.IsWindowVisible(hwnd):
            title=ctypes.create_unicode_buffer(1024);u.GetWindowTextW(hwnd,title,1024)
            cls=ctypes.create_unicode_buffer(256);u.GetClassNameW(hwnd,cls,256)
            if cls.value=='Chrome_WidgetWin_1':found.append((int(hwnd),title.value))
        return True
    u.EnumWindows(enum,0)
    if len(found)!=1:raise RuntimeError('Expected one private Chrome window')
    return found[0]

def capture_all():
    pid,c=start();(PRIVATE/'captures').mkdir(exist_ok=True);records=[]
    for section,name in SECTIONS:
        c.call('Page.navigate',{'url':(PRIVATE/'public/index.html').as_uri()+'#'+section});time.sleep(.4)
        # Navigate only real local HTML pages and inspect existing text. No DOM/style/result injection.
        assert c.js('location.protocol')=='file:'
        assert c.js('location.hash')=='#'+section
        assert c.js('!!document.querySelector("#"+location.hash.slice(1))')
        hwnd,title=get_window(pid);u.ShowWindow(hwnd,3);u.SetForegroundWindow(hwnd);time.sleep(.2)
        if u.GetForegroundWindow()!=hwnd:raise RuntimeError('Private Chrome is not foreground')
        rect=W.RECT();u.GetWindowRect(hwnd,ctypes.byref(rect))
        bbox=(max(0,rect.left),max(0,rect.top),min(u.GetSystemMetrics(0),rect.right),min(u.GetSystemMetrics(1),rect.bottom))
        image=ImageGrab.grab(bbox=bbox);image.save(PRIVATE/'captures'/name)
        r={'filename':name,'section':section,'pid':pid,'hwnd':hwnd,'title':title,'captured_at':datetime.datetime.now(TZ).isoformat(),'size':list(image.size),'source':'Win32 desktop pixels of actual Chrome foreground window','report':'index.html#'+section,'report_type':'Academic visualization derived from actual Trivy JSON; not Trivy GUI','modified_pixels':False}
        records.append(r);print(json.dumps(r,ensure_ascii=True),flush=True)
    (PRIVATE/'capture-records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__':capture_all()
