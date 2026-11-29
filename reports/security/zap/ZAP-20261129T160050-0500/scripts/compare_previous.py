"""Read only prior exported JSON reports; never open, alter or scan prior ZAP sessions."""
from pathlib import Path
import json,hashlib,urllib.parse
from zap_api import PRIVATE,PUBLIC
baseline=json.loads((PRIVATE/'previous-zap-baseline.json').read_text(encoding='utf-8'))
old=Path.home()/'ZAP';summaries=[];prior_rules=set()
for index,name in enumerate(sorted(n for n in baseline if n.startswith('reports/') and n.endswith('.json')),1):
 p=old/name
 try:d=json.loads(p.read_bytes())
 except (ValueError,UnicodeError):
  text=p.read_text(encoding='utf-8',errors='replace')
  summaries.append({'source_alias':f'prior-json-{index:02d}','sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'format':'Not an exported JSON result','template_syntax_present':any(x in text for x in ['${','<#','[#','[@'])})
  continue
 entry={'source_alias':f'prior-json-{index:02d}','sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'format':'not a recognized native ZAP alert report'}
 if isinstance(d,dict) and isinstance(d.get('site'),list):
  sites=[];rules=set();instances=0
  for site in d['site']:
   u=urllib.parse.urlsplit(site.get('@name',''));origin=u.scheme+'://'+u.netloc
   label=origin if u.hostname in ['127.0.0.1','localhost'] else '[non-loopback origin withheld]'
   sa=site.get('alerts',[])
   for a in sa:
    plugin=str(a.get('pluginid',a.get('pluginId','')))
    if plugin:rules.add(plugin)
    instances+=len(a.get('instances',[]))
   sites.append({'origin':label,'alert_groups':len(sa)})
  entry.update({'format':'ZAP native JSON','version':d.get('@version'),'generated':d.get('@generated'),'sites':sites,'plugin_ids':sorted(rules),'instances':instances})
  prior_rules.update(rules)
 summaries.append(entry)
current=json.loads((PUBLIC/'summary.json').read_text(encoding='utf-8'));usable=sum(x['format']=='ZAP native JSON' for x in summaries)
comparison=[]
for rule in current['rules']:
 comparison.append({'plugin_id':rule['plugin_id'],'risk':rule['risk'],'current_instances':rule['instances'],'present_in_available_prior_json':rule['plugin_id'] in prior_rules if usable else None,'interpretation':'UNKNOWN: no usable prior exported JSON baseline' if not usable else 'Repeated rule in available prior exports; environment equivalence not established' if rule['plugin_id'] in prior_rules else 'Not found in available prior exports; does not prove first occurrence in colleague campaign'})
result={'prior_candidates':summaries,'usable_prior_json_exports':usable,'current_rules_comparison':comparison,'background_from_user':['Forwarded IP headers and rate limiting','Possible XSS and 403 responses','Vulnerable dependencies'],'not_retested':['Rate-limit bypass','XSS exploitation','Dependency scan'],'method':'Only report candidates inspected structurally; no prior sessions opened','limitation':'Previous campaign export not available in examined location; JSON candidates are report templates, not prior results.'}
(PUBLIC/'previous-comparison.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=True))
