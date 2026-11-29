"""One controlled contrast recheck after finite animations; initial JSON remains immutable."""
from pathlib import Path
import json
source=Path(__file__).with_name('accessibility_review.py').read_text(encoding='utf-8')
exec(compile(source.split('# Keep DevTools')[0],str(Path(__file__).with_name('accessibility_review.py')),'exec'))
for name,route in [('home','/'),('register','/register'),('contact','/contact')]:
 desktop();p.navigate(route);scan(name+'-desktop-settled','Control estable: fuentes listas y animaciones finitas finalizadas')
 ax_snapshot(name+'-settled')
 data={'page':name,'url':p.js('location.href'),'headings':p.js('Array.from(document.querySelectorAll("h1,h2,h3")).map(e=>({level:e.tagName,text:e.innerText}))'),'forms':form_metadata(),'images':p.js('Array.from(document.images).map(e=>({alt:e.getAttribute("alt"),src:e.getAttribute("src")}))')}
 save('accessibility/'+name+'-settled-observations.json',data)
 if name=='register':
  p.click('form button');p.wait('document.body.innerText.includes("Completa correo")');scan('register-error-settled','Control estable del mensaje de error; sin envío de registro')
save('accessibility/settled-axe-index.json',scans)
# Show actual axe objects in the real DevTools console; no fake report page.
d.js('(async()=>{const m=await import("./ui/legacy/legacy.js");await m.InspectorView.InspectorView.instance().showPanel("console");return true})()')
p.js('console.table(axe.getRules().filter(r=>["color-contrast","button-name","label","region","landmark-one-main","nested-interactive"].includes(r.ruleId)).map(r=>({rule:r.ruleId,description:r.description,tags:r.tags.join(",")})));true')
capture('14-axe-console.png',p.js('location.pathname'),'Native axe API rule metadata in actual DevTools console','axe-core tool and WCAG mapping')
print(json.dumps({'controlled_settled_scans':scans,'initial_scans_preserved':4},ensure_ascii=True))
