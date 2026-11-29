from zap_api import Api,PRIVATE,PUBLIC
import json,datetime
api=Api();assert api.call('core','view','mode')['mode']=='safe'
assert api.call('core','view','numberOfMessages')['numberOfMessages']=='0'
name='Blackbox complementaria ZAP-20261129T160050-0500'
if name in api.call('context','view','contextList')['contextList']:
 api.call('context','action','removeContext',{'contextName':name})
api.call('context','action','newContext',{'contextName':name})
for regex in [r'^http://127\.0\.0\.1:5173(?:/.*)?$',r'^http://127\.0\.0\.1:13001(?:/.*)?$']:
 api.call('context','action','includeInContext',{'contextName':name,'regex':regex})
api.call('context','action','excludeFromContext',{'contextName':name,'regex':r'^(?!http://127\.0\.0\.1:(?:5173|13001)(?:/|$)).*$'})
api.call('context','action','setContextInScope',{'contextName':name,'booleanInScope':'true'})
api.call('pscan','action','setScanOnlyInScope',{'onlyInScope':'true'})
api.call('pscan','action','setEnabled',{'enabled':'true'})
context=api.call('context','view','context',{'contextName':name})
config={'runId':'ZAP-20261129T160050-0500','version':api.call('core','view','version'),'mode':api.call('core','view','mode'),'context':context,'proxy':'127.0.0.1:18080','authentication':'anonymous; no account or OTP used','api_key_required':True,'api_key_transport':'X-ZAP-API-Key in private memory only','global_windows_proxy_modified':False,'browser_loopback_override':'--proxy-bypass-list=<-loopback>','passive_only_in_scope':api.call('pscan','view','scanOnlyInScope'),'passive_scanners':api.call('pscan','view','scanners'),'active_scans':api.call('ascan','view','scans'),'spider_scans':api.call('spider','view','scans'),'ajax_spider':api.call('ajaxSpider','view','status'),'startup':['-silent','-notel'],'new_session':True,'original_zap_pid':15096,'original_zap_hwnd':788136,'reason_new_instance':'Original proxy port 8080 owned by another process; preserve existing GUI and session','createdUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(PUBLIC/'analysis-configuration.json').write_text(json.dumps(config,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
api.call('context','action','exportContext',{'contextName':name,'contextFile':str(PRIVATE/'blackbox.context')})
print(json.dumps(config,ensure_ascii=True))
