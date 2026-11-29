"""Control and capture the actual isolated ZAP Swing window by PID/HWND."""
from pathlib import Path
import ctypes,ctypes.wintypes as W,json,time,sys,datetime
from PIL import ImageGrab
from zap_api import PRIVATE,PUBLIC
u=ctypes.WinDLL('user32',use_last_error=True);u.SetProcessDPIAware();u.GetForegroundWindow.restype=W.HWND
pid=json.loads((PRIVATE/'desktop-process.json').read_text(encoding='utf-8-sig'))['pid']
def windows():
 found=[];callback=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
 @callback
 def enum(hwnd,_):
  actual=W.DWORD();u.GetWindowThreadProcessId(hwnd,ctypes.byref(actual))
  if actual.value==pid and u.IsWindowVisible(hwnd):
   title=ctypes.create_unicode_buffer(1024);cls=ctypes.create_unicode_buffer(256);u.GetWindowTextW(hwnd,title,1024);u.GetClassNameW(hwnd,cls,256)
   r=W.RECT();u.GetWindowRect(hwnd,ctypes.byref(r));found.append({'pid':pid,'hwnd':int(hwnd),'title':title.value,'class':cls.value,'rect':[r.left,r.top,r.right,r.bottom]})
  return True
 u.EnumWindows(enum,0);return found
def activate():
 found=windows();main=next(x for x in found if 'ZAP 2.16.0' in x['title']);hwnd=main['hwnd']
 u.ShowWindow(hwnd,3);u.SetForegroundWindow(hwnd);time.sleep(.25)
 if u.GetForegroundWindow()!=hwnd:
  foreground=u.GetForegroundWindow();owner=W.DWORD();u.GetWindowThreadProcessId(foreground,ctypes.byref(owner))
  if owner.value!=pid:raise RuntimeError('ZAP isolated window is not foreground')
 return main
def capture(filename,public=False):
 main=activate();r=W.RECT();u.GetWindowRect(main['hwnd'],ctypes.byref(r))
 bounds=(max(0,r.left),max(0,r.top),min(u.GetSystemMetrics(0),r.right),min(u.GetSystemMetrics(1),r.bottom))
 target=(PUBLIC/'captures' if public else PRIVATE/'gui-previews');target.mkdir(exist_ok=True)
 im=ImageGrab.grab(bbox=bounds);im.save(target/filename)
 rec={'file':str((target/filename).relative_to(PUBLIC)) if public else filename,'pid':pid,'hwnd':main['hwnd'],'title':main['title'],'bounds':bounds,'size':im.size,'source':'Actual Win32 desktop pixels of ZAP; no reconstructed content','capturedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 with (PRIVATE/'gui-captures.jsonl').open('a',encoding='utf-8') as f:f.write(json.dumps(rec,ensure_ascii=False)+'\n')
 return rec
def click(x,y,double=False):
 activate();u.SetCursorPos(x,y)
 for _ in range(2 if double else 1):u.mouse_event(2,0,0,0,0);u.mouse_event(4,0,0,0,0);time.sleep(.09)
def key(code,mods=()):
 activate()
 for m in mods:u.keybd_event(m,0,0,0)
 u.keybd_event(code,0,0,0);u.keybd_event(code,0,2,0)
 for m in reversed(mods):u.keybd_event(m,0,2,0)
if __name__=='__main__':
 command=sys.argv[1]
 if command=='windows':print(json.dumps(windows(),ensure_ascii=True))
 elif command=='capture':print(json.dumps(capture(sys.argv[2],len(sys.argv)>3 and sys.argv[3]=='public')))
 elif command=='click':click(int(sys.argv[2]),int(sys.argv[3]),len(sys.argv)>4)
 elif command=='key':key(int(sys.argv[2]),tuple(map(int,sys.argv[3:])))
