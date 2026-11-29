"""Read-only axe audits and evaluator-controlled interface checks. Not an E2E rerun."""
from pathlib import Path
import json,csv,time,datetime,collections
from browser_control import CDP,QA,PRIVATE,PUBLIC,capture,u,window
p=CDP();d=CDP(devtools=True)
p.call('Page.enable');p.call('Network.enable');p.call('Accessibility.enable')
p.call('Fetch.enable',{'patterns':[{'urlPattern':'http://*','requestStage':'Request'},{'urlPattern':'https://*','requestStage':'Request'}]})
axe_source=(QA/'node_modules/axe-core/axe.min.js').read_text(encoding='utf-8')
manual=[];tasks=[];observations={};scans=[]
def save(name,data):
 file=PUBLIC/name;file.parent.mkdir(parents=True,exist_ok=True);assert not file.exists();file.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def add(id,page,check,status,observed,criterion,evidence):manual.append({'ID':id,'Pagina_estado':page,'Comprobacion':check,'Resultado':status,'Observado':observed,'WCAG_referencia':criterion,'Evidencia':evidence,'Metodo':'Evaluador mediante teclado/puntero real, DOM/AX y captura; sin lector de pantalla'})
def desktop():p.call('Emulation.setDeviceMetricsOverride',{'width':1350,'height':940,'deviceScaleFactor':1,'mobile':False})
def mobile(width=390):p.call('Emulation.setDeviceMetricsOverride',{'width':width,'height':844,'deviceScaleFactor':1,'mobile':True})
def ax_snapshot(name):
 tree=p.call('Accessibility.getFullAXTree');save('accessibility/'+name+'-AX.json',tree);return tree
def scan(name,state):
 p.js('(async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect&&a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));return true})()')
 p.js(axe_source);tags=p.js('(()=>{const tags=[...new Set(axe.getRules().flatMap(r=>r.tags))];return ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22a","wcag22aa","best-practice"].filter(t=>tags.includes(t));})()')
 result=p.js('(async()=>JSON.stringify(await axe.run(document,{runOnly:{type:"tag",values:'+json.dumps(tags)+'}})))()')
 file=PUBLIC/'accessibility'/('axe-'+name+'.json');assert not file.exists();file.write_text(result,encoding='utf-8')
 r=json.loads(result);scans.append({'state':name,'description':state,'url':r['url'],'version':r['testEngine']['version'],'tags':tags,'counts':{k:len(r[k]) for k in ['violations','passes','incomplete','inapplicable']},'nodes_violations':sum(len(x['nodes']) for x in r['violations']),'file':file.relative_to(PUBLIC).as_posix()})
 return r
def form_metadata():return p.js('JSON.parse(JSON.stringify([...document.querySelectorAll("input,textarea")].map(e=>({name:e.name,type:e.type,placeholder:e.placeholder,labels:[...(e.labels||[])].map(l=>l.innerText),required:e.required,ariaRequired:e.getAttribute("aria-required"),ariaInvalid:e.getAttribute("aria-invalid"),describedBy:e.getAttribute("aria-describedby"),id:e.id}))))')
def key_focus():
 p.key('Tab','Tab');return p.js('(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,text:e.innerText?.slice(0,80),name:e.name,href:e.getAttribute("href"),ariaLabel:e.getAttribute("aria-label"),focusVisible:e.matches(":focus-visible"),outline:s.outline,boxShadow:s.boxShadow,bounds:r.toJSON()}})()')
def task(id,description,actions,fn):
 start=time.perf_counter();before=p.js('location.pathname');result=fn();tasks.append({'ID':id,'Tarea':description,'Interacciones':actions,'Ruta_inicial':before,'Ruta_final':p.js('location.pathname'),'Tiempo_instrumentado_ms':round((time.perf_counter()-start)*1000),'Resultado_observado':result,'Tipo_tiempo':'Recorrido automatizado del evaluador; no participantes humanos'})

# Keep DevTools visible in a real bottom dock; no page styles/content are modified.
d.js('(async()=>{const m=await import("./ui/legacy/legacy.js");m.DockController.DockController.instance().setDockSide("bottom");return true})()')
desktop();p.navigate('/')
p.wait('document.body.innerText.includes("Sorteos digitales en")')
observations['network_before_audit']=p.network
deadline=time.monotonic()+20
while not any(x['origin']=='http://127.0.0.1:13001' and x['path']=='/v1/health' and x['status']==200 for x in p.network) and time.monotonic()<deadline:
 p.js('document.readyState');time.sleep(.1)
