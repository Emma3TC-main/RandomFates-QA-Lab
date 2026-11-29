"""Select tests and click PLAY in Selenium IDE; record the native results without altering them."""
import argparse,json,time,datetime
from pathlib import Path
from ide_control import IDE,PRIVATE,PUBLIC,capture
p=argparse.ArgumentParser();p.add_argument('--cases',required=True);p.add_argument('--attempt',default='attempt1');args=p.parse_args()
requested=args.cases.split(',');folder=PRIVATE/args.attempt;folder.mkdir(exist_ok=True)
ide=IDE(title='project-editor')
project=json.loads(ide.js('(async()=>JSON.stringify((await sideAPI.state.get()).project))()'))
tests={t['name'].split(' | ')[0]:t for t in project['tests']}
assert all(n in tests for n in requested)
ide.js('''(()=>{if(!window.__rfSideNativeEventsRegistered){window.__rfSideNativeEvents=window.__rfSideNativeEvents||[];for(const kind of ['onBefore','onAfter','onBeforeAll','onAfterAll','onPlayUpdate','onStepUpdate']){sideAPI.playback[kind].addListener((...args)=>{window.__rfSideNativeEvents.push({kind,timeUTC:new Date().toISOString(),args:JSON.parse(JSON.stringify(args))});});}window.__rfSideNativeEventsRegistered=true;}return true;})()''')
for case in requested:
 target=tests[case];output=folder/(case+'.json');assert not list(folder.glob(case+'*.json')),'Never overwrite or repeat an existing test attempt'
 ide.click_text('TESTS')
 # Native selection operation, equivalent to selecting the row in the editor.
 ide.js('(async()=>{await sideAPI.state.setActiveTest('+json.dumps(target['id'])+');return true;})()')
 start=time.time();start_index=ide.js('window.__rfSideNativeEvents.length')
 ide.click('button[aria-label="play"]')
 deadline=time.monotonic()+80;native=None
 while time.monotonic()<deadline:
  r=json.loads(ide.js('(async()=>{const s=await sideAPI.state.get();return JSON.stringify({status:s.state.status,result:s.state.playback.testResults['+json.dumps(target['id'])+'],playback:s.state.playback,activeTest:s.state.activeTestID});})()'))
  lifecycle=json.loads(ide.js('JSON.stringify(window.__rfSideNativeEvents.slice('+str(start_index)+').filter(e=>e.kind==="onPlayUpdate"))'))
  mine=[e['args'][0] for e in lifecycle if e['args'] and e['args'][0].get('testID')==target['id']]
  has_new_start=any(e.get('state') in ['prep','playing'] for e in mine)
  has_new_end=bool(mine) and mine[-1].get('state') in ['finished','failed','errored','aborted','stopped']
  if has_new_start and has_new_end and r['status']=='idle' and r.get('result',{}).get('state') in ['passed','failed','errored','skipped']:
   native=r;break
  time.sleep(.3)
 if native is None:
  before=r;ide.click('button[aria-label="stop"]')
  events=json.loads(ide.js('JSON.stringify(window.__rfSideNativeEvents.slice('+str(start_index)+'))'))
  output.write_text(json.dumps({'case':case,'attempt':args.attempt,'outcome':'BLOCKED','reason':'80-second harness watchdog; stopped through actual GUI STOP','native_before_stop':before,'native_events':events,'commands':target['commands']},indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
  print('BLOCKED_BY_WATCHDOG '+case,flush=True);break
 events=json.loads(ide.js('JSON.stringify(window.__rfSideNativeEvents.slice('+str(start_index)+'))'))
 data={'case':case,'attempt':args.attempt,'test_id':target['id'],'test_name':target['name'],'startUTC':datetime.datetime.fromtimestamp(start,datetime.timezone.utc).isoformat(),'endUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'wall_time_ms':round((time.time()-start)*1000),'native':native,'native_events':events,'commands':target['commands'],'execution':'Actual Selenium IDE GUI PLAY button; native state and native playback events observed, never overwritten'}
 output.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
 command_ids={c['id'] for c in target['commands']}
 executed={k:v for k,v in native['playback']['commands'].items() if k in command_ids}
 assertion_ids={c['id'] for c in target['commands'] if c['command'].startswith(('assert','verify'))}
 assertions=[v for k,v in executed.items() if k in assertion_ids]
 print(json.dumps({'case':case,'attempt':args.attempt,'native_state':native['result']['state'],'native_commands':len(executed),'native_assertions':len(assertions),'native_assertion_states':[x.get('state') for x in assertions],'wall_time_ms':data['wall_time_ms']},ensure_ascii=True),flush=True)
 # Capture only known non-sensitive postconditions. Login defaults are cleared in the cases.
 if case in ['SIDE-001','SIDE-002','SIDE-004','SIDE-005','SIDE-006','SIDE-010','SIDE-011','SIDE-012']:
  capture(case+'-'+args.attempt+'.png',True)
 if native['result']['state']!='passed':
  print('STOPPED_AFTER_NONPASS '+case,flush=True);break
(folder/'native-event-stream.json').write_text(ide.js('JSON.stringify(window.__rfSideNativeEvents)'),encoding='utf-8')
