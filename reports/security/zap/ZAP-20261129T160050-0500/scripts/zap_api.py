"""ZAP control over loopback only. API key is loaded privately and never put in URLs."""
from pathlib import Path
import json,os,urllib.request,urllib.parse,xml.etree.ElementTree as ET,datetime
PRIVATE=Path(os.environ.get('RF_ZAP_PRIVATE',str(Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/zap/ZAP-20261129T160050-0500')))
PUBLIC=Path(os.environ.get('RF_ZAP_PUBLIC',str(Path.cwd()/'QA-BB/evidencias/security/zap/ZAP-20261129T160050-0500')))
BASE='http://127.0.0.1:18080'
class Api:
 def __init__(self):
  self.key=ET.parse(PRIVATE/'home/config.xml').getroot().findtext('api/key')
  assert self.key and len(self.key)>=20
  self.opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
 def call(self,component,kind,name,params=None,fmt='JSON'):
  allowed={'core':{'view':None,'action':{'setMode','saveSession','setOptionMaximumAlertInstances','setOptionMergeRelatedAlerts'} ,'other':{'htmlreport','jsonreport'}},'context':{'view':None,'action':{'newContext','removeContext','includeInContext','excludeFromContext','setContextInScope','exportContext'}},'pscan':{'view':None,'action':{'setScanOnlyInScope','setEnabled'}},'network':{'view':None},'alert':{'view':None},'ascan':{'view':{'scans'}},'spider':{'view':{'scans'}},'ajaxSpider':{'view':{'status'}},'reports':{'view':None,'action':{'generate'}},'autoupdate':{'view':None}}
  assert component in allowed and kind in allowed[component]
  methods=allowed[component][kind];assert methods is None or name in methods,'Unapproved ZAP operation'
  params=params or {};assert not any('key'==k.lower() or 'apikey'==k.lower() for k in params)
  url=f'{BASE}/{fmt}/{component}/{kind}/{name}/'
  if params:url+='?'+urllib.parse.urlencode(params)
  req=urllib.request.Request(url,headers={'X-ZAP-API-Key':self.key})
  with self.opener.open(req,timeout=90) as r:data=r.read()
  with (PRIVATE/'control-commands.jsonl').open('a',encoding='utf-8') as f:f.write(json.dumps({'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'component':component,'kind':kind,'operation':name,'parameters':params,'credential_transport':'private HTTP header; value omitted'})+'\n')
  if fmt=='JSON':
   value=json.loads(data)
   if isinstance(value,dict) and 'code' in value:raise RuntimeError('ZAP API error: '+value.get('code','unknown')+'; '+value.get('message',''))
   return value
  return data