assert any(x['origin']=='http://127.0.0.1:13001' and x['path']=='/v1/health' and x['status']==200 for x in p.network),'Wrong or unobserved API environment'
d.js('(async()=>{const m=await import("./ui/legacy/legacy.js");await m.InspectorView.InspectorView.instance().showPanel("lighthouse");return true})()')
capture('02-devtools-blackbox.png','/','Actual Lighthouse panel on the Blackbox home page','Tool version and real target')
for name,path in [('home','/'),('register','/register'),('contact','/contact')]:
 desktop();p.navigate(path);p.js('document.activeElement?.blur();true')
 r=scan(name+'-desktop','Página anónima inicial desktop')
 observations[name]={'headings':p.js('Array.from(document.querySelectorAll("h1,h2,h3")).map(e=>({level:e.tagName,text:e.innerText}))'),'forms':form_metadata(),'images':p.js('Array.from(document.images).map(e=>({alt:e.getAttribute("alt"),src:e.getAttribute("src")}))'),'rules_violated':[{'id':x['id'],'impact':x['impact'],'nodes':len(x['nodes'])} for x in r['violations']]}
 ax_snapshot(name)
 if name=='register':capture('06-register-labels.png','/register','Visible labels and real form layout','axe label / accessible names')

# Focus order and keyboard access on home; no purchase/payment controls activated.
desktop();p.navigate('/');p.click('body');focus=[]
for _ in range(8):focus.append(key_focus())
save('accessibility/keyboard-home.json',focus)
capture('07-keyboard-focus.png','/','Eight actual Tab key presses; current focus visible','WCAG 2.1.1 / 2.4.3 / 2.4.7')
add('MAN-01','Inicio desktop','Tab: orden, foco y ausencia de trampa en muestra','OBSERVED',json.dumps(focus,ensure_ascii=False),'2.1.1;2.4.3;2.4.7','accessibility/keyboard-home.json; captures/07-keyboard-focus.png')
task('TASK-01','Localizar registro desde el enlace público',1,lambda:(p.click('a[href="/register"]'),p.wait('!!document.querySelector("input[name=confirmPassword]")'),'Formulario de registro alcanzado')[2])

# Label-click and keyboard interaction inspect form semantics, not registration logic coverage.
metadata=form_metadata();p.js('document.activeElement?.blur();true');p.click('form label')
label_clicked=p.js('({activeTag:document.activeElement.tagName,activeName:document.activeElement.name||null})')
add('MAN-02','Registro','Etiqueta visible y asociación programática','ISSUE' if not any(x['labels'] for x in metadata) else 'OBSERVED',json.dumps({'fields':metadata,'after_label_click':label_clicked},ensure_ascii=False),'1.3.1;3.3.2;4.1.2','accessibility/register-AX.json; captures/06-register-labels.png')
task('TASK-02','Encontrar instrucciones de registro y comprobar feedback accesible de campos vacíos',1,lambda:(p.click('form button'),p.wait('document.body.innerText.includes("Completa correo")'),'Mensaje visible; se revisan semántica, asociación y foco, no se repite un veredicto funcional')[2])
error=p.js('(()=>{const e=[...document.querySelectorAll("form div")].find(e=>e.className.includes("border-red"));return {text:e?.innerText,role:e?.getAttribute("role"),ariaLive:e?.getAttribute("aria-live"),id:e?.id,active:document.activeElement.tagName,requiredFlags:[...document.querySelectorAll("form input")].map(e=>({name:e.name,required:e.required,ariaInvalid:e.getAttribute("aria-invalid"),describedBy:e.getAttribute("aria-describedby")}))}})()')
save('accessibility/register-error-observation.json',error);scan('register-error','Registro: error visible, campos vacíos; no llamada de registro')
capture('08-error-semantics.png','/register','Validation message displayed; focus and ARIA associations inspected','WCAG 3.3.1 / 3.3.2 / 4.1.3')
add('MAN-03','Registro error','Mensaje asociado y anunciado programáticamente','ISSUE',json.dumps(error,ensure_ascii=False),'3.3.1;3.3.2;4.1.3','accessibility/register-error-observation.json; captures/08-error-semantics.png')

