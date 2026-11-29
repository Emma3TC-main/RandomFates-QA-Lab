import json,time
from browser_control import CDP,PRIVATE,PUBLIC,capture
p=CDP();d=CDP(devtools=True)
# A bounded 3-second help observation, without timers that manufacture application feedback.
p.call('Page.enable');p.call('Network.enable');p.call('Fetch.enable',{'patterns':[{'urlPattern':'http://*','requestStage':'Request'},{'urlPattern':'https://*','requestStage':'Request'}]})
p.navigate('/');p.js('(async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect&&a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));return true})()')
before=p.js('({url:location.href,text:document.body.innerText,dialogs:document.querySelectorAll("dialog,[role=dialog]").length})');start=time.perf_counter();p.click('footer button:last-child');changes=[]
deadline=time.monotonic()+3
while time.monotonic()<deadline:
 now=p.js('({url:location.href,text:document.body.innerText,dialogs:document.querySelectorAll("dialog,[role=dialog]").length})')
 if now!=before:changes.append({'elapsed_ms':round((time.perf_counter()-start)*1000),'url_changed':now['url']!=before['url'],'text_changed':now['text']!=before['text'],'dialogs':now['dialogs']})
 time.sleep(.1)
result={'action':'Click Soporte in footer','observation_ms':round((time.perf_counter()-start)*1000),'changes':changes,'url_before':before['url'],'url_after':now['url'],'new_page_targets':'Not instrumented; no claim about hidden windows','classification':'Heuristic lack of feedback in bounded observation, not proof of missing implementation or a user study'}
(PUBLIC/'usability/support-three-second-observation.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')

# Inspect a specific real menu node in the native DevTools Accessibility sidebar.
p.navigate('/');p.call('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':1,'mobile':True})
obj=p.call('Runtime.evaluate',{'expression':'document.querySelector("header nav button")','returnByValue':False})['result']['objectId'];p.call('DOM.requestNode',{'objectId':obj})
p.call('Runtime.callFunctionOn',{'objectId':obj,'functionDeclaration':'function(){this.scrollIntoView({block:"center"});}','returnByValue':True})
# Standard DevTools inspect helper selects the element; it does not edit it.
d.js('(async()=>{const m=await import("./ui/legacy/legacy.js");await m.InspectorView.InspectorView.instance().showPanel("elements");await m.ViewManager.ViewManager.instance().showView("accessibility.view");return true})()')
# Select via the Chrome inspector overlay rather than injecting tool HTML.
p.call('DOM.enable');p.call('Overlay.enable')
root=p.call('DOM.getDocument',{'depth':0})['root']['nodeId']
node=p.call('DOM.querySelector',{'nodeId':root,'selector':'header nav button'})['nodeId']
p.call('Runtime.evaluate',{'expression':'inspect(document.querySelector("header nav button"))','includeCommandLineAPI':True})
p.call('Overlay.highlightNode',{'nodeId':node,'highlightConfig':{'showInfo':True,'contentColor':{'r':0,'g':128,'b':255,'a':.15}}})
capture('15-devtools-accessibility.png','/','Actual Accessibility sidebar and menu element; no DOM changes','Accessible name and ARIA review')
p.call('Overlay.hideHighlight')

# Native Lighthouse HTML reports in real Chrome. No recreated report UI.
d.js('(async()=>{const m=await import("./ui/legacy/legacy.js");m.DockController.DockController.instance().setDockSide("bottom");return true})()')
p.call('Emulation.clearDeviceMetricsOverride')
for run,name in [('home-desktop-r3','03-lighthouse-desktop.png'),('home-mobile-r1','04-lighthouse-mobile.png')]:
 file=PUBLIC/'lighthouse'/run/'report.html';p.call('Page.navigate',{'url':file.resolve().as_uri()});p.wait('document.readyState==="complete" && !!document.querySelector(".lh-root")')
 capture(name,file.relative_to(PUBLIC).as_posix(),'Native Lighthouse report nearest median Performance score','Desktop/mobile scores and real metrics')
 if run=='home-mobile-r1':
  p.js('(()=>{const e=document.getElementById("unused-javascript");if(e){e.open=true;e.scrollIntoView({block:"center"})}return !!e})()')
  capture('05-performance-diagnostic.png',file.relative_to(PUBLIC).as_posix(),'Native unused-JavaScript diagnostic expanded','Transfer size and estimated savings')

# Actual rendered support button with stable color-contrast finding.
p.navigate('/contact');p.js('(async()=>{await Promise.allSettled(document.getAnimations().filter(a=>a.effect&&a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));return true})()')
p.js('(()=>{const e=[...document.querySelectorAll("button")].find(e=>e.innerText==="Hablar con soporte");e.scrollIntoView({block:"center"});return true})()')
capture('16-contrast-control.png','/contact','Stable rendered support button: white text on cyan','axe color-contrast: ratio 1.8:1')
print(json.dumps({'support_observation':result,'new_captures':5,'page_requests_blocked':p.blocked},ensure_ascii=True))
