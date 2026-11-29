from pathlib import Path
import json,time,datetime,re,csv,collections,urllib.parse,shutil,html
from zap_api import Api,PRIVATE,PUBLIC
api=Api();queue=[];deadline=time.monotonic()+90
while True:
 n=int(api.call('pscan','view','recordsToScan')['recordsToScan']);queue.append({'timeUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'recordsToScan':n})
 if n==0:break
 if time.monotonic()>deadline:raise RuntimeError('Passive queue not drained; retain partial status')
 time.sleep(.5)
messages=api.call('core','view','messages',{'start':0,'count':1000})['messages']
assert len(messages)==int(api.call('core','view','numberOfMessages')['numberOfMessages'])
alerts=api.call('alert','view','alerts',{'start':0,'count':1000})['alerts']
assert len(alerts)==int(api.call('alert','view','numberOfAlerts')['numberOfAlerts'])
allowed={'http://127.0.0.1:5173','http://127.0.0.1:13001'}
native=PRIVATE/('native-export-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S'));native.mkdir(exist_ok=False)
for template,name in [('traditional-html','zap-native.html'),('traditional-json','zap-native.json')]:
 result=api.call('reports','action','generate',{'title':'RandomFates - Passive Blackbox - ZAP-20261129T160050-0500','template':template,'description':'Anonymous bounded navigation; Safe mode; passive analysis only. No active scan, spider, fuzzing or credentials.','contexts':'Blackbox complementaria ZAP-20261129T160050-0500','sites':'http://127.0.0.1:5173|http://127.0.0.1:13001','reportFileName':name,'reportDir':str(native),'display':'false'})
 assert (native/name).is_file()
for name,data in [('messages-original.json',messages),('alerts-original.json',alerts)]:
 (PRIVATE/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def redact(s):
 s=str(s).replace(api.key,'[API_KEY_REDACTED]')
 s=re.sub(r'\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b','[JWT_REDACTED]',s)
 s=re.sub(r'[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}','[EMAIL_REDACTED]',s)
 s=re.sub(r'(?im)^((?:Authorization|Cookie|Set-Cookie|X-ZAP-API-Key):).*$',r'\1 [REDACTED]',s)
 return s
def clean(v):
 if isinstance(v,dict):return {k:clean(x) for k,x in v.items()}
 if isinstance(v,list):return [clean(x) for x in v]
 return redact(v) if isinstance(v,str) else v
def write(name,data):(PUBLIC/name).write_text(json.dumps(clean(data),indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def csvwrite(name,rows):
 with (PUBLIC/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(clean(rows))
inventory=[];header_samples=[];cors=[];body_samples=[];excluded=[];virtual_nodes=0
for m in messages:
 method,url,_=m['requestHeader'].splitlines()[0].split(' ',2);u=urllib.parse.urlsplit(url);origin=u.scheme+'://'+u.netloc
 lines=m['responseHeader'].splitlines();status=int(lines[0].split(' ')[1]);req={};resp={}
 if m['type']=='0' or status<100:virtual_nodes+=1;continue
 if origin not in allowed:
  excluded.append({'history_id':m['id'],'origin':origin,'method':method,'status':status,'reason':'Automatic Chrome background clock request before CDP attachment; outside context, not passively assessed; query withheld'})
  continue
 assert method in ['GET','HEAD','OPTIONS'],'Unexpected write detected'
 for line in m['requestHeader'].splitlines()[1:]:
  if ':' in line:k,v=line.split(':',1);req[k.lower()]=v.strip()
 for line in lines[1:]:
  if ':' in line:k,v=line.split(':',1);resp[k.lower()]=v.strip()
 inventory.append({'history_id':m['id'],'method':method,'url':url,'status':status,'status_category':str(status//100)+'xx','rtt_ms':m['rtt'],'time_epoch_ms':m['timestamp'],'body_characters':len(m['responseBody']),'source_history_type':m['type']})
 header_samples.append({'history_id':m['id'],'method':method,'url':url,'status':status,'request_origin':req.get('origin'),'response_headers':resp})
 if method=='OPTIONS' or 'origin' in req:cors.append({'history_id':m['id'],'method':method,'url':url,'status':status,'origin':req.get('origin'),'preflight_method':req.get('access-control-request-method'),'preflight_headers':req.get('access-control-request-headers'),'allow_origin':resp.get('access-control-allow-origin'),'allow_credentials':resp.get('access-control-allow-credentials'),'vary':resp.get('vary')})
 if origin=='http://127.0.0.1:13001' and u.path in ['/v1/health','/v1/health/db','/v1/auth/me','/v1/qa-zap-missing-route'] and method=='GET':
  body_samples.append({'history_id':m['id'],'url':url,'status':status,'response_body':json.loads(m['responseBody'])})
byrule=collections.defaultdict(list)
for a in alerts:byrule[(a['pluginId'],a.get('alertRef',a['pluginId']))].append(a)
assert all(urllib.parse.urlsplit(a['url']).scheme+'://'+urllib.parse.urlsplit(a['url']).netloc in allowed for a in alerts)
rules=[]
for (plugin,ref),items in sorted(byrule.items()):
 a=items[0];rules.append({'plugin_id':plugin,'alert_ref':ref,'alert':a['alert'],'risk':a['risk'],'confidence':','.join(sorted({x['confidence'] for x in items})),'instances':len(items),'sites':','.join(sorted({urllib.parse.urlsplit(x['url']).netloc for x in items})),'example_url':a['url'],'example_history_id':a['messageId'],'example_evidence':a['evidence'],'reference':a['reference'],'assessment':'Passive observation; exploitability not demonstrated'})
csvwrite('requests.csv',inventory);csvwrite('alerts-consolidated.csv',rules);write('alerts.json',alerts);write('response-headers.json',header_samples);write('cors-observations.json',cors);write('api-response-evidence.json',body_samples)
raw_json=json.loads((native/'zap-native.json').read_text(encoding='utf-8-sig'));write('zap-native.json',raw_json)
(PUBLIC/'zap-native.html').write_text(redact((native/'zap-native.html').read_text(encoding='utf-8-sig')),encoding='utf-8')
context=PRIVATE/'blackbox.context';(PUBLIC/'blackbox.context').write_text(redact(context.read_text(encoding='utf-8-sig')),encoding='utf-8')
state={'mode':api.call('core','view','mode'),'active_scans':api.call('ascan','view','scans'),'spider_scans':api.call('spider','view','scans'),'ajax_spider':api.call('ajaxSpider','view','status'),'passive_queue_final':api.call('pscan','view','recordsToScan')}
assert state['mode']['mode']=='safe' and not state['active_scans']['scans'] and not state['spider_scans']['scans'] and state['ajax_spider']['status']=='stopped' and state['passive_queue_final']['recordsToScan']=='0'
summary={'runId':'ZAP-20261129T160050-0500','zap_version':api.call('core','view','version')['version'],'raw_history_records':len(messages),'virtual_tree_nodes_excluded':virtual_nodes,'automatic_out_of_context_requests_excluded':len(excluded),'history_requests':len(inventory),'http_methods':dict(collections.Counter(x['method'] for x in inventory)),'http_statuses':dict(collections.Counter(x['status'] for x in inventory)),'status_categories':dict(collections.Counter(x['status_category'] for x in inventory)),'origins':sorted(allowed),'alerts_instances':len(alerts),'rule_variants':len(rules),'alerts_by_risk':dict(collections.Counter(x['risk'] for x in alerts)),'alerts_by_confidence':dict(collections.Counter(x['confidence'] for x in alerts)),'rules_by_risk':dict(collections.Counter(x['risk'] for x in rules)),'risk_confidence_instances':{str(k):v for k,v in collections.Counter((a['risk'],a['confidence']) for a in alerts).items()},'cors_records':len(cors),'preflight_requests':sum(x['method']=='OPTIONS' for x in inventory),'set_cookie_responses':sum('set-cookie' in x['response_headers'] for x in header_samples),'passive_queue_observations':queue,'state':state,'rules':rules,'interpretation':'Alerts are passive observations. No vulnerability exploit was attempted or confirmed.'}
write('summary.json',summary)
write('excluded-traffic.json',{'virtual_tree_nodes':virtual_nodes,'out_of_context':excluded})
write('passive-state.json',state)
print(json.dumps({k:v for k,v in summary.items() if k not in ['rules','passive_queue_observations','risk_confidence_instances']},ensure_ascii=True))