# Keyboard menu (Enter opens; Space closes) at an actual emulated narrow viewport.
mobile();p.navigate('/');p.js('document.activeElement?.blur();true');menu_focus=[]
for _ in range(12):
 f=key_focus();menu_focus.append(f)
 if p.js('document.activeElement===document.querySelector("header nav button")'):break
on_menu=p.js('document.activeElement===document.querySelector("header nav button")')
if not on_menu:raise RuntimeError('Could not reach menu with keyboard')
p.key('Enter','Enter');p.wait('!!document.querySelector("header > div a[href$=contact]")')
menu=p.js('(()=>{const e=document.querySelector("header nav button");return {text:e.innerText,ariaLabel:e.getAttribute("aria-label"),title:e.getAttribute("title"),expanded:e.getAttribute("aria-expanded"),controls:e.getAttribute("aria-controls"),isOpen:!!document.querySelector("header > div a[href$=contact]"),viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth>innerWidth}})()')
scan('home-mobile-menu','Inicio móvil con menú abierto mediante teclado');ax_snapshot('home-mobile-menu')
capture('09-mobile-menu.png','/','Tab to menu and Enter; real opened navigation','WCAG 2.1.1 / 4.1.2')
p.key(' ','Space');p.wait('!document.querySelector("header > div a[href$=contact]")')
menu['space_closes']=True;menu['tab_sequence']=menu_focus;save('accessibility/mobile-menu-observation.json',menu)
add('MAN-04','Inicio móvil menú','Tab, Enter, Space, nombre y estado ARIA','ISSUE',json.dumps(menu,ensure_ascii=False),'2.1.1;4.1.2','accessibility/home-mobile-menu-AX.json; captures/09-mobile-menu.png')
task('TASK-03','Localizar Contacto desde menú móvil usando teclado y puntero',2,lambda:(p.key('Enter','Enter'),p.wait('!!document.querySelector("header > div a[href$=contact]")'),p.click('header > div a[href="/contact"]'),p.wait('!!document.querySelector("form input")'),'Contacto accesible; menú se cierra')[4])

# Reflow 320 CSS px: inspect overflow, controls, layout and actual content; do not equate it to physical mobile.
mobile(320);p.navigate('/contact');scan('contact-320','Contacto a 320 CSS px')
reflow=p.js('({viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth,visibleInputs:[...document.querySelectorAll("input,textarea")].map(e=>({placeholder:e.placeholder,bounds:e.getBoundingClientRect().toJSON()}))})')
save('accessibility/reflow-320.json',reflow);capture('10-reflow-320.png','/contact','320 CSS pixel emulated viewport; layout inspection','WCAG 1.4.10')
add('MAN-05','Contacto 320 px','Reflow y ausencia de scroll horizontal global','ISSUE' if reflow['overflow'] else 'OBSERVED',json.dumps(reflow,ensure_ascii=False),'1.4.10','accessibility/reflow-320.json; captures/10-reflow-320.png')

# Real Chrome zoom through browser keyboard accelerators, with viewport/visualViewport recording.
p.call('Emulation.clearDeviceMetricsOverride');p.navigate('/register');p.click('form input[name="email"]')
before_zoom=p.js('({width:innerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,screenWidth:screen.width})')
w=window();u.SetForegroundWindow(w['hwnd'])
def native_key(vk,mods=()):
 for m in mods:u.keybd_event(m,0,0,0)
 u.keybd_event(vk,0,0,0);u.keybd_event(vk,0,2,0)
 for m in reversed(mods):u.keybd_event(m,0,2,0)
native_key(48,(17,))
for _ in range(5):native_key(187,(17,))
time.sleep(.3)
after_zoom=p.js('({width:innerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth})')
zoom_ratio=after_zoom['dpr']/before_zoom['dpr'];zoom={'before':before_zoom,'after':after_zoom,'observed_device_pixel_ratio_multiplier':zoom_ratio,'keyboard':'Ctrl+0 then 5 Ctrl+plus presses'}
save('accessibility/browser-zoom.json',zoom);capture('11-zoom-200.png','/register','Real Chrome zoom keyboard sequence; measured ratio recorded','WCAG 1.4.4')
native_key(48,(17,));add('MAN-06','Registro zoom','Ampliación de navegador y redistribución','OBSERVED' if abs(zoom_ratio-2)<.05 else 'INCOMPLETE',json.dumps(zoom,ensure_ascii=False),'1.4.4','accessibility/browser-zoom.json; captures/11-zoom-200.png')

# Help affordance on home; record bounded no-effect observation, not absent implementation inferred from source.
desktop();p.navigate('/');help_button=p.js('(()=>{const e=[...document.querySelectorAll("footer button")].find(e=>e.innerText.trim()==="Soporte");return e?{text:e.innerText,rect:e.getBoundingClientRect().toJSON()}:null})()');assert help_button
before=p.js('({url:location.href,text:document.body.innerText,dialogs:document.querySelectorAll("dialog,[role=dialog]").length})')
start=time.perf_counter();p.click('footer button:last-child');after=p.js('({url:location.href,text:document.body.innerText,dialogs:document.querySelectorAll("dialog,[role=dialog]").length})')
support={'before_url':before['url'],'after_url':after['url'],'visible_text_changed':before['text']!=after['text'],'dialogs_before':before['dialogs'],'dialogs_after':after['dialogs'],'observation_duration_ms':round((time.perf_counter()-start)*1000),'limitation':'Bounded immediate observation; no assumption about a delayed external service'}
save('usability/support-observation.json',support);capture('12-support-affordance.png','/','Click existing Soporte footer control and inspect feedback','Nielsen H1 / H10')
tasks.append({'ID':'TASK-04','Tarea':'Localizar ayuda mediante Soporte','Interacciones':1,'Ruta_inicial':'/','Ruta_final':p.js('location.pathname'),'Tiempo_instrumentado_ms':support['observation_duration_ms'],'Resultado_observado':json.dumps(support,ensure_ascii=False),'Tipo_tiempo':'Recorrido instrumentado del evaluador; observación inmediata, no participantes'})

# Contact form affordances and programmatic labels without sending a message.
desktop();p.navigate('/contact');observations['contact_detail']={'form':form_metadata(),'buttons':p.js('Array.from(document.querySelectorAll("button")).map(e=>({text:e.innerText,type:e.type,disabled:e.disabled}))'),'text':p.js('document.body.innerText')}
capture('13-contact-form.png','/contact','Inspect contact instructions, labels and help affordances without submission','Nielsen H2 / H5 / H10')
add('MAN-07','Contacto','Etiquetas y requisitos del formulario sin envío','OBSERVED',json.dumps(observations['contact_detail']['form'],ensure_ascii=False),'1.3.1;3.3.2','accessibility/contact-AX.json; captures/13-contact-form.png')
add('MAN-08','Tres páginas','Encabezados y alternativas de imágenes','REVIEW_REQUIRED','Jerarquías y atributos alt inventariados; revisar pertinencia semántica y decorativa por elemento; no se declara cobertura exhaustiva','1.1.1;1.3.1;2.4.6','accessibility/interface-observations.json')
add('MAN-09','Tres páginas','Contraste de texto y controles','REVIEW_REQUIRED','Ver resultados color-contrast de axe y muestras de Lighthouse; gradients y estados necesitan valoración visual; no se asume todo contraste correcto','1.4.3;1.4.11','accessibility/axe-*.json')
add('MAN-10','Tres páginas','Lector de pantalla','NOT_EXECUTED','No se utilizó lector de pantalla; AX tree no equivale a una prueba con tecnología asistiva','4.1.2;4.1.3','accessibility/*-AX.json')
observations['final_network']=p.network;observations['blocked_requests']=p.blocked
save('accessibility/interface-observations.json',observations);save('accessibility/axe-index.json',scans);save('accessibility/manual-checks.json',manual);save('usability/tasks.json',tasks)
for file,rows in [('accessibility/manual-checks.csv',manual),('usability/tasks.csv',tasks)]:
 with (PUBLIC/file).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
print(json.dumps({'axe_scans':len(scans),'counts':scans,'manual_checks':len(manual),'tasks':len(tasks),'zoom_ratio':zoom_ratio,'blocked_requests':p.blocked},ensure_ascii=True))
